import { saveGameResult } from "./firebase-config.js";

const TARGET_SCORE = 5;
const MAX_HEARTS = 5;

const board = document.querySelector("#board");
const timeLeftEl = document.querySelector("#timeLeft");
const scoreEl = document.querySelector("#score");
const heartsEl = document.querySelector("#hearts");
const startButton = document.querySelector("#startButton");
const resetButton = document.querySelector("#resetButton");
const durationSelect = document.querySelector("#durationSelect");
const resultDialog = document.querySelector("#resultDialog");
const resultTitle = document.querySelector("#resultTitle");
const resultMessage = document.querySelector("#resultMessage");
const dialogAction = document.querySelector("#dialogAction");

let score = 0;
let hearts = MAX_HEARTS;
let timeLeft = Number(durationSelect.value);
let activeHole = -1;
let running = false;
let moleTimer = null;
let countdownTimer = null;
let missTimer = null;

const holes = Array.from({ length: 9 }, (_, index) => {
  const hole = document.createElement("div");
  const mole = document.createElement("button");
  hole.className = "hole";
  mole.className = "mole";
  mole.type = "button";
  mole.setAttribute("aria-label", `${index + 1}번 구멍의 두더지`);
  mole.addEventListener("click", () => catchMole(index));
  hole.append(mole);
  board.append(hole);
  return { hole, mole };
});

function render() {
  timeLeftEl.textContent = String(timeLeft);
  scoreEl.textContent = String(score);
  heartsEl.innerHTML = "";

  for (let i = 0; i < MAX_HEARTS; i += 1) {
    const heart = document.createElement("span");
    heart.className = i < hearts ? "heart" : "heart broken";
    heartsEl.append(heart);
  }

  heartsEl.setAttribute("aria-label", `남은 하트 ${hearts}개`);
}

function showDialog(title, message, actionText = "시작") {
  resultTitle.textContent = title;
  resultMessage.textContent = message;
  dialogAction.textContent = actionText;

  if (!resultDialog.open) {
    resultDialog.showModal();
  }
}

function hideDialog() {
  if (resultDialog.open) {
    resultDialog.close();
  }
}

function clearTimers() {
  clearTimeout(moleTimer);
  clearTimeout(missTimer);
  clearInterval(countdownTimer);
}

function hideMole() {
  if (activeHole >= 0) {
    holes[activeHole].mole.classList.remove("visible", "hit");
  }
  activeHole = -1;
}

function pickNextHole() {
  if (!running) return;

  hideMole();
  const choices = holes.map((_, index) => index).filter((index) => index !== activeHole);
  activeHole = choices[Math.floor(Math.random() * choices.length)];
  holes[activeHole].mole.classList.add("visible");

  missTimer = setTimeout(() => {
    hearts -= 1;
    render();
    hideMole();

    if (hearts <= 0) {
      finishGame(false, "하트가 모두 깨졌어요.");
      return;
    }

    moleTimer = setTimeout(pickNextHole, 380);
  }, 1250);
}

function catchMole(index) {
  if (!running || index !== activeHole) return;

  clearTimeout(missTimer);
  activeHole = -1;
  score += 1;
  holes[index].mole.classList.remove("visible");
  holes[index].mole.classList.add("hit");
  render();

  if (score >= TARGET_SCORE) {
    finishGame(true, "제한 시간 안에 두더지 5마리를 모두 잡았어요.");
    return;
  }

  moleTimer = setTimeout(pickNextHole, 320);
}

async function finishGame(playerWon, reason) {
  running = false;
  clearTimers();
  hideMole();

  const result = {
    winner: playerWon ? "player" : "mole",
    score,
    hearts,
    duration: Number(durationSelect.value),
    finishedAt: new Date().toISOString(),
  };

  try {
    await saveGameResult(result);
  } catch (error) {
    console.warn("Firebase result save skipped:", error);
  }

  showDialog(playerWon ? "이용자 승리!" : "두더지 승리!", reason, "다시 시작");
}

function startGame() {
  clearTimers();
  hideDialog();
  score = 0;
  hearts = MAX_HEARTS;
  timeLeft = Number(durationSelect.value);
  running = true;
  render();
  pickNextHole();

  countdownTimer = setInterval(() => {
    timeLeft -= 1;
    render();

    if (timeLeft <= 0) {
      finishGame(score >= TARGET_SCORE, score >= TARGET_SCORE ? "목표를 달성했어요." : "시간이 끝났어요.");
    }
  }, 1000);
}

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", startGame);
dialogAction.addEventListener("click", (event) => {
  event.preventDefault();
  startGame();
});

durationSelect.addEventListener("change", () => {
  if (!running) {
    timeLeft = Number(durationSelect.value);
    render();
  }
});

render();
showDialog("두더지 잡기", "제한 시간 안에 두더지 5마리를 잡으면 이용자의 승리입니다.", "시작");
