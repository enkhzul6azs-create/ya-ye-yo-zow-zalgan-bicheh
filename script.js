"use strict";

// Мөр бүрийн эхний сонголт нь зөв хариулт.
const questions = [
  ["Мэд + е", "мэдье", "мэдъе", "мэдээ", "мэдие"],
  ["Үз + е", "үзье", "үзъе", "үзээ", "үзие"],
  ["Хий + е", "хийе", "хийье", "хийъе", "хие"],
  ["Яв + я", "явъя", "явя", "явья", "явая"],
  ["Ав + я", "авъя", "авя", "авья", "авая"],
  ["Бод + ё", "бодъё", "бодё", "бодьё", "бодое"],
  ["Ол + ё", "олъё", "олё", "ольё", "олое"],
  ["Хар + я", "харъя", "харя", "харья", "харая"],
  ["Сур + я", "суръя", "суря", "сурья", "сурая"],
  ["Унш + я", "уншъя", "уншя", "уншья", "уншая"],
  ["Ир + е", "ирье", "ире", "иръе", "ирээ"],
  ["Өг + е", "өгье", "өгөе", "өгъе", "өгие"],
  ["Суу + я", "сууя", "суужя", "суулья", "сууъя"],
  ["Уу + я", "ууя", "уъя", "уья", "ууъя"],
  ["Дуул + я", "дуулъя", "дууля", "дуулья", "дуулай"],
  ["Тат + я", "татъя", "татя", "татья", "татая"],
  ["Бич + е", "бичье", "биче", "бичъе", "бичээ"],
  ["Хэл + е", "хэлье", "хэле", "хэлъе", "хэлээ"],
  ["Хүлээ + е", "хүлээе", "хүлээье", "хүлээъе", "хүлэе"],
  ["Бай + я", "байя", "байъя", "байья", "бая"],
  ["Ор + ё", "оръё", "орё", "орьё", "орое"],
  ["Бос + ё", "босъё", "босё", "босьё", "босое"],
  ["Хүр + е", "хүрье", "хүре", "хүръе", "хүрээ"],
  ["Тэмүүл + е", "тэмүүлье", "тэмүүле", "тэмүүлъе", "тэмүүлээ"],
  ["Барь + я", "барья", "баръя", "бария", "барьъя"]
];

const questionText = document.getElementById("questionText");
const statusText = document.getElementById("statusText");
const ropeGroup = document.getElementById("ropeGroup");
const answerPanels = [
  document.getElementById("leftAnswers"),
  document.getElementById("rightAnswers")
];
const restartBtn = document.getElementById("restartBtn");
const victoryOverlay = document.getElementById("victoryOverlay");
const victoryTitle = document.getElementById("victoryTitle");
const victorySubtitle = victoryOverlay.querySelector(".victory-subtitle");
const victoryCloseBtn = document.getElementById("victoryCloseBtn");
const canvas = document.getElementById("fireworksCanvas");
const context = canvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const winningPulls = 5;
const answerDelay = 1600;

let rounds = [];
let questionIndex = 0;
let ropePosition = 0;
let nextTimer = null;
let gameOver = false;
let animationFrame = null;

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function moveRope() {
  const trackWidth = ropeGroup.parentElement.clientWidth;
  const maxTravel = Math.min(120, trackWidth * 0.18);
  const offset = ropePosition * maxTravel / winningPulls;
  ropeGroup.style.transition = reducedMotion.matches
    ? "none"
    : "translate 450ms ease-out";
  ropeGroup.style.translate = `${offset}px 0px`;
}

function showQuestion() {
  if (questionIndex >= rounds.length) {
    finishGame();
    return;
  }

  const [prompt, ...answers] = rounds[questionIndex];
  const options = shuffle(answers);

  questionText.textContent = `«${prompt}» гэдгийг зөв залган бичсэн нь аль вэ?`;
  statusText.textContent = "";

  answerPanels.forEach((panel, team) => {
    panel.replaceChildren();

    options.forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-btn";
      button.textContent = option;
      button.addEventListener("click", () => chooseAnswer(team, button));
      panel.appendChild(button);
    });
  });
}

function chooseAnswer(team, selected) {
  if (gameOver || nextTimer !== null) return;

  const correctAnswer = rounds[questionIndex][1];
  const correct = selected.textContent === correctAnswer;

  answerPanels.forEach(panel => {
    panel.querySelectorAll("button").forEach(button => {
      button.disabled = true;
    });
  });

  answerPanels[team].querySelectorAll("button").forEach(button => {
    if (button.textContent === correctAnswer) {
      button.classList.add("correct");
    }
  });

  if (correct) {
    ropePosition += team === 0 ? -1 : 1;
    moveRope();
    statusText.textContent = "Зөв хариуллаа!";
  } else {
    selected.classList.add("wrong");
    statusText.textContent = `Зөв хариулт: ${correctAnswer}`;
  }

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

function finishGame() {
  gameOver = true;

  const tied = ropePosition === 0;
  let result = "ХОЁР БАГ ТЭНЦЛЭЭ!";
  if (!tied) result = ropePosition < 0 ? "БАГ 1 ЯЛЛАА!" : "БАГ 2 ЯЛЛАА!";

  questionText.textContent = result;
  statusText.textContent = "";
  answerPanels.forEach(panel => panel.replaceChildren());

  victoryTitle.textContent = result;
  victorySubtitle.textContent = tied ? "САЙН ТОГЛОЛОО! 🎉" : "БАЯР ХҮРГЭЕ! 🎉";
  victoryOverlay.style.removeProperty("display");
  victoryOverlay.hidden = false;
  victoryCloseBtn.focus();

  startFireworks();
}

function startFireworks() {
  if (!context || reducedMotion.matches) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#ffca28", "#ff477e", "#38bdf8", "#22c55e", "#a855f7"];
  let particles = [];
  let startTime;
  let lastBurst = -500;

  function draw(now) {
    if (startTime === undefined) startTime = now;
    const elapsed = now - startTime;

    if (elapsed < 3500 && elapsed - lastBurst >= 500) {
      const x = canvas.width * (0.12 + Math.random() * 0.76);
      const y = canvas.height * (0.12 + Math.random() * 0.48);

      for (let index = 0; index < 45; index++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 4.2;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 48 + Math.random() * 22,
          color: colors[index % colors.length]
        });
      }

      lastBurst = elapsed;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(particle => particle.life > 0);

    for (const particle of particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.04;
      particle.life--;
      context.globalAlpha = Math.min(1, particle.life / 30);
      context.fillStyle = particle.color;
      context.fillRect(particle.x, particle.y, 3, 3);
    }

    context.globalAlpha = 1;

    if (elapsed < 3500 || particles.length > 0) {
      animationFrame = requestAnimationFrame(draw);
    } else {
      context.clearRect(0, 0, canvas.width, canvas.height);
      animationFrame = null;
    }
  }

  animationFrame = requestAnimationFrame(draw);
}

function closeVictory() {
  victoryOverlay.hidden = true;
  victoryOverlay.style.display = "none";

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  if (context) context.clearRect(0, 0, canvas.width, canvas.height);
}

function restartGame() {
  clearTimeout(nextTimer);
  nextTimer = null;
  closeVictory();

  rounds = shuffle(questions);
  questionIndex = 0;
  ropePosition = 0;
  gameOver = false;

  moveRope();
  showQuestion();
}

restartBtn.addEventListener("click", restartGame);
victoryCloseBtn.addEventListener("click", () => {
  closeVictory();
  restartBtn.focus();
});
window.addEventListener("resize", moveRope);

restartGame();
