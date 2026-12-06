function chooseAnswer(team, selected) {
  if (gameOver || nextTimer !== null || selected.disabled) return;

  const correctAnswer = rounds[questionIndex][1];

  if (selected.textContent !== correctAnswer) {
    selected.classList.add("wrong");
    selected.disabled = true;
    statusText.textContent = `Баг ${team + 1} буруу хариуллаа. Үргэлжлүүлэн хариулаарай.`;
    return;
  }

  selected.classList.add("correct");
  statusText.textContent = `Баг ${team + 1} түрүүлж зөв хариуллаа!`;

  answerPanels.forEach(panel => {
    panel.querySelectorAll("button").forEach(button => {
      button.disabled = true;
    });
  });

  ropePosition += team === 0 ? -1 : 1;
  moveRope();

  nextTimer = setTimeout(() => {
    nextTimer = null;

    if (Math.abs(ropePosition) >= winningPulls) {
      finishGame();
      return;
    }

    questionIndex++;
    showQuestion();
  }, answerDelay);
}
