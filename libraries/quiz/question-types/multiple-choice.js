// QUESTION TYPE: 'multiple-choice'. One file per type. To add a new type (true/false, drag-and-match, "click the part"...):
// copy this file, change the name, and add it to the "quiz" list in config/files.js.
//
// A question of this type looks like:
//   { id:'pump-1', category:'pumps', type:'multiple-choice', text:'What does the impeller do?',
//     options:['Adds energy to the water','Seals the shaft','Measures flow'], answer:0, explanation:'...' }
PowerEd.quiz.addType('multiple-choice', {
  // Draws the question inside `container`. Call onAnswer(index) when the player picks something.
  render: function (q, container, onAnswer) {
    container.innerHTML = '<p>' + q.text + '</p>' + q.options.map(function (o, i) { return '<button class="btn ghost" data-i="' + i + '">' + o + '</button>'; }).join('');
    container.querySelectorAll('button').forEach(function (b) { b.onclick = function () { onAnswer(+b.dataset.i); }; });
  },
  // True if the answer is right
  check: function (q, answer) { return answer === q.answer; }
});
