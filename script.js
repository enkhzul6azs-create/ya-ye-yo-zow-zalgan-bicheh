        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    return true;
  });

  ctx.globalAlpha = 1;

  if (elapsed < FIREWORK_DURATION || particles.length > 0) {
    animationId = requestAnimationFrame(animateFireworks);
  } else {
    animationId = null;
  }
}


/* САЛЮТ ЭХЛҮҮЛЭХ */

function startFireworks() {
  stopFireworks();
  resizeFireworks();

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  particles = [];

  createConfetti();

  createFirework(
    fireworksWidth * 0.2,
    fireworksHeight * 0.3
  );

  createFirework(
    fireworksWidth * 0.8,
    fireworksHeight * 0.3
  );

  fireworksStart = performance.now();
  lastBurst = fireworksStart;

  animationId =
    requestAnimationFrame(animateFireworks);
}


/* САЛЮТ ЗОГСООХ */

function stopFireworks() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  particles = [];

  ctx.clearRect(
    0,
    0,
    fireworksWidth,
    fireworksHeight
  );
}


/* ТОГЛООМ ДАХИН ЭХЛҮҮЛЭХ */

function restartGame() {
  if (nextTimer !== null) {
    clearTimeout(nextTimer);
    nextTimer = null;
  }

  closeVictory();

  gameQuestions = shuffle(questions);
  questionIndex = 0;
  ropeOffset = 0;

  leftScore = 0;
  rightScore = 0;

  gameOver = false;

  moveRope();
  showQuestion();
}


/* ҮЙЛДЛҮҮД */

restartBtn.addEventListener("click", restartGame);

victoryCloseBtn.addEventListener(
  "click",
  closeVictory
);

window.addEventListener("resize", () => {
  moveRope();

  if (!victoryOverlay.hidden) {
    resizeFireworks();
  }
});

const tugImage =
  document.querySelector(".tug-image");

if (tugImage) {
  tugImage.addEventListener("load", moveRope);
}

/* ТОГЛООМ ЭХЛҮҮЛЭХ */

restartGame();
