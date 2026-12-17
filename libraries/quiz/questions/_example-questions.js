// QUIZ QUESTIONS: copy this file for each topic (e.g. quiz/questions/pumps.js) and list the file in config/files.js.
// Each question needs a unique id, a category (see quiz/categories.js) and a type (see quiz/question-types/).
PowerEd.quiz.addQuestions([
  { id: 'pump-1', category: 'pumps', type: 'multiple-choice',
    text: 'Which part of a centrifugal pump adds energy to the water?',
    options: ['The impeller', 'The coupling', 'The baseplate'], answer: 0,
    explanation: 'The motor spins the impeller, and its vanes throw the water outward.' },
  { id: 'valve-1', category: 'valves', type: 'multiple-choice',
    text: 'How far does a butterfly valve disc turn between fully closed and fully open?',
    options: ['A quarter turn (90 degrees)', 'A full turn', 'Ten turns'], answer: 0,
    explanation: 'A quarter turn swings the disc from across the flow to along it.' }
]);
