/* =====================================================================
   بنك الأسئلة — 65 سؤالًا (20 معاني + 10 ترتيب + 10 خطأ + 25 استماع)
   ---------------------------------------------------------------------
   • كل سؤال له معرّف ثابت (id) لا يتغيّر، ولا يُعتمد على رقم الخيار بعد
     خلطه لتحديد الإجابة الصحيحة.
   • لإضافة سؤال: أضف كائنًا جديدًا بنفس الشكل داخل القسم المناسب.
   • لإضافة أسئلة أكثر من العدد المطلوب: زد count في config.js وسيختار
     التطبيق أسئلة عشوائية من البنك في كل محاولة.
   ===================================================================== */
window.QUESTION_BANK = {

  /* ============================ القسم الأول ============================
     معاني الكلمات والجمل — خيارات عربية فقط، إجابة صحيحة واحدة.
     ==================================================================== */
  meaning: [
    {
      id: "meaning_001",
      type: "meaning",
      prompt: "Nice to meet you.",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["سعيد بلقائك", "أين تعيش؟", "تصبح على خير"],
      correctAnswer: "سعيد بلقائك",
      explanation: "تُقال عند مقابلة شخص لأول مرة، ومعناها: سعيد بلقائك."
    },
    {
      id: "meaning_002",
      type: "meaning",
      prompt: "How are you?",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["كيف حالك؟", "ما اسمك؟", "من أين أنت؟"],
      correctAnswer: "كيف حالك؟",
      explanation: "سؤال عن الحال، والرد عليه: I'm fine, thank you."
    },
    {
      id: "meaning_003",
      type: "meaning",
      prompt: "Where are you from?",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["من أين أنت؟", "ما اسمك؟", "ماذا تعمل؟"],
      correctAnswer: "من أين أنت؟",
      explanation: "سؤال عن البلد، والرد: I'm from Egypt."
    },
    {
      id: "meaning_004",
      type: "meaning",
      prompt: "Where do you live?",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["أين تعيش؟", "من أين أنت؟", "كم عمرك؟"],
      correctAnswer: "أين تعيش؟",
      explanation: "سؤال عن مكان الإقامة، والرد: I live in Cairo."
    },
    {
      id: "meaning_005",
      type: "meaning",
      prompt: "What do you do?",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["ما هي وظيفتك؟", "ماذا تأكل؟", "كم عمرك؟"],
      correctAnswer: "ما هي وظيفتك؟",
      explanation: "سؤال عن العمل، والرد: I'm a teacher. أو I'm a student."
    },
    {
      id: "meaning_006",
      type: "meaning",
      prompt: "How old are you?",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["كم عمرك؟", "كيف حالك؟", "أين تعيش؟"],
      correctAnswer: "كم عمرك؟",
      explanation: "سؤال عن العمر، والرد: I'm 25 years old."
    },
    {
      id: "meaning_007",
      type: "meaning",
      prompt: "Do you have children?",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["هل لديك أطفال؟", "هل أنت متزوج؟", "كم عمرك؟"],
      correctAnswer: "هل لديك أطفال؟",
      explanation: "سؤال عن الأسرة، والرد: Yes, I have two children."
    },
    {
      id: "meaning_008",
      type: "meaning",
      prompt: "See you later.",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["أراك لاحقًا", "صباح الخير", "سعيد بلقائك"],
      correctAnswer: "أراك لاحقًا",
      explanation: "من عبارات الوداع، مثل: See you tomorrow."
    },
    {
      id: "meaning_009",
      type: "meaning",
      prompt: "Take care.",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["اعتنِ بنفسك", "كيف حالك؟", "ما اسمك؟"],
      correctAnswer: "اعتنِ بنفسك",
      explanation: "تُقال عند الوداع بمعنى: اعتنِ بنفسك."
    },
    {
      id: "meaning_010",
      type: "meaning",
      prompt: "Have a nice day!",
      promptAr: "ما معنى هذه العبارة؟",
      options: ["أتمنى لك يومًا سعيدًا", "تصبح على خير", "أراك غدًا"],
      correctAnswer: "أتمنى لك يومًا سعيدًا",
      explanation: "دعوة لطيفة عند الوداع، ومثلها: Have a good evening."
    },
    {
      id: "meaning_011",
      type: "meaning",
      prompt: "Enough",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["كافٍ", "محطة", "قرار"],
      correctAnswer: "كافٍ",
      explanation: "Enough = كافٍ. وتُنطق «إنَف» وتنتهي بصوت /f/."
    },
    {
      id: "meaning_012",
      type: "meaning",
      prompt: "Laugh",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["يضحك", "يبكي", "يجري"],
      correctAnswer: "يضحك",
      explanation: "Laugh = يضحك، وتُنطق «لاف»."
    },
    {
      id: "meaning_013",
      type: "meaning",
      prompt: "Tough",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["صعب / قاسٍ", "سهل", "لذيذ"],
      correctAnswer: "صعب / قاسٍ",
      explanation: "Tough = صعب أو قاسٍ، وتُنطق «تَف» وليست «تُوج»."
    },
    {
      id: "meaning_014",
      type: "meaning",
      prompt: "Though",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["بالرغم من", "من خلال", "فكرة"],
      correctAnswer: "بالرغم من",
      explanation: "Though = بالرغم من، وتُنطق «ذَو»."
    },
    {
      id: "meaning_015",
      type: "meaning",
      prompt: "Dough",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["عجين", "ماء", "كنز"],
      correctAnswer: "عجين",
      explanation: "Dough = عجين، وتُنطق «دَو» والـ gh صامتة."
    },
    {
      id: "meaning_016",
      type: "meaning",
      prompt: "Thought",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["فكرة", "طريق", "متعة"],
      correctAnswer: "فكرة",
      explanation: "Thought = فكرة (وتعني أيضًا: فكّر، ماضي think)."
    },
    {
      id: "meaning_017",
      type: "meaning",
      prompt: "Bought",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["اشترى", "باع", "أكل"],
      correctAnswer: "اشترى",
      explanation: "Bought = اشترى (ماضي buy)، والـ gh صامتة."
    },
    {
      id: "meaning_018",
      type: "meaning",
      prompt: "Musician",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["موسيقي", "ساحر", "مدرّس"],
      correctAnswer: "موسيقي",
      explanation: "Musician = موسيقي، وتنتهي بصوت «شِن»."
    },
    {
      id: "meaning_019",
      type: "meaning",
      prompt: "Delicious",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["لذيذ", "صعب", "خاص"],
      correctAnswer: "لذيذ",
      explanation: "Delicious = لذيذ، وتنتهي بصوت «شَس»."
    },
    {
      id: "meaning_020",
      type: "meaning",
      prompt: "Information",
      promptAr: "ما معنى هذه الكلمة؟",
      options: ["معلومات", "انفجار", "قرار"],
      correctAnswer: "معلومات",
      explanation: "Information = معلومات، ولا تُجمع بإضافة s."
    }
  ],

  /* ============================ القسم الثاني ============================
     ترتيب الكلمات — tokens هي كلمات الجملة نفسها مع علامات الترقيم،
     و answer هي الجملة الصحيحة الكاملة.
     ==================================================================== */
  builder: [
    {
      id: "builder_001",
      type: "builder",
      tokens: ["meet", "you.", "Nice", "to"],
      answer: "Nice to meet you.",
      explanation: "تبدأ الجملة بحرف كبير Nice وتنتهي بنقطة: Nice to meet you."
    },
    {
      id: "builder_002",
      type: "builder",
      tokens: ["name?", "What's", "your"],
      answer: "What's your name?",
      explanation: "سؤال الاسم: What's your name? لاحظ علامة الاستفهام في النهاية."
    },
    {
      id: "builder_003",
      type: "builder",
      tokens: ["Egypt.", "I'm", "from"],
      answer: "I'm from Egypt.",
      explanation: "I'm = I am، ويأتي بعدها from ثم اسم البلد."
    },
    {
      id: "builder_004",
      type: "builder",
      tokens: ["Cairo.", "live", "I", "in"],
      answer: "I live in Cairo.",
      explanation: "الترتيب: الفاعل I ثم الفعل live ثم المكان in Cairo."
    },
    {
      id: "builder_005",
      type: "builder",
      tokens: ["you?", "old", "How", "are"],
      answer: "How old are you?",
      explanation: "سؤال العمر يبدأ بـ How old ثم are you."
    },
    {
      id: "builder_006",
      type: "builder",
      tokens: ["fine,", "you.", "thank", "I'm"],
      answer: "I'm fine, thank you.",
      explanation: "الرد المعتاد: I'm fine, thank you. وبعد fine تأتي فاصلة."
    },
    {
      id: "builder_007",
      type: "builder",
      tokens: ["from?", "you", "Where", "are"],
      answer: "Where are you from?",
      explanation: "سؤال عن البلد يبدأ بـ Where ثم are you from."
    },
    {
      id: "builder_008",
      type: "builder",
      tokens: ["you.", "meeting", "nice", "It", "was"],
      answer: "It was nice meeting you.",
      explanation: "عبارة وداع مهذبة بعد التعارف: It was nice meeting you."
    },
    {
      id: "builder_009",
      type: "builder",
      tokens: ["evening.", "good", "Have", "a"],
      answer: "Have a good evening.",
      explanation: "دعوة عند الوداع مساءً: Have a good evening."
    },
    {
      id: "builder_010",
      type: "builder",
      tokens: ["is", "Ali.", "name", "My"],
      answer: "My name is Ali.",
      explanation: "الترتيب: My name ثم is ثم الاسم."
    }
  ],

  /* ============================ القسم الثالث ============================
     اكتشاف الخطأ — خطأ واحد فقط في كل جملة، والطالب يضغط الكلمة الخاطئة.
     wrongIndex هو موضع الكلمة الخاطئة بعد تقسيم الجملة على المسافات (يبدأ من 0).
     ==================================================================== */
  mistake: [
    {
      id: "mistake_001",
      type: "mistake",
      sentence: "I am from Egypt and I lives in Cairo.",
      wrongIndex: 6,
      wrong: "lives",
      explanation: "مع I نستخدم live وليس lives، فالصواب: I live in Cairo."
    },
    {
      id: "mistake_002",
      type: "mistake",
      sentence: "She are a teacher.",
      wrongIndex: 1,
      wrong: "are",
      explanation: "مع She نستخدم is: She is a teacher."
    },
    {
      id: "mistake_003",
      type: "mistake",
      sentence: "I has two children.",
      wrongIndex: 1,
      wrong: "has",
      explanation: "مع I نستخدم have: I have two children."
    },
    {
      id: "mistake_004",
      type: "mistake",
      sentence: "My name are John.",
      wrongIndex: 2,
      wrong: "are",
      explanation: "name مفرد، لذلك نستخدم is: My name is John."
    },
    {
      id: "mistake_005",
      type: "mistake",
      sentence: "They is from England.",
      wrongIndex: 1,
      wrong: "is",
      explanation: "مع They نستخدم are: They are from England."
    },
    {
      id: "mistake_006",
      type: "mistake",
      sentence: "He live in Cairo.",
      wrongIndex: 1,
      wrong: "live",
      explanation: "مع He نضيف s للفعل: He lives in Cairo."
    },
    {
      id: "mistake_007",
      type: "mistake",
      sentence: "Do you have childrens?",
      wrongIndex: 3,
      wrong: "childrens?",
      explanation: "جمع child هو children بدون s: Do you have children?"
    },
    {
      id: "mistake_008",
      type: "mistake",
      sentence: "Ali have two children.",
      wrongIndex: 1,
      wrong: "have",
      explanation: "Ali اسم مفرد مذكر، لذلك نستخدم has: Ali has two children."
    },
    {
      id: "mistake_009",
      type: "mistake",
      sentence: "I am 25 years old and my brother is 20 year old.",
      wrongIndex: 10,
      wrong: "year",
      explanation: "بعد الأعداد أكبر من واحد نستخدم years: 20 years old."
    },
    {
      id: "mistake_010",
      type: "mistake",
      sentence: "We is from the same city.",
      wrongIndex: 1,
      wrong: "is",
      explanation: "مع We نستخدم are: We are from the same city."
    }
  ],

  /* ============================ القسم الرابع ============================
     الاستماع — ملف صوتي محلي واحد لكل سؤال، وثلاثة اختيارات إنجليزية.
     audio هو اسم الملف داخل مجلد config.audioDir.
     الكلمة الصحيحة = correctAnswer، ويجب أن تطابق الكلمة المنطوقة في الملف.
     ==================================================================== */
  listening: [
    {
      id: "listening_001", type: "listening", audio: "01-enough.mp3",
      options: ["Enough", "Though", "Laugh"], correctAnswer: "Enough",
      explanation: "Enough تُنطق «إنَف» /ɪˈnʌf/، والـ gh هنا تُنطق /f/."
    },
    {
      id: "listening_002", type: "listening", audio: "02-laugh.mp3",
      options: ["Laugh", "Tough", "Enough"], correctAnswer: "Laugh",
      explanation: "Laugh تُنطق «لاف» /læf/، و augh تُنطق /æf/."
    },
    {
      id: "listening_003", type: "listening", audio: "03-tough.mp3",
      options: ["Tough", "Though", "Through"], correctAnswer: "Tough",
      explanation: "Tough تُنطق «تَف» /tʌf/، و ough تُنطق /ʌf/."
    },
    {
      id: "listening_004", type: "listening", audio: "04-though.mp3",
      options: ["Though", "Thought", "Through"], correctAnswer: "Though",
      explanation: "Though تُنطق «ذَو» /ðoʊ/، ولا يوجد صوت /f/ في نهايتها."
    },
    {
      id: "listening_005", type: "listening", audio: "05-dough.mp3",
      options: ["Dough", "Though", "Bought"], correctAnswer: "Dough",
      explanation: "Dough تُنطق «دَو» /doʊ/، وتعني عجين."
    },
    {
      id: "listening_006", type: "listening", audio: "06-through.mp3",
      options: ["Through", "Thought", "Tough"], correctAnswer: "Through",
      explanation: "Through تُنطق «ثرو» /θruː/، و ough تُنطق /uː/."
    },
    {
      id: "listening_007", type: "listening", audio: "07-thought.mp3",
      options: ["Thought", "Though", "Bought"], correctAnswer: "Thought",
      explanation: "Thought تُنطق «ثوت» /θɔːt/، وتبدأ بصوت th."
    },
    {
      id: "listening_008", type: "listening", audio: "08-bought.mp3",
      options: ["Bought", "Dough", "Thought"], correctAnswer: "Bought",
      explanation: "Bought تُنطق «بوت» /bɔːt/، والـ gh صامتة تمامًا."
    },
    {
      id: "listening_009", type: "listening", audio: "09-station.mp3",
      options: ["Station", "Action", "Question"], correctAnswer: "Station",
      explanation: "Station تُنطق «ستيشن» /ˈsteɪʃən/، و tion تُنطق «شِن»."
    },
    {
      id: "listening_010", type: "listening", audio: "10-action.mp3",
      options: ["Action", "Station", "Question"], correctAnswer: "Action",
      explanation: "Action تُنطق «أكشن» /ˈækʃən/."
    },
    {
      id: "listening_011", type: "listening", audio: "11-musician.mp3",
      options: ["Musician", "Magician", "Decision"], correctAnswer: "Musician",
      explanation: "Musician تُنطق «ميوزيشن» /mjuˈzɪʃən/، و cian تُنطق «شِن»."
    },
    {
      id: "listening_012", type: "listening", audio: "12-essential.mp3",
      options: ["Essential", "Special", "Social"], correctAnswer: "Essential",
      explanation: "Essential تُنطق «إسِنشَل» /ɪˈsenʃəl/، و tial تُنطق «شِل»."
    },
    {
      id: "listening_013", type: "listening", audio: "13-special.mp3",
      options: ["Special", "Essential", "Social"], correctAnswer: "Special",
      explanation: "Special تُنطق «سبِشَل» /ˈspeʃəl/، و cial تُنطق «شِل»."
    },
    {
      id: "listening_014", type: "listening", audio: "14-delicious.mp3",
      options: ["Delicious", "Precious", "Decision"], correctAnswer: "Delicious",
      explanation: "Delicious تُنطق «دِليشَس» /dɪˈlɪʃəs/، و cious تُنطق «شَس»."
    },
    {
      id: "listening_015", type: "listening", audio: "15-picture.mp3",
      options: ["Picture", "Future", "Nature"], correctAnswer: "Picture",
      explanation: "Picture تُنطق «بِكشَر» /ˈpɪktʃər/، و ture تُنطق «تشر»."
    },
    {
      id: "listening_016", type: "listening", audio: "16-future.mp3",
      options: ["Future", "Picture", "Nature"], correctAnswer: "Future",
      explanation: "Future تُنطق «فيوتشر» /ˈfjuːtʃər/."
    },
    {
      id: "listening_017", type: "listening", audio: "17-question.mp3",
      options: ["Question", "Station", "Suggestion"], correctAnswer: "Question",
      explanation: "Question تُنطق «كويستشِن» /ˈkwestʃən/، و tion بعد s تُنطق «تشِن»."
    },
    {
      id: "listening_018", type: "listening", audio: "18-suggestion.mp3",
      options: ["Suggestion", "Question", "Decision"], correctAnswer: "Suggestion",
      explanation: "Suggestion تُنطق «سَجِستشِن» /səˈdʒestʃən/."
    },
    {
      id: "listening_019", type: "listening", audio: "19-measure.mp3",
      options: ["Measure", "Pleasure", "Treasure"], correctAnswer: "Measure",
      explanation: "Measure تُنطق «مِجَر» /ˈmeʒər/، و s هنا تُنطق /ʒ/."
    },
    {
      id: "listening_020", type: "listening", audio: "20-pleasure.mp3",
      options: ["Pleasure", "Treasure", "Measure"], correctAnswer: "Pleasure",
      explanation: "Pleasure تُنطق «بلِجَر» /ˈpleʒər/، وتعني متعة."
    },
    {
      id: "listening_021", type: "listening", audio: "21-treasure.mp3",
      options: ["Treasure", "Pleasure", "Measure"], correctAnswer: "Treasure",
      explanation: "Treasure تُنطق «ترِجَر» /ˈtreʒər/، وتعني كنز."
    },
    {
      id: "listening_022", type: "listening", audio: "22-decision.mp3",
      options: ["Decision", "Explosion", "Information"], correctAnswer: "Decision",
      explanation: "Decision تُنطق «دِسِجَن» /dɪˈsɪʒən/، و sion تُنطق «جَن»."
    },
    {
      id: "listening_023", type: "listening", audio: "23-explosion.mp3",
      options: ["Explosion", "Information", "Decision"], correctAnswer: "Explosion",
      explanation: "Explosion تُنطق «إكسبلوجَن» /ɪkˈsploʊʒən/، وتعني انفجار."
    },
    {
      id: "listening_024", type: "listening", audio: "24-information.mp3",
      options: ["Information", "Explosion", "Station"], correctAnswer: "Information",
      explanation: "Information تُنطق «إنفَرمِيشِن» /ˌɪnfərˈmeɪʃən/."
    },
    {
      id: "listening_025", type: "listening", audio: "25-nature.mp3",
      options: ["Nature", "Future", "Picture"], correctAnswer: "Nature",
      explanation: "Nature تُنطق «نيچَر» /ˈneɪtʃər/، وتعني طبيعة."
    }
  ]
};
