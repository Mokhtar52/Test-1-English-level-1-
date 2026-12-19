/* =====================================================================
   timer.js — مؤقت السؤال
   يعتمد على وقت انتهاء فعلي محفوظ (deadline) لا على عدّاد تنازلي فقط،
   حتى لا يعيد تحديث الصفحة ضبط الوقت، وحتى يبقى دقيقًا لو تجمّد التبويب.
   ===================================================================== */
window.ExamTimer = (function () {
  'use strict';

  var deadline = 0;
  var totalMs = 0;
  var handle = null;
  var onTick = null;
  var onExpire = null;
  var running = false;
  var expiredFired = false;

  function now() { return Date.now(); }

  function remainingMs() {
    return Math.max(0, deadline - now());
  }

  function emit() {
    if (typeof onTick === 'function') {
      onTick(remainingMs(), totalMs);
    }
  }

  function clearHandle() {
    if (handle !== null) {
      clearInterval(handle);
      handle = null;
    }
  }

  function loop() {
    if (!running) return;
    emit();
    if (remainingMs() <= 0 && !expiredFired) {
      expiredFired = true;
      running = false;
      clearHandle();
      emit();
      if (typeof onExpire === 'function') onExpire();
    }
  }

  function begin(opts) {
    onTick = (opts && opts.onTick) || null;
    onExpire = (opts && opts.onExpire) || null;
    expiredFired = false;
    running = true;
    clearHandle();
    emit();
    handle = setInterval(loop, 100);
  }

  return {
    /* بدء مؤقت جديد بعدد ثوانٍ */
    start: function (seconds, opts) {
      totalMs = Math.max(0, Number(seconds) || 0) * 1000;
      deadline = now() + totalMs;
      begin(opts);
      return deadline;
    },

    /* استئناف مؤقت محفوظ: يُستخدم بعد إعادة تحميل الصفحة */
    resumeUntil: function (deadlineMs, seconds, opts) {
      deadline = Number(deadlineMs) || (now() + (Number(seconds) || 0) * 1000);
      totalMs = Math.max(0, Number(seconds) || 0) * 1000;
      begin(opts);
      return deadline;
    },

    stop: function () {
      running = false;
      clearHandle();
    },

    remainingMs: remainingMs,
    totalMs: function () { return totalMs; },
    deadline: function () { return deadline; },
    isRunning: function () { return running; }
  };
})();
