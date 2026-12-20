// QUIZZES: a quiz is a recipe that picks questions. Add one entry per quiz.
//   categories + count -> a random pick of `count` questions from those categories
//   ids                -> a fixed list of question ids, in that order
PowerEd.quiz.addQuiz({ id: 'random-mix', name: 'Random mix', categories: ['equipments', 'instruments', 'valves'], count: 10 });
PowerEd.quiz.addQuiz({ id: 'pump-basics', name: 'Pump basics', ids: ['pump-1'] });
