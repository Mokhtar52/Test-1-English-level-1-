/* =====================================================================
   audio.js — تشغيل ملفات الاستماع
   • عنصر صوت واحد فقط: لا يمكن تشغيل ملفين في الوقت نفسه.
   • عدّاد مرات الاستماع لكل ملف.
   • رصد فشل التحميل: يُعلَّم السؤال ولا يُحتسب كإجابة خاطئة.
   • إيقاف الصوت عند الانتقال للسؤال التالي.
   ===================================================================== */
window.ExamAudio = (function () {
  'use strict';

  var CFG = window.EXAM_CONFIG || {};
  var element = null;
  var currentFile = '';
  var plays = {};       // file -> عدد المرات المستخدمة
  var failed = {};      // file -> true عند فشل التحميل
  var probes = {};      // file -> عنصر للفحص المسبق
  var listeners = { status: null, error: null };

  function audioDir() {
    return (CFG.audioDir || 'assets/audio/');
  }

  function srcFor(file) {
    return audioDir() + file;
  }

  function getElement() {
    if (element) return element;
    element = new Audio();
    element.preload = 'auto';

    element.addEventListener('ended', function () {
      notify('ended');
    });

    element.addEventListener('error', function () {
      if (!currentFile) return;
      failed[currentFile] = true;
      notify('error', currentFile);
    });

    element.addEventListener('play', function () {
      notify('playing');
    });

    element.addEventListener('pause', function () {
      if (element.ended) return;
      notify('paused');
    });

    return element;
  }

  function notify(kind, file) {
    if (kind === 'error') {
      if (typeof listeners.error === 'function') listeners.error(file || currentFile);
      if (typeof listeners.status === 'function') listeners.status('error', file || currentFile);
      return;
    }
    if (typeof listeners.status === 'function') listeners.status(kind, file || currentFile);
  }

  /* فحص مسبق لملف واحد: يكشف الملف المفقود قبل أن يضغط الطالب */
  function probe(file) {
    if (!file || probes[file] || failed[file]) return;
    try {
      var a = new Audio();
      a.preload = 'auto';
      a.src = srcFor(file);
      probes[file] = a;
      a.addEventListener('error', function () {
        failed[file] = true;
        if (typeof listeners.error === 'function') listeners.error(file);
        if (file === currentFile) notify('error', file);
      });
      a.load();
    } catch (e) {
      /* المتصفح لا يدعم Audio — سيُعلَّم الفشل عند أول تشغيل */
    }
  }

  function play(file, callbacks, opts) {
    var ignoreLimit = !!(opts && opts.ignoreLimit);
    if (!file) return { ok: false, reason: 'missing' };

    if (failed[file]) {
      if (callbacks && callbacks.onError) callbacks.onError(file, 'unavailable');
      return { ok: false, reason: 'failed' };
    }

    var used = plays[file] || 0;
    var limit = Number(CFG.maxAudioPlays) || 3;
    if (!ignoreLimit && used >= limit) return { ok: false, reason: 'limit' };

    var el = getElement();
    stop();

    currentFile = file;
    if (!ignoreLimit) plays[file] = used + 1;

    try {
      el.src = srcFor(file);
      el.currentTime = 0;
      el.load();
    } catch (e) {
      failed[file] = true;
      if (callbacks && callbacks.onError) callbacks.onError(file, 'load');
      return { ok: false, reason: 'load' };
    }

    var p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function (err) {
        // المنع التلقائي للتشغيل لا يعني أن الملف تالف
        if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
          notify('blocked');
          return;
        }
        failed[file] = true;
        if (callbacks && callbacks.onError) callbacks.onError(file, 'play');
        notify('error', file);
      });
    }

    return { ok: true, playsUsed: plays[file], playsLeft: Math.max(0, limit - plays[file]) };
  }

  function stop() {
    if (!element) return;
    try {
      element.pause();
      element.currentTime = 0;
    } catch (e) { /* تجاهل */ }
    currentFile = '';
  }

  return {
    play: play,
    stop: stop,
    probe: probe,
    srcFor: srcFor,
    playsUsed: function (file) { return plays[file] || 0; },
    playsLeft: function (file) {
      var limit = Number(CFG.maxAudioPlays) || 3;
      return Math.max(0, limit - (plays[file] || 0));
    },
    hasFailed: function (file) { return !!failed[file]; },
    markFailed: function (file) { if (file) failed[file] = true; },
    onStatus: function (fn) { listeners.status = fn; },
    onError: function (fn) { listeners.error = fn; },
    reset: function () { plays = {}; failed = {}; probes = {}; stop(); }
  };
})();
