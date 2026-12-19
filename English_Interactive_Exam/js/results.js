/* =====================================================================
   results.js — حساب النتيجة، عرض صفحة النتائج، المراجعة، وتقرير قابل للتنزيل
   ===================================================================== */
window.ExamResults = (function () {
  'use strict';

  /* ------------------------------ أدوات عامة ------------------------------ */

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function mapBank() {
    var bank = window.QUESTION_BANK || {};
    var map = {};
    Object.keys(bank).forEach(function (type) {
      (bank[type] || []).forEach(function (q) { map[q.id] = q; });
    });
    return map;
  }

  function wordsOf(q) {
    return String(q.sentence || '').split(/\s+/).filter(Boolean);
  }

  /* توحيد المسافات وحالة الأحرف وعلامات الترقيم لمقارنة عادلة */
  function normalizeSentence(text) {
    return String(text == null ? '' : text)
      .replace(/[\u2018\u2019\u02bc\u201b]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .toLowerCase()
      .replace(/[.,!?;:"'()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isCorrect(q, ans) {
    if (!ans || ans.status !== 'answered') return false;
    switch (q.type) {
      case 'meaning':
      case 'listening':
        return String(ans.value) === String(q.correctAnswer);
      case 'mistake':
        return Number(ans.value) === Number(q.wrongIndex);
      case 'builder':
        return normalizeSentence((ans.value || []).join(' ')) === normalizeSentence(q.answer);
      default:
        return false;
    }
  }

  function studentAnswerText(q, ans) {
    if (!ans || ans.status !== 'answered') return '';
    if (q.type === 'mistake') {
      var words = wordsOf(q);
      var idx = Number(ans.value);
      return Number.isFinite(idx) && words[idx] ? words[idx] : '';
    }
    if (q.type === 'builder') return (ans.value || []).join(' ');
    return String(ans.value == null ? '' : ans.value);
  }

  function correctAnswerText(q) {
    if (q.type === 'mistake') return q.wrong || wordsOf(q)[q.wrongIndex] || '';
    if (q.type === 'builder') return q.answer;
    return q.correctAnswer;
  }

  function formatDuration(ms) {
    var total = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function formatDate(ms) {
    try {
      return new Date(ms).toLocaleString('ar-EG-u-nu-latn', {
        dateStyle: 'long',
        timeStyle: 'short'
      });
    } catch (e) {
      return new Date(ms).toLocaleString();
    }
  }

  function gradeFor(percent) {
    var cfg = window.EXAM_CONFIG || {};
    var list = cfg.grading || [];
    for (var i = 0; i < list.length; i++) {
      if (percent >= list[i].min && percent <= list[i].max) return list[i];
    }
    return list[list.length - 1] || {
      key: 'na',
      label: { ar: '—', en: '—' },
      message: { ar: '', en: '' }
    };
  }

  /* ------------------------------ حساب النتيجة ------------------------------ */

  function compute(state) {
    var cfg = window.EXAM_CONFIG || {};
    var bank = mapBank();
    var sections = (cfg.sections || []).map(function (sec) {
      return {
        id: sec.id,
        title: sec.title,
        short: sec.short,
        count: 0, correct: 0, wrong: 0, unanswered: 0, excluded: 0
      };
    });

    var rows = [];
    var total = 0, correct = 0, wrong = 0, unanswered = 0, excluded = 0;

    (state.plan || []).forEach(function (entry, index) {
      var q = bank[entry.id];
      if (!q) return;
      var ans = (state.answers || {})[entry.id] || null;
      var audioFailed = (state.audioFailed || []).indexOf(entry.id) !== -1;
      var status;

      if (q.type === 'listening' && audioFailed) {
        status = 'excluded';
        excluded++;
      } else if (!ans || ans.status !== 'answered') {
        status = 'unanswered';
        unanswered++;
      } else if (isCorrect(q, ans)) {
        status = 'correct';
        correct++;
      } else {
        status = 'wrong';
        wrong++;
      }

      total++;

      var sec = sections[entry.si];
      if (sec) {
        sec.count++;
        if (status === 'correct') sec.correct++;
        else if (status === 'wrong') sec.wrong++;
        else if (status === 'unanswered') sec.unanswered++;
        else if (status === 'excluded') sec.excluded++;
      }

      rows.push({
        index: index + 1,
        entry: entry,
        q: q,
        ans: ans,
        status: status,
        studentAnswer: studentAnswerText(q, ans),
        correctAnswer: correctAnswerText(q)
      });
    });

    var scoreable = total - excluded;
    var percent = scoreable > 0 ? Math.round((correct / scoreable) * 100) : 0;

    sections.forEach(function (sec) {
      var s = sec.count - sec.excluded;
      sec.scoreable = s;
      sec.percent = s > 0 ? Math.round((sec.correct / s) * 100) : 0;
    });

    var elapsedMs = (state.submittedAtMs && state.startedAtMs)
      ? (state.submittedAtMs - state.startedAtMs)
      : (state.plan || []).reduce(function (sum, entry) {
          var a = (state.answers || {})[entry.id];
          return sum + (a && a.ms ? a.ms : 0);
        }, 0);

    return {
      total: total,
      scoreable: scoreable,
      correct: correct,
      wrong: wrong,
      unanswered: unanswered,
      excluded: excluded,
      percent: percent,
      grade: gradeFor(percent),
      passed: percent >= (Number(cfg.passingScore) || 60),
      sections: sections,
      rows: rows,
      elapsedMs: elapsedMs,
      elapsedText: formatDuration(elapsedMs),
      dateText: formatDate(state.submittedAtMs || Date.now())
    };
  }

  /* ------------------------------ صفحة النتائج ------------------------------ */

  var CIRC = 2 * Math.PI * 82;

  function renderResults(state, container, handlers) {
    var cfg = window.EXAM_CONFIG || {};
    var res = compute(state);
    var h = handlers || {};
    var g = res.grade;

    var stats = [
      { v: res.correct + ' / ' + res.scoreable, l: 'إجابات صحيحة', le: 'Correct', cls: 'v-green' },
      { v: String(res.wrong), l: 'إجابات خاطئة', le: 'Wrong', cls: 'v-red' },
      { v: String(res.unanswered), l: 'انتهى وقتها بلا إجابة', le: 'Timed out', cls: 'v-gray' },
      { v: res.elapsedText, l: 'الوقت المستغرق', le: 'Total time', cls: '' }
    ];
    if (res.excluded > 0) {
      stats.splice(2, 0, {
        v: String(res.excluded), l: 'لم تُحتسب (فشل ملف صوتي)', le: 'Excluded (audio failed)', cls: 'v-gray'
      });
    }

    var barsHtml = res.sections.map(function (sec) {
      var cls = sec.percent >= 80 ? 'is-strong' : (sec.percent < 50 ? 'is-weak' : '');
      return '' +
        '<div class="section-bar">' +
          '<div class="section-bar-head">' +
            '<span>' + esc(sec.title.ar) + ' <span class="label-en" dir="ltr" lang="en">' + esc(sec.title.en) + '</span></span>' +
            '<span class="bar-score" dir="ltr">' + sec.correct + ' / ' + sec.scoreable + ' · ' + sec.percent + '%</span>' +
          '</div>' +
          '<div class="bar-track"><div class="bar-fill ' + cls + '" data-width="' + sec.percent + '"></div></div>' +
        '</div>';
    }).join('');

    var integrityBits = [];
    if (cfg.trackFocusLoss) {
      var blur = state.focusLossCount || 0;
      var leaves = state.leaveCount || 0;
      if (blur > 0 || leaves > 0) {
        integrityBits.push('تنبيهات مغادرة الصفحة أثناء الاختبار: ' + leaves + ' مرة، وفقدان التركيز: ' + blur + ' مرة.');
      }
    }
    integrityBits.push('هذه النتيجة محفوظة في متصفحك فقط، ويمكن تعديلها من جهازك، ولا تُعدّ سجلًا مركزيًا موثوقًا.');
    integrityBits.push('Local results can be changed on this device and are not a trusted central record.');

    var actions = [];
    if (cfg.reviewEnabled) actions.push('<button class="btn btn-primary" type="button" data-act="review">مراجعة الإجابات <span class="btn-en" dir="ltr" lang="en">Review Answers</span></button>');
    if (cfg.downloadResultEnabled) actions.push('<button class="btn btn-soft" type="button" data-act="download">تحميل النتيجة <span class="btn-en" dir="ltr" lang="en">Download Result</span></button>');
    if (cfg.printEnabled) actions.push('<button class="btn btn-soft" type="button" data-act="print">طباعة النتيجة <span class="btn-en" dir="ltr" lang="en">Print Result</span></button>');
    actions.push('<button class="btn btn-ghost" type="button" data-act="restart">محاولة جديدة <span class="btn-en" dir="ltr" lang="en">New attempt</span></button>');

    container.innerHTML = '' +
      '<div class="card results-card">' +
        '<div class="result-hero">' +
          '<div class="donut-wrap">' +
            '<svg class="donut" viewBox="0 0 190 190" role="img" aria-label="النسبة النهائية ' + res.percent + '%">' +
              '<circle class="donut-bg" cx="95" cy="95" r="82"></circle>' +
              '<circle class="donut-value' + (res.percent >= 99.5 ? ' is-full' : '') + '" id="donut-value" cx="95" cy="95" r="82" ' +
                'stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="' + CIRC.toFixed(2) + '"></circle>' +
            '</svg>' +
            '<div class="donut-center">' +
              '<span class="donut-percent">' + res.percent + '%</span>' +
              '<span class="donut-sub">النتيجة النهائية</span>' +
            '</div>' +
          '</div>' +
          '<div class="result-summary">' +
            '<h2 class="section-heading">النتيجة النهائية <span class="label-en" dir="ltr" lang="en">Final Result</span></h2>' +
            '<p class="result-name">' + esc(state.studentName) + '</p>' +
            '<p class="result-date">' + esc(res.dateText) + '</p>' +
            '<p class="score-line" dir="ltr">Score: ' + res.correct + ' / ' + res.scoreable + '</p>' +
            '<span class="grade-pill g-' + esc(g.key) + '">' + esc(g.label.ar) + ' · ' + esc(g.label.en) + '</span>' +
            '<p class="grade-message">' + esc(g.message.ar) +
              '<span class="label-en" dir="ltr" lang="en">' + esc(g.message.en) + '</span></p>' +
          '</div>' +
        '</div>' +

        '<div class="stats-grid">' +
          stats.map(function (s) {
            return '<div class="stat-box">' +
              '<div class="stat-value ' + s.cls + '" dir="ltr">' + esc(s.v) + '</div>' +
              '<div class="stat-label">' + esc(s.l) + ' <span class="label-en" dir="ltr" lang="en">' + esc(s.le) + '</span></div>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<h3 class="bars-title">أداء الأقسام <span class="label-en" dir="ltr" lang="en">Section performance</span></h3>' +
        '<div class="section-bars">' + barsHtml + '</div>' +

        '<div class="integrity-note">' + integrityBits.map(function (t, i) {
          return i === 0 ? esc(t) : '<span class="label-en" dir="ltr" lang="en">' + esc(t) + '</span>';
        }).join('') + '</div>' +

        '<div class="result-actions">' + actions.join('') + '</div>' +
        '<p class="disclaimer">اختبار مهارات اللغة الإنجليزية · A1–A2 · ' +
          esc(String((state.plan || []).length)) + ' سؤالًا</p>' +
      '</div>';

    /* حركة المخطط الدائري والأشرطة */
    var donut = container.querySelector('#donut-value');
    var bars = container.querySelectorAll('.bar-fill');
    requestAnimationFrame(function () {
      if (donut) {
        var offset = CIRC * (1 - Math.min(100, Math.max(0, res.percent)) / 100);
        donut.style.strokeDashoffset = offset.toFixed(2);
      }
      bars.forEach(function (bar) {
        bar.style.width = (bar.getAttribute('data-width') || 0) + '%';
      });
    });

    container.querySelectorAll('[data-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-act');
        if (act === 'review' && h.onReview) h.onReview();
        if (act === 'download' && h.onDownload) h.onDownload(res);
        if (act === 'print' && h.onPrint) h.onPrint();
        if (act === 'restart' && h.onRestart) h.onRestart();
      });
    });

    return res;
  }

  /* ------------------------------ المراجعة ------------------------------ */

  var STATUS_LABEL = {
    correct: { ar: 'صحيحة', en: 'Correct' },
    wrong: { ar: 'خاطئة', en: 'Wrong' },
    unanswered: { ar: 'بدون إجابة', en: 'Not answered' },
    excluded: { ar: 'لم تُحتسب', en: 'Not counted' }
  };

  function renderReview(state, container, onReplay) {
    var cfg = window.EXAM_CONFIG || {};
    var res = compute(state);
    var html = '';
    var currentSection = -1;

    res.rows.forEach(function (row) {
      var q = row.q;
      var secCfg = cfg.sections[row.entry.si] || {
        title: { ar: '—', en: '—' },
        short: { ar: '—', en: '—' }
      };
      var statusKey = row.status;
      var cls = 'is-' + (statusKey === 'unanswered' ? 'skip' : statusKey === 'excluded' ? 'skip' : statusKey);
      var label = STATUS_LABEL[statusKey] || STATUS_LABEL.unanswered;

      if (row.entry.si !== currentSection) {
        currentSection = row.entry.si;
        html += '<h3 class="review-section-title">' + esc(secCfg.title.ar) +
          ' <span class="label-en" dir="ltr" lang="en">' + esc(secCfg.title.en) + '</span></h3>';
      }

      var studentText = row.studentAnswer
        ? esc(row.studentAnswer)
        : '<span style="color:#6B7280">— ' + esc(label.ar) + ' —</span>';

      var answerDir = q.type === 'meaning' ? 'rtl' : 'ltr';
      var answerLang = q.type === 'meaning' ? 'ar' : 'en';
      var isEn = q.type !== 'meaning';
      var qText = q.type === 'builder'
        ? q.answer
        : (q.type === 'mistake' ? q.sentence : q.prompt);

      var audioHtml = '';
      if (q.type === 'listening' && q.audio) {
        audioHtml = '<div class="review-audio">' +
          '<button class="play-btn" type="button" data-replay="' + esc(q.audio) + '">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
            '<span>Play again</span>' +
          '</button></div>';
      }

      html += '' +
        '<article class="review-item ' + cls + '">' +
          '<div class="review-top">' +
            '<span class="q-badge">' + esc(secCfg.short.en) + '</span>' +
            '<span class="q-num">Q' + row.index + '</span>' +
            '<span class="review-status">' + esc(label.ar) + ' · ' + esc(label.en) + '</span>' +
          '</div>' +
          '<p class="review-q" dir="ltr" lang="en">' + esc(qText) + '</p>' +
          '<div class="review-rows">' +
            '<div class="review-row"><span class="rk">إجابتك</span><span class="rv' +
              (row.status === 'correct' ? ' ok' : row.status === 'wrong' ? ' no' : '') +
              (isEn ? ' en' : '') + '" dir="' + answerDir + '" lang="' + answerLang + '">' + studentText + '</span></div>' +
            '<div class="review-row"><span class="rk">الإجابة الصحيحة</span><span class="rv ok' +
              (isEn ? ' en' : '') + '" dir="' + answerDir + '" lang="' + answerLang + '">' + esc(row.correctAnswer) + '</span></div>' +
          '</div>' +
          (q.explanation ? '<p class="review-expl">' + esc(q.explanation) + '</p>' : '') +
          audioHtml +
        '</article>';
    });

    container.innerHTML = html;

    container.querySelectorAll('[data-replay]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (onReplay) onReplay(btn.getAttribute('data-replay'));
      });
    });

    return res;
  }

  /* ------------------------------ تقرير قابل للتنزيل ------------------------------ */

  function buildReport(state, res) {
    var cfg = window.EXAM_CONFIG || {};
    var g = res.grade;
    var sectionRows = res.sections.map(function (sec) {
      return '<tr><td>' + esc(sec.title.ar) + ' — ' + esc(sec.title.en) + '</td>' +
        '<td dir="ltr">' + sec.correct + ' / ' + sec.scoreable + '</td>' +
        '<td dir="ltr">' + sec.percent + '%</td></tr>';
    }).join('');

    var detailRows = res.rows.map(function (row) {
      var label = STATUS_LABEL[row.status] || STATUS_LABEL.unanswered;
      return '<tr>' +
        '<td>' + row.index + '</td>' +
        '<td>' + esc((cfg.sections[row.entry.si] || { short: { ar: '' } }).short.ar) + '</td>' +
        '<td class="en">' + esc(row.q.type === 'mistake' ? row.q.sentence : (row.q.type === 'builder' ? row.q.answer : row.q.prompt)) + '</td>' +
        '<td class="en">' + esc(row.studentAnswer || '—') + '</td>' +
        '<td class="en">' + esc(row.correctAnswer) + '</td>' +
        '<td>' + esc(label.ar) + '</td>' +
        '</tr>';
    }).join('');

    var css = '' +
      'body{font-family:Tahoma,"Segoe UI",Arial,sans-serif;background:#F5EDE3;color:#171717;margin:0;padding:28px;direction:rtl}' +
      '.sheet{max-width:900px;margin:0 auto;background:#fff;border-radius:18px;padding:32px;box-shadow:0 10px 30px rgba(56,37,27,.12)}' +
      'h1{font-size:22px;color:#38251B;margin:0 0 4px}h2{font-size:16px;color:#6F4E37;margin:26px 0 8px}' +
      '.sub{color:#8B6A52;font-size:13px;margin:0 0 20px}' +
      '.grid{display:flex;flex-wrap:wrap;gap:12px;margin:18px 0}' +
      '.box{flex:1 1 150px;border:1px solid #EADFD1;border-radius:12px;padding:14px;text-align:center}' +
      '.box b{display:block;font-size:22px;color:#38251B}.box span{font-size:12px;color:#8B6A52}' +
      'table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}' +
      'th,td{border:1px solid #EADFD1;padding:8px 10px;text-align:start;vertical-align:top}' +
      'th{background:#F5EDE3;color:#38251B}' +
      '.en{direction:ltr;text-align:left;font-family:Arial,sans-serif}' +
      '.grade{display:inline-block;background:#6F4E37;color:#fff;border-radius:999px;padding:6px 16px;font-size:14px;margin-top:10px}' +
      '.note{margin-top:22px;padding:12px 14px;background:#F1F0EE;border-radius:10px;font-size:12px;color:#4B5563}' +
      '@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border-radius:0}}';

    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
      '<title>نتيجة ' + esc(state.studentName) + ' — English Skills Assessment</title>' +
      '<style>' + css + '</style></head><body><div class="sheet">' +
      '<h1>نتيجة اختبار مهارات اللغة الإنجليزية</h1>' +
      '<p class="sub">English Skills Assessment · ' + esc(res.dateText) + '</p>' +
      '<p><strong>اسم الطالب:</strong> ' + esc(state.studentName) + '</p>' +
      '<div class="grid">' +
        '<div class="box"><b dir="ltr">' + res.correct + ' / ' + res.scoreable + '</b><span>الدرجة · Score</span></div>' +
        '<div class="box"><b>' + res.percent + '%</b><span>النسبة · Percentage</span></div>' +
        '<div class="box"><b>' + res.wrong + '</b><span>خاطئة · Wrong</span></div>' +
        '<div class="box"><b>' + res.unanswered + '</b><span>بدون إجابة · Timed out</span></div>' +
        '<div class="box"><b>' + esc(res.elapsedText) + '</b><span>الوقت المستغرق · Time</span></div>' +
      '</div>' +
      '<span class="grade">' + esc(g.label.ar) + ' · ' + esc(g.label.en) + '</span>' +
      '<p>' + esc(g.message.ar) + ' <span dir="ltr" style="direction:ltr">' + esc(g.message.en) + '</span></p>' +
      '<h2>أداء الأقسام · Section performance</h2>' +
      '<table><thead><tr><th>القسم · Section</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
      sectionRows + '</tbody></table>' +
      '<h2>تفصيل الأسئلة · Question details</h2>' +
      '<table><thead><tr><th>#</th><th>القسم</th><th>السؤال</th><th>إجابتك</th><th>الصحيحة</th><th>الحالة</th></tr></thead><tbody>' +
      detailRows + '</tbody></table>' +
      '<div class="note">هذا التقرير أُنشئ في المتصفح وحُفظ على جهازك. النتائج المحلية قابلة للتعديل ولا تُعدّ سجلًا مركزيًا موثوقًا.<br>' +
      'This report was generated in the browser and saved on your device. Local results can be edited and are not a trusted central record.</div>' +
      '</div></body></html>';
  }

  function downloadReport(state, res) {
    var html = buildReport(state, res);
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var safeName = String(state.studentName || 'student').replace(/[^\w\u0600-\u06FF-]+/g, '_').slice(0, 40);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'English_Exam_Result_' + safeName + '.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return a.download;
  }

  return {
    compute: compute,
    renderResults: renderResults,
    renderReview: renderReview,
    buildReport: buildReport,
    downloadReport: downloadReport,
    normalizeSentence: normalizeSentence,
    formatDuration: formatDuration,
    formatDate: formatDate,
    esc: esc
  };
})();
