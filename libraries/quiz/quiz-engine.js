// QUIZ ENGINE (structure ready, not shown on the website yet).
// The quiz feature is split into separate files so each part can be edited alone:
//   quiz/categories.js                 the topics (Equipments, Instruments, Valves)
//   quiz/questions/*.js                the questions. One file per topic is a good habit.
//   quiz/question-types/*.js           HOW a question is shown and checked (multiple choice, true/false, ...)
//   quiz/quizzes.js                    which questions/categories make up each quiz
//   quiz/quiz-engine.js (this file)    the registries + picking questions for a quiz
//
// When you are ready to build the Quiz page:
//   1. In config/libraries.config.js change the quiz entry to  type:'custom'
//   2. Create quiz/quiz-page.js with  PowerEd.pages.quiz = { mount(el){ ... } }  and add it to the "quiz" list in config/files.js
//   3. Inside mount(), use PowerEd.quiz.build('<quizId>') to get the questions and PowerEd.quiz.types[...] to show them.
PowerEd.quiz = {
  categories: {},   // id -> { id, name }
  questions: [],    // every question from every file in quiz/questions/
  types: {},        // type name -> { render(question, container, onAnswer), check(question, answer) }
  quizzes: {},      // id -> { id, name, categories:[...], count, ids:[...] }

  addCategory: function (c) { this.categories[c.id] = c; },
  addQuestions: function (list) { this.questions = this.questions.concat(list); },
  addType: function (name, def) { this.types[name] = def; },
  addQuiz: function (q) { this.quizzes[q.id] = q; },

  // Returns the list of questions for a quiz: fixed ids if given, otherwise a random pick from its categories.
  build: function (quizId) {
    var qz = this.quizzes[quizId]; if (!qz) return [];
    var pool = this.questions.filter(function (q) { return qz.ids ? qz.ids.indexOf(q.id) >= 0 : (!qz.categories || qz.categories.indexOf(q.category) >= 0); });
    if (qz.ids) return pool;
    pool = pool.slice().sort(function () { return Math.random() - .5; });
    return pool.slice(0, qz.count || pool.length);
  }
};
