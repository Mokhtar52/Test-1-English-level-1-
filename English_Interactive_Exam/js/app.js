/* =====================================================================
   app.js — منطق الاختبار: الشاشات، الأسئلة، المؤقت، الانتقال، الحفظ المحلي
   ===================================================================== */
(function () {
  'use strict';

  var CFG = window.EXAM_CONFIG;
  var BANK = window.QUESTION_BANK;
  var STORE = CFG.storageKey || 'eie_exam_state_v1';

  /* خريطة معرّفات الأسئلة: لا نعتمد على الترتيب أو رقم الخيار */
  var QMAP = {};
  Object.keys(BANK || {}).forEach(function (type) {
    (BANK[type] || []).forEach(function (q) { QMAP[q.id] = q; });
  });

  var state = null;
  var ui = {
    selected: null,
    builderAnswer: [],
    builderPool: [],
    locked: false,
    questionStartMs: 0,
    dragSrc: null,
    toastTimer: null
  };

  /* ------------------------------ مساعدات ------------------------------ */

  function el(id) { return document.getElementById(id); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) { return window.ExamResults.esc(value); }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function toast(message, ms) {
    var t = el('toast');
    if (!t) return;
    t.textContent = message;
    t.hidden = false;
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(function () { t.hidden = true; }, ms || 2800);
  }

  function show(name) {
    $$('.screen').forEach(function (s) {
      s.classList.toggle('is-active', s.id === 'screen-' + name);
    });
    var card = $('.screen.is-active .card');
    if (card) card.setAttribute('tabindex', '-1');
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function examActive() {
    var s = el('screen-exam');
    return !!(state && !state.submitted && s && s.classList.contains('is-active'));
  }

  /* ------------------------------ التخزين ------------------------------ */

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* وضع خاص/ممتلئ */ }
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== CFG.version) return null;
      if (!parsed.plan || !parsed.plan.length) return null;
      return parsed;
    } catch (e) { return null; }
  }

  function clearSaved() {
    try { localStorage.removeItem(STORE); } catch (e) { /* تجاهل */ }
  }

  /* ------------------------------ الإعداد ------------------------------ */

  function buildSectionGrid() {
    var grid = el('section-grid');
    if (!grid) return;
    grid.innerHTML = CFG.sections.map(function (sec) {
      return '' +
        '<div class="section-tile">' +
          '<div class="section-tile-icon"><img src="' + esc(sec.icon) + '" alt="" width="26" height="26"></div>' +
          '<div class="section-tile-body">' +
            '<div class="section-tile-title" dir="ltr" lang="en">' + esc(sec.title.en) + '</div>' +
            '<div class="section-tile-ar">' + esc(sec.title.ar) + '</div>' +
            '<div class="section-tile-meta">' +
              '<span>' + sec.count + ' سؤالًا</span>' +
              '<span dir="ltr" lang="en">' + sec.seconds + 's each</span>' +
            '</div>' +
          '</div>' +
        '</div>';
    }).join('');
  }

  function totals() {
    var q = 0, sec = 0;
    CFG.sections.forEach(function (s) {
      q += Number(s.count) || 0;
      sec += (Number(s.count) || 0) * (Number(s.seconds) || 0);
    });
    return { questions: q, minutes: Math.round(sec / 60) };
  }

  function bindWelcome() {
    var input = el('student-name');
    var startBtn = el('btn-to-integrity');
    var err = el('name-error');

    function validName() { return input.value.trim().length >= 2; }

    function sync() {
      if (validName()) {
        err.hidden = true;
        input.classList.remove('has-error');
      }
    }

    input.addEventListener('input', sync);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (validName()) goIntegrity();
        else { err.hidden = false; input.classList.add('has-error'); }
      }
    });

    el('welcome-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validName()) {
        err.hidden = false;
        input.classList.add('has-error');
        input.focus();
        return;
      }
      goIntegrity();
    });

    sync();
  }

  function goIntegrity() {
    var name = el('student-name').value.trim().replace(/\s+/g, ' ');
    el('student-name').value = name;
    el('btn-to-overview').disabled = !el('agree-check').checked;
    show('integrity');
  }

  function bindIntegrity() {
    el('agree-check').addEventListener('change', function () {
      el('btn-to-overview').disabled = !this.checked;
    });
    el('btn-back-welcome').addEventListener('click', function () { show('welcome'); });
    el('btn-to-overview').addEventListener('click', function () {
      if (!el('agree-check').checked) return;
      show('overview');
    });
    el('btn-back-integrity').addEventListener('click', function () { show('integrity'); });
    el('btn-start-exam').addEventListener('click', startExam);
    el('btn-next-section').addEventListener('click', function () { renderQuestion(); });
    el('btn-back-results').addEventListener('click', function () {
      show('results');
      renderResultsScreen();
    });
  }

  /* ------------------------------ بدء الاختبار ------------------------------ */

  function buildPlan() {
    var plan = [];
    CFG.sections.forEach(function (sec, si) {
      var pool = (BANK[sec.id] || []).slice();
      if (CFG.randomizeQuestions) pool = shuffle(pool);
      var take = Math.min(Number(sec.count) || 0, pool.length);
      for (var i = 0; i < take; i++) {
        plan.push({ id: pool[i].id, type: pool[i].type, si: si });
      }
    });
    return plan;
  }

  function startExam() {
    var name = el('student-name').value.trim().replace(/\s+/g, ' ') || 'Student';
    ExamAudio.reset();

    state = {
      version: CFG.version,
      studentName: name,
      startedAtMs: Date.now(),
      plan: buildPlan(),
      answers: {},
      optionOrder: {},
      audioFailed: [],
      idx: 0,
      deadlineMs: 0,
      deadlineFor: '',
      questionStartedMs: 0,
      focusLossCount: 0,
      leaveCount: 0,
      submitted: false,
      submittedAtMs: 0
    };

    save();
    show('exam');
    renderQuestion();
  }

  /* ------------------------------ الشريط العلوي ------------------------------ */

  function updateTopbar(entry, sec) {
    var total = state.plan.length;
    var pos = state.idx + 1;
    el('exam-student').textContent = state.studentName;
    el('exam-section').textContent = 'Section ' + (entry.si + 1) + ' — ' + sec.title.en;
    el('exam-qcount').textContent = 'Question ' + pos + ' of ' + total;

    var pct = total ? (pos / total) * 100 : 0;
    el('progress-fill').style.width = pct.toFixed(1) + '%';
    el('progress-label').textContent = 'Progress ' + pct.toFixed(1) + '%';
    var bar = el('progress-bar');
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  function updateTimerUI(remaining, total) {
    var seconds = Math.max(0, Math.ceil(remaining / 1000));
    var text = el('timer-text');
    var fill = el('timer-fill');
    text.textContent = pad2(Math.floor(seconds / 60)) + ':' + pad2(seconds % 60);

    var ratio = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
    fill.style.width = (ratio * 100).toFixed(1) + '%';

    var danger = remaining <= 5000;
    var warning = !danger && ratio <= 0.4;
    text.classList.toggle('is-danger', danger);
    text.classList.toggle('is-warning', warning);
    fill.classList.toggle('is-danger', danger);
    fill.classList.toggle('is-warning', warning);
  }

  /* ------------------------------ السؤال الحالي ------------------------------ */

  function currentEntry() { return state.plan[state.idx]; }
  function currentQ() { var e = currentEntry(); return e ? QMAP[e.id] : null; }

  function renderQuestion(opts) {
    var entry = currentEntry();
    if (!entry) { finishExam(); return; }
    var q = QMAP[entry.id];
    var sec = CFG.sections[entry.si];
    if (!q || !sec) { state.idx++; renderQuestion(); return; }

    ui.selected = null;
    ui.locked = false;
    ui.builderAnswer = [];
    ui.builderPool = [];
    ExamAudio.stop();
    hideFocusNotice();

    updateTopbar(entry, sec);

    var card = el('question-card');
    card.className = 'card question-card';
    card.dataset.qtype = q.type;
    card.dataset.qid = q.id;
    card.innerHTML = '';
    card.appendChild(questionHead(q, sec));

    if (q.type === 'meaning') renderMeaning(card, q);
    else if (q.type === 'listening') renderListening(card, q);
    else if (q.type === 'mistake') renderMistake(card, q);
    else renderBuilder(card, q);

    startTimerFor(entry, sec, opts && opts.resume);
  }

  function questionHead(q, sec) {
    var head = document.createElement('div');
    head.className = 'q-head';
    var badge = document.createElement('span');
    badge.className = 'q-badge';
    badge.textContent = sec.short.en;
    var num = document.createElement('span');
    num.className = 'q-num';
    num.textContent = 'Question ' + (state.idx + 1) + ' of ' + state.plan.length;
    head.appendChild(badge);
    head.appendChild(num);
    return head;
  }

  function startTimerFor(entry, sec, resume) {
    var handlers = {
      onTick: function (remaining, total) { updateTimerUI(remaining, total); },
      onExpire: onQuestionTimeout
    };

    if (resume && state.deadlineFor === entry.id && state.deadlineMs) {
      var remaining = state.deadlineMs - Date.now();
      ui.questionStartMs = state.questionStartedMs || Date.now();
      if (remaining <= 0) {
        onQuestionTimeout();
        return;
      }
      ExamTimer.resumeUntil(state.deadlineMs, sec.seconds, handlers);
    } else {
      ui.questionStartMs = Date.now();
      state.questionStartedMs = ui.questionStartMs;
      state.deadlineFor = entry.id;
      state.deadlineMs = Date.now() + (Number(sec.seconds) || 0) * 1000;
      ExamTimer.start(sec.seconds, handlers);
      save();
    }
    updateTimerUI(ExamTimer.remainingMs(), ExamTimer.totalMs());
  }

  function onQuestionTimeout() {
    if (ui.locked) return;
    var entry = currentEntry();
    if (!entry) return;
    if (state.answers[entry.id]) return;
    toast('انتهى وقت هذا السؤال — Time is up for this question.');
    commit(null, 'timeout');
  }

  /* ------------------------------ خيارات مشتركة ------------------------------ */

  function confirmButton(labelAr, id) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-primary btn-block';
    if (id) b.id = id;
    b.disabled = true;
    b.innerHTML = '<span class="btn-ar">' + esc(labelAr) + '</span>' +
                  '<span class="btn-en" lang="en" dir="ltr">Confirm</span>';
    b.addEventListener('click', onConfirm);
    return b;
  }

  function selectOption(button, value) {
    if (ui.locked) return;
    $$('.option-btn', el('question-card')).forEach(function (b) { b.classList.remove('is-selected'); });
    button.classList.add('is-selected');
    ui.selected = value;
    var c = el('btn-confirm');
    if (c) c.disabled = false;
  }

  /* ------------------------------ قسم المعاني ------------------------------ */

  function optionOrderFor(q) {
    if (!state.optionOrder[q.id]) {
      var idxs = q.options.map(function (_, i) { return i; });
      state.optionOrder[q.id] = CFG.randomizeOptions ? shuffle(idxs) : idxs;
      save();
    }
    return state.optionOrder[q.id];
  }

  function renderMeaning(card, q) {
    var prompt = document.createElement('p');
    prompt.className = 'q-prompt';
    prompt.dir = 'ltr';
    prompt.lang = 'en';
    prompt.textContent = q.prompt;
    card.appendChild(prompt);

    var ar = document.createElement('p');
    ar.className = 'q-prompt-ar';
    ar.textContent = q.promptAr || 'ما معنى هذه العبارة؟';
    card.appendChild(ar);

    var wrap = document.createElement('div');
    wrap.className = 'options';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'الخيارات — Choose one answer');

    optionOrderFor(q).forEach(function (oi, pos) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'option-btn';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.value = q.options[oi];
      b.innerHTML = '<span class="option-key">' + String.fromCharCode(65 + pos) + '</span>' +
                    '<span class="option-text">' + esc(q.options[oi]) + '</span>';
      b.addEventListener('click', function () {
        $$('.option-btn', wrap).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        selectOption(b, q.options[oi]);
      });
      wrap.appendChild(b);
    });

    card.appendChild(wrap);
    card.appendChild(confirmButton('اعتماد الإجابة', 'btn-confirm'));
  }

  /* ------------------------------ قسم الاستماع ------------------------------ */

  function renderListening(card, q) {
    var prompt = document.createElement('p');
    prompt.className = 'q-prompt';
    prompt.textContent = 'استمع إلى الكلمة واختر الكلمة التي سمعتها.';
    card.appendChild(prompt);

    var ar = document.createElement('p');
    ar.className = 'q-prompt-ar';
    ar.textContent = 'Listen and choose the word you hear.';
    ar.dir = 'ltr';
    ar.lang = 'en';
    card.appendChild(ar);

    var panel = document.createElement('div');
    panel.className = 'audio-panel';
    panel.innerHTML = '' +
      '<button class="play-btn" id="btn-play" type="button">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
        '<span>Play Audio</span>' +
      '</button>' +
      '<div class="audio-side">' +
        '<div class="audio-status" id="audio-status">اضغط للتشغيل — Tap to play' +
          '<span class="label-en" lang="en" dir="ltr">You can listen up to ' + esc(String(CFG.maxAudioPlays)) + ' times.</span>' +
        '</div>' +
        '<div class="plays-dots" id="plays-dots"></div>' +
      '</div>';
    card.appendChild(panel);

    var err = document.createElement('div');
    err.className = 'audio-error';
    err.id = 'audio-error';
    err.hidden = true;
    card.appendChild(err);

    var options = document.createElement('div');
    options.className = 'options';
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'اختر الكلمة — Choose the word');
    optionOrderFor(q).forEach(function (oi, pos) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'option-btn';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.value = q.options[oi];
      b.innerHTML = '<span class="option-key">' + String.fromCharCode(65 + pos) + '</span>' +
                    '<span class="option-text is-en" dir="ltr" lang="en">' + esc(q.options[oi]) + '</span>';
      b.addEventListener('click', function () {
        $$('.option-btn', options).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        selectOption(b, q.options[oi]);
      });
      options.appendChild(b);
    });
    card.appendChild(options);

    var confirm = confirmButton('اعتماد الإجابة', 'btn-confirm');
    card.appendChild(confirm);

    el('btn-play').addEventListener('click', function () { playCurrentAudio(q); });

    ExamAudio.probe(q.audio);
    updatePlayDots(q);
    if (ExamAudio.hasFailed(q.audio)) markAudioFailed(q);
  }

  function updatePlayDots(q) {
    var dots = el('plays-dots');
    if (!dots) return;
    var limit = Number(CFG.maxAudioPlays) || 3;
    var used = ExamAudio.playsUsed(q.audio);
    var html = '';
    for (var i = 0; i < limit; i++) {
      html += '<span class="play-dot' + (i < used ? ' is-used' : '') + '"></span>';
    }
    html += '<span class="plays-label"><span dir="ltr">' + Math.max(0, limit - used) + ' / ' + limit + '</span> متبقية</span>';
    dots.innerHTML = html;

    var btn = el('btn-play');
    if (btn && !ExamAudio.hasFailed(q.audio)) {
      btn.disabled = used >= limit;
    }
  }

  function playCurrentAudio(q) {
    var res = ExamAudio.play(q.audio, {
      onError: function () { markAudioFailed(q); }
    });
    if (!res.ok) {
      if (res.reason === 'limit') {
        var st = el('audio-status');
        if (st) st.textContent = 'انتهت مرات الاستماع المسموح بها لهذا السؤال.';
        updatePlayDots(q);
      } else if (res.reason === 'failed') {
        markAudioFailed(q);
      }
      return;
    }
    updatePlayDots(q);
  }

  function markAudioFailed(q) {
    if (!state) return;
    if (state.audioFailed.indexOf(q.id) === -1) {
      state.audioFailed.push(q.id);
      save();
    }
    var box = el('audio-error');
    if (box) {
      box.hidden = false;
      box.innerHTML = 'تعذّر تحميل الملف الصوتي لهذا السؤال، ولن يُحتسب كإجابة خاطئة.' +
        '<span class="label-en" lang="en" dir="ltr">The audio file could not be loaded, so this question will not be counted as wrong.</span>';
    }
    var btn = el('btn-play');
    if (btn) btn.disabled = true;
  }

  /* ------------------------------ اكتشاف الخطأ ------------------------------ */

  function renderMistake(card, q) {
    var prompt = document.createElement('p');
    prompt.className = 'q-prompt';
    prompt.textContent = 'اضغط على الكلمة الخاطئة في الجملة.';
    card.appendChild(prompt);

    var ar = document.createElement('p');
    ar.className = 'q-prompt-ar';
    ar.textContent = 'Tap the one word that is wrong.';
    ar.dir = 'ltr';
    ar.lang = 'en';
    card.appendChild(ar);

    var row = document.createElement('div');
    row.className = 'word-row';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'كلمات الجملة — Tap the wrong word');

    var words = String(q.sentence).split(/\s+/).filter(Boolean);
    words.forEach(function (word, index) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'word-btn';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.index = String(index);
      b.textContent = word;
      b.addEventListener('click', function () {
        if (ui.locked) return;
        $$('.word-btn', row).forEach(function (x) {
          x.classList.remove('is-selected');
          x.setAttribute('aria-pressed', 'false');
        });
        b.classList.add('is-selected');
        b.setAttribute('aria-pressed', 'true');
        ui.selected = index;
        var c = el('btn-confirm');
        if (c) c.disabled = false;
      });
      row.appendChild(b);
    });

    card.appendChild(row);
    card.appendChild(confirmButton('اعتماد الإجابة', 'btn-confirm'));
  }

  /* ------------------------------ ترتيب الكلمات ------------------------------ */

  function renderBuilder(card, q) {
    var prompt = document.createElement('p');
    prompt.className = 'q-prompt';
    prompt.textContent = 'رتّب الكلمات لتكوين جملة صحيحة.';
    card.appendChild(prompt);

    var ar = document.createElement('p');
    ar.className = 'q-prompt-ar';
    ar.textContent = 'Tap the words in the right order, or drag and drop.';
    ar.dir = 'ltr';
    ar.lang = 'en';
    card.appendChild(ar);

    var zone = document.createElement('div');
    zone.className = 'builder-zone is-empty';
    zone.id = 'builder-zone';
    zone.setAttribute('role', 'group');
    zone.setAttribute('aria-label', 'منطقة الإجابة — Your sentence');
    card.appendChild(zone);

    var pool = document.createElement('div');
    pool.className = 'token-pool';
    pool.id = 'builder-pool';
    pool.setAttribute('role', 'group');
    pool.setAttribute('aria-label', 'الكلمات المتاحة — Word bank');
    card.appendChild(pool);

    var hint = document.createElement('div');
    hint.className = 'builder-hint';
    hint.innerHTML = '<span>اضغط كلمة لإضافتها، واضغط كلمة في الإجابة لإعادتها.</span>' +
                     '<span class="builder-count" id="builder-count" dir="ltr">0 / ' + q.tokens.length + '</span>';
    card.appendChild(hint);

    var actions = document.createElement('div');
    actions.className = 'builder-actions';
    actions.innerHTML =
      '<button class="btn btn-ghost" id="btn-builder-clear" type="button">مسح <span class="btn-en" lang="en" dir="ltr">Clear</span></button>';
    actions.appendChild(confirmButton('اعتماد الإجابة', 'btn-builder-submit'));
    card.appendChild(actions);

    var items = q.tokens.map(function (text, i) { return { i: i, text: text }; });
    ui.builderPool = CFG.randomizeOptions ? shuffle(items) : items;

    /* تجنّب أن يظهر الترتيب الصحيح جاهزًا */
    var sameOrder = ui.builderPool.every(function (item, pos) { return item.i === pos; });
    if (sameOrder && ui.builderPool.length > 1) {
      ui.builderPool.push(ui.builderPool.shift());
    }

    ui.builderAnswer = [];

    el('btn-builder-clear').addEventListener('click', function () {
      if (ui.locked) return;
      var all = ui.builderAnswer.concat(ui.builderPool);
      all.sort(function (a, b) { return a.i - b.i; });
      ui.builderPool = shuffle(all);
      ui.builderAnswer = [];
      syncBuilderUI();
    });

    zone.addEventListener('dragover', function (e) {
      if (!ui.dragSrc) return;
      e.preventDefault();
      zone.classList.add('is-over');
    });
    zone.addEventListener('dragleave', function () { zone.classList.remove('is-over'); });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('is-over');
      if (!ui.dragSrc) return;
      if (ui.dragSrc.from === 'pool') addToken(ui.dragSrc.i, null);
      else if (ui.dragSrc.from === 'answer') moveAnswerToken(ui.dragSrc.pos, ui.builderAnswer.length);
      ui.dragSrc = null;
    });

    pool.addEventListener('dragover', function (e) { if (ui.dragSrc) e.preventDefault(); });
    pool.addEventListener('drop', function (e) {
      e.preventDefault();
      if (ui.dragSrc && ui.dragSrc.from === 'answer') removeToken(ui.dragSrc.pos);
      ui.dragSrc = null;
    });

    syncBuilderUI();
  }

  function chipElement(text, kind) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'token-chip' + (kind === 'answer' ? ' is-placed' : '');
    b.textContent = text;
    b.setAttribute('draggable', 'true');
    b.addEventListener('dragstart', function (e) {
      if (ui.locked) { e.preventDefault(); return; }
      b.classList.add('is-dragging');
      try { e.dataTransfer.setData('text/plain', text); } catch (err) { /* تجاهل */ }
      try { e.dataTransfer.effectAllowed = 'move'; } catch (err) { /* تجاهل */ }
    });
    b.addEventListener('dragend', function () { b.classList.remove('is-dragging'); ui.dragSrc = null; });
    return b;
  }

  function syncBuilderUI() {
    var q = currentQ();
    var zone = el('builder-zone');
    var pool = el('builder-pool');
    if (!zone || !pool || !q) return;

    zone.innerHTML = '';
    pool.innerHTML = '';

    ui.builderAnswer.forEach(function (item, pos) {
      var b = chipElement(item.text, 'answer');
      b.dataset.pos = String(pos);
      b.addEventListener('click', function () {
        if (ui.locked) return;
        removeToken(pos);
      });
      b.addEventListener('dragstart', function () { ui.dragSrc = { from: 'answer', pos: pos, i: item.i }; });
      b.addEventListener('dragover', function (e) {
        if (ui.dragSrc && ui.dragSrc.from === 'answer') {
          e.preventDefault();
          b.classList.add('is-drop-target');
        }
      });
      b.addEventListener('dragleave', function () { b.classList.remove('is-drop-target'); });
      b.addEventListener('drop', function (e) {
        e.preventDefault();
        b.classList.remove('is-drop-target');
        if (ui.dragSrc && ui.dragSrc.from === 'answer') {
          moveAnswerToken(ui.dragSrc.pos, pos);
        }
        ui.dragSrc = null;
      });
      zone.appendChild(b);
    });

    ui.builderPool.forEach(function (item) {
      var b = chipElement(item.text, 'pool');
      b.dataset.index = String(item.i);
      b.addEventListener('click', function () {
        if (ui.locked) return;
        addToken(item.i, null);
      });
      b.addEventListener('dragstart', function () { ui.dragSrc = { from: 'pool', i: item.i }; });
      pool.appendChild(b);
    });

    zone.classList.toggle('is-empty', ui.builderAnswer.length === 0);
    var count = el('builder-count');
    if (count) count.textContent = ui.builderAnswer.length + ' / ' + q.tokens.length;

    var submit = el('btn-builder-submit');
    if (submit) submit.disabled = ui.builderAnswer.length === 0;
  }

  function addToken(poolIndex, atPos) {
    var idx = -1;
    for (var i = 0; i < ui.builderPool.length; i++) {
      if (ui.builderPool[i].i === poolIndex) { idx = i; break; }
    }
    if (idx === -1) return;
    var item = ui.builderPool.splice(idx, 1)[0];
    if (typeof atPos === 'number' && atPos >= 0 && atPos <= ui.builderAnswer.length) {
      ui.builderAnswer.splice(atPos, 0, item);
    } else {
      ui.builderAnswer.push(item);
    }
    syncBuilderUI();
  }

  function removeToken(pos) {
    if (pos < 0 || pos >= ui.builderAnswer.length) return;
    var item = ui.builderAnswer.splice(pos, 1)[0];
    ui.builderPool.push(item);
    syncBuilderUI();
  }

  function moveAnswerToken(from, to) {
    if (from === to || from < 0 || from >= ui.builderAnswer.length) return;
    var item = ui.builderAnswer.splice(from, 1)[0];
    var target = to > from ? to - 1 : to;
    ui.builderAnswer.splice(Math.max(0, target), 0, item);
    syncBuilderUI();
  }

  /* ------------------------------ الاعتماد والانتقال ------------------------------ */

  function onConfirm() {
    if (ui.locked) return;
    var q = currentQ();
    if (!q) return;

    if (q.type === 'meaning' || q.type === 'listening') {
      if (ui.selected == null) return;
      commit(ui.selected, 'answered');
    } else if (q.type === 'mistake') {
      if (ui.selected == null) return;
      commit(Number(ui.selected), 'answered');
    } else if (q.type === 'builder') {
      if (!ui.builderAnswer.length) return;
      commit(ui.builderAnswer.map(function (x) { return x.text; }), 'answered');
    }
  }

  function lockControls() {
    $$('#question-card button').forEach(function (b) { b.disabled = true; });
  }

  function commit(value, status) {
    if (ui.locked) return;
    var entry = currentEntry();
    if (!entry) return;
    if (state.answers[entry.id]) return;   /* لا تسجيل إجابتين للسؤال نفسه */

    ui.locked = true;
    ExamTimer.stop();
    ExamAudio.stop();

    state.answers[entry.id] = {
      value: value,
      status: status || 'answered',
      ms: Math.max(0, Date.now() - ui.questionStartMs),
      at: new Date().toISOString()
    };
    save();
    lockControls();

    setTimeout(advance, 240);
  }

  function advance() {
    var prevSi = currentEntry() ? currentEntry().si : 0;
    state.idx++;
    save();

    if (state.idx >= state.plan.length) {
      finishExam();
      return;
    }

    var nextSi = state.plan[state.idx].si;
    if (nextSi !== prevSi) {
      showTransition(nextSi);
    } else {
      renderQuestion();
    }
  }

  function showTransition(nextSi) {
    var completed = CFG.sections[nextSi - 1] || CFG.sections[0];
    var next = CFG.sections[nextSi];
    el('transition-title').textContent = 'Section ' + nextSi + ' Completed';
    el('transition-ar').textContent = 'أكملت قسم ' + completed.short.ar + ' بنجاح.';
    el('transition-next').textContent = 'Next: ' + next.title.en + ' — ' + next.title.ar;
    show('transition');
  }

  /* ------------------------------ النهاية ------------------------------ */

  function finishExam() {
    ExamTimer.stop();
    ExamAudio.stop();
    if (!state) return;
    state.submitted = true;
    state.submittedAtMs = Date.now();
    save();
    show('results');
    renderResultsScreen();
  }

  function renderResultsScreen() {
    ExamResults.renderResults(state, el('results-body'), {
      onReview: function () {
        show('review');
        ExamResults.renderReview(state, el('review-body'), function (file) {
          ExamAudio.play(file, {}, { ignoreLimit: true });
        });
      },
      onDownload: function (res) {
        var name = ExamResults.downloadReport(state, res);
        toast('تم تنزيل التقرير: ' + name);
      },
      onPrint: function () { window.print(); },
      onRestart: function () {
        var ok = window.confirm('هل تريد بدء محاولة جديدة؟ سيتم حذف محاولتك الحالية من هذا المتصفح.');
        if (!ok) return;
        clearSaved();
        ExamTimer.stop();
        ExamAudio.reset();
        state = null;
        el('agree-check').checked = false;
        el('btn-to-overview').disabled = true;
        show('welcome');
        el('btn-to-integrity').disabled = false;
      }
    });
  }

  /* ------------------------------ التنبيهات والنزاهة ------------------------------ */

  function hideFocusNotice() {
    var n = el('focus-notice');
    if (n) n.hidden = true;
  }

  function showFocusNotice() {
    if (!CFG.trackFocusLoss) return;
    var n = el('focus-notice');
    if (n) n.hidden = false;
  }

  function bindIntegrityGuards() {
    document.addEventListener('contextmenu', function (e) {
      if (!CFG.preventCopy || !examActive()) return;
      if (e.target.closest && e.target.closest('#screen-exam')) e.preventDefault();
    });

    ['copy', 'cut', 'paste', 'selectstart'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        if (!CFG.preventCopy || !examActive()) return;
        var t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
        if (t && t.closest && t.closest('#screen-exam')) e.preventDefault();
      });
    });

    if (CFG.preventCopy) {
      var examScreen = el('screen-exam');
      if (examScreen) examScreen.classList.add('exam-lock');
    }

    window.addEventListener('blur', function () {
      if (!CFG.trackFocusLoss || !examActive()) return;
      state.focusLossCount = (state.focusLossCount || 0) + 1;
      save();
    });

    document.addEventListener('visibilitychange', function () {
      if (!CFG.trackFocusLoss || !examActive()) return;
      if (document.hidden) {
        state.leaveCount = (state.leaveCount || 0) + 1;
        save();
      } else if ((state.leaveCount || 0) > 0) {
        showFocusNotice();
      }
    });

    window.addEventListener('beforeunload', function (e) {
      if (!CFG.warnOnLeave || !examActive()) return undefined;
      e.preventDefault();
      e.returnValue = 'الاختبار لم ينته بعد. هل تريد مغادرة الصفحة؟';
      return e.returnValue;
    });

    ExamAudio.onStatus(function (kind) {
      if (!examActive()) return;
      var q = currentQ();
      if (!q || q.type !== 'listening') return;
      var status = el('audio-status');
      if (!status) return;
      if (kind === 'playing') {
        status.textContent = 'جارٍ التشغيل…';
      } else if (kind === 'ended') {
        status.innerHTML = 'انتهى التشغيل. يمكنك الإعادة.' +
          '<span class="label-en" lang="en" dir="ltr">Finished. You can play it again.</span>';
        updatePlayDots(q);
      } else if (kind === 'blocked') {
        status.textContent = 'اضغط زر التشغيل مرة أخرى.';
      }
    });

    ExamAudio.onError(function () {
      if (!examActive()) return;
      var q = currentQ();
      if (q && q.type === 'listening') markAudioFailed(q);
    });
  }

  /* ------------------------------ الاستئناف ------------------------------ */

  function resumeOrStart() {
    var saved = loadSaved();
    if (!saved) {
      show('welcome');
      return;
    }
    state = saved;
    state.answers = state.answers || {};
    state.optionOrder = state.optionOrder || {};
    state.audioFailed = state.audioFailed || [];

    if (state.submitted) {
      show('results');
      renderResultsScreen();
      return;
    }

    if (state.idx >= state.plan.length) state.idx = Math.max(0, state.plan.length - 1);
    show('exam');
    renderQuestion({ resume: true });
    toast('تم استئناف الاختبار من حيث توقفت — Resumed where you left off.', 3600);
  }

  /* ------------------------------ التشغيل ------------------------------ */

  function init() {
    var t = totals();
    el('meta-questions').textContent = String(t.questions);
    el('meta-sections').textContent = String(CFG.sections.length);
    el('meta-minutes').textContent = String(t.minutes);
    el('total-questions').textContent = String(t.questions);
    el('total-minutes').textContent = String(t.minutes);

    buildSectionGrid();
    bindWelcome();
    bindIntegrity();
    bindIntegrityGuards();
    resumeOrStart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
