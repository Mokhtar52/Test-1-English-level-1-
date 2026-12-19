/* =====================================================================
   English Skills Assessment — إعدادات الاختبار
   ملف الإعدادات المستقل: عدّل القيم هنا فقط، دون الحاجة لمس بقية الملفات.
   ===================================================================== */
window.EXAM_CONFIG = {
  /* إصدار الإعدادات — يُستخدم لإبطال أي محاولة قديمة محفوظة في المتصفح
     بعد تغيير الأسئلة أو التوزيع. غيّره عند تعديل بنك الأسئلة. */
  version: "1.0.0",

  /* عناوين عامة */
  examTitle: { ar: "اختبار مهارات اللغة الإنجليزية", en: "English Skills Assessment" },

  /* مجلد ملفات الصوت (مسار نسبي — لا تبدأه بشرطة مائلة) */
  audioDir: "assets/audio/",

  /* عدد مرات الاستماع المسموح بها لكل سؤال في قسم الاستماع */
  maxAudioPlays: 3,

  /* درجة النجاح (بالنسبة المئوية) */
  passingScore: 60,

  /* خلط ترتيب الأسئلة داخل كل قسم، وخلط ترتيب الخيارات */
  randomizeQuestions: true,
  randomizeOptions: true,

  /* إظهار أزرار المراجعة والتنزيل والطباعة في صفحة النتائج */
  reviewEnabled: true,
  downloadResultEnabled: true,
  printEnabled: true,

  /* إجراءات تقليل النسخ (يمكن للمدرس تعطيلها) */
  preventCopy: true,       // تعطيل التحديد/النسخ/القائمة اليمنى داخل منطقة الأسئلة
  warnOnLeave: true,       // تنبيه مهذب عند محاولة إغلاق الصفحة أثناء الاختبار
  trackFocusLoss: true,    // تسجيل مغادرة التبويب وفقدان التركيز محليًا

  /* مفتاح التخزين المحلي لاستعادة التقدم بعد إعادة تحميل الصفحة */
  storageKey: "eie_exam_state_v1",

  /* الأقسام الأربعة: العدد والوقت لكل سؤال قابلان للتعديل من هنا */
  sections: [
    {
      id: "meaning",
      icon: "assets/icons/book.svg",
      title: { ar: "معاني الكلمات والجمل", en: "Vocabulary & Meaning" },
      short: { ar: "المعاني", en: "Vocabulary" },
      count: 20,
      seconds: 25
    },
    {
      id: "builder",
      icon: "assets/icons/puzzle.svg",
      title: { ar: "ترتيب الكلمات", en: "Sentence Builder" },
      short: { ar: "ترتيب الكلمات", en: "Sentence Builder" },
      count: 10,
      seconds: 45
    },
    {
      id: "mistake",
      icon: "assets/icons/search.svg",
      title: { ar: "اكتشاف الخطأ", en: "Find the Mistake" },
      short: { ar: "اكتشاف الخطأ", en: "Find the Mistake" },
      count: 10,
      seconds: 30
    },
    {
      id: "listening",
      icon: "assets/icons/headphones.svg",
      title: { ar: "الاستماع", en: "Listening Challenge" },
      short: { ar: "الاستماع", en: "Listening" },
      count: 25,
      seconds: 25
    }
  ],

  /* التقييم النهائي حسب النسبة المئوية */
  grading: [
    {
      min: 90, max: 100, key: "excellent",
      label: { ar: "ممتاز", en: "Excellent" },
      message: {
        ar: "عمل رائع! استمر في التعلم.",
        en: "Excellent work! Keep learning."
      }
    },
    {
      min: 80, max: 89, key: "veryGood",
      label: { ar: "جيد جدًا", en: "Very Good" },
      message: {
        ar: "أداء جيد جدًا! أنت على الطريق الصحيح، راجع الأخطاء القليلة وستصل للقمة.",
        en: "Very good! You are on the right track. Review the few mistakes and you will reach the top."
      }
    },
    {
      min: 70, max: 79, key: "good",
      label: { ar: "جيد", en: "Good" },
      message: {
        ar: "أداء جيد. راجع الكلمات التي أخطأت فيها وكرر الاستماع إليها.",
        en: "Good work. Review the words you missed and listen to them again."
      }
    },
    {
      min: 60, max: 69, key: "pass",
      label: { ar: "ناجح", en: "Pass" },
      message: {
        ar: "لقد نجحت. تحتاج إلى مراجعة إضافية للكلمات والجمل الأساسية.",
        en: "You passed. A little more review of the basic words and sentences will help."
      }
    },
    {
      min: 0, max: 59, key: "needsPractice",
      label: { ar: "يحتاج إلى تدريب", en: "Needs Practice" },
      message: {
        ar: "لا تقلق، هذا بداية الطريق. راجع الدرس وأعد الاختبار بعد المراجعة.",
        en: "Do not worry, this is just the start. Review the lesson and try again."
      }
    }
  ]
};
