// -------------------- Bedroom (journal + safe) --------------------
function initBedroom() {
  const journal = document.getElementById("journal");
  const journalBox = document.getElementById("journalBox");
  const journalImg = document.getElementById("journalImg");
  const close = document.getElementById("journalClose");

  journalBox.style.display = "none";
  journalImg.style.display = "none";

  journal.onclick = () => {
    journalBox.style.display = "block";
    journalImg.style.display = "block";
  };

  close.onclick = () => {
    journalBox.style.display = "none";
    journalImg.style.display = "none";
  };
}

rooms.bedroom.init = initBedroom;


// -------------------- Safe --------------------
function initSafe() {
  const input = document.getElementById("safeInput");
  const message = document.getElementById("safeMessage");

  message.textContent = "";
  input.value = "";

  input.onchange = () => {
    const answer = input.value.toLowerCase().trim();
    if (answer === "shadows") {
      message.textContent = "The safe clicks open. You find a key inside and take it.";
      setCuffKeys(true);
      localStorage.setItem("cuffKeysFromSafe", "true");
    } else {
      message.textContent = "Nothing happens.";
    }
    input.value = "";
  };
}

rooms.safe.init = initSafe;


// -------------------- Kroko --------------------
const KROKO_ROUNDS = 10;
const KROKO_TIME = 2500;    // ms to answer each round — quick but fair
const KROKO_READY = 1000;   // breather before the first round
const KROKO_FEEDBACK = 500; // how long the result stays up

let krokoTimeout = null;
let krokoAdvance = null;

function clearKrokoTimers() {
  clearTimeout(krokoTimeout);
  clearTimeout(krokoAdvance);
}

function initKroko() {
  const tall1 = document.getElementById("tall1");
  const tall2 = document.getElementById("tall2");
  const symbolEl = document.getElementById("krokoSymbol");
  const text = document.getElementById("krokoText");
  const roundEl = document.getElementById("krokoRound");
  const timer = document.getElementById("krokoTimer");
  const bar = document.getElementById("krokoTimerBar");
  const compare = document.getElementById("krokoCompare");
  const buttonsWrap = document.getElementById("krokoButtons");
  const buttons = [...buttonsWrap.querySelectorAll(".krokoBtn")];
  const parts = [roundEl, timer, compare, buttonsWrap];

  clearKrokoTimers();
  parts.forEach(el => el.style.display = "");
  text.style.color = "";
  symbolEl.style.color = "";

  // Can only play once
  if (localStorage.getItem("krokoPlayed") === "true") {
    parts.forEach(el => el.style.display = "none");
    text.textContent = "Nothing more to get here.";
    return;
  }

  let round = 1;
  let mistakes = 0;
  let a = 0;
  let b = 0;

  function newPair() {
    a = Math.floor(Math.random() * 10) + 1;
    b = Math.floor(Math.random() * 10) + 1;
    tall1.textContent = a;
    tall2.textContent = b;
    symbolEl.textContent = "?";
    symbolEl.style.color = "";
  }

  function checkIfCorrect(symbol) {
    if (a > b) return symbol === ">";
    if (a < b) return symbol === "<";
    return symbol === "=";
  }

  function enableButtons(on) {
    buttons.forEach(btn => btn.disabled = !on);
  }

  function startBar() {
    bar.style.transition = "none";
    bar.style.width = "100%";
    void bar.offsetWidth; // reflow so the shrink animates from full
    bar.style.transition = `width ${KROKO_TIME}ms linear`;
    bar.style.width = "0%";
  }

  function freezeBar() {
    bar.style.transition = "none";
    bar.style.width = getComputedStyle(bar).width;
  }

  function beginRound() {
    text.textContent = "";
    enableButtons(true);
    startBar();
    krokoTimeout = setTimeout(() => answer(null), KROKO_TIME);
  }

  function nextRound() {
    round++;
    if (round > KROKO_ROUNDS) return endGame();
    roundEl.textContent = `Round ${round}/${KROKO_ROUNDS}`;
    newPair();
    beginRound();
  }

  function answer(symbol) {
    clearTimeout(krokoTimeout);
    freezeBar();
    enableButtons(false);

    const correct = symbol !== null && checkIfCorrect(symbol);
    symbolEl.textContent = symbol || "✗";
    symbolEl.style.color = correct ? "lime" : "red";
    text.textContent = correct ? "Correct!" : symbol ? "Wrong!" : "Too slow!";
    text.style.color = correct ? "lime" : "red";
    if (!correct) mistakes++;

    krokoAdvance = setTimeout(nextRound, KROKO_FEEDBACK);
  }

  function endGame() {
    clearKrokoTimers();
    parts.forEach(el => el.style.display = "none");

    let reward;
    if (mistakes === 0) {
      text.textContent = "Flawless! You found a shield.";
      reward = "shield";
    } else if (mistakes <= 3) {
      text.textContent = "You found a damaged shield.";
      reward = "damagedShield";
    } else {
      text.textContent = "You got nothing.";
      reward = "nothing";
    }

    text.style.color = "";
    localStorage.setItem("krokoReward", reward);
    localStorage.setItem("krokoPlayed", "true");
  }

  buttons.forEach(btn => btn.onclick = () => answer(btn.textContent.trim()));

  // show the first pair, give a short breather, then start the clock
  roundEl.textContent = `Round 1/${KROKO_ROUNDS}`;
  newPair();
  enableButtons(false);
  text.textContent = "Get ready...";
  krokoAdvance = setTimeout(beginRound, KROKO_READY);
}

rooms.room2.init = initKroko;
rooms.room2.leave = clearKrokoTimers;


// -------------------- Codes --------------------
function initCodes() {
  const input = document.getElementById("password");
  const message = document.getElementById("message");
  const thud = document.getElementById("thudSound");
  const codeUnlocked = document.getElementById("codeUnlocked");

  message.textContent = "";
  input.value = "";

  input.onkeyup = (e) => {
    if (!getFlag("mirrorCleared") && !getFlag("mirrorShattered")) {
      message.style.color = "gray";
      message.textContent = "You should reflect upon your actions.";
      thud.currentTime = 0;
      thud.play();
      input.value = "";
      return;
    }

    if (e.key !== "Enter") return;

    const val = input.value.trim().toUpperCase();
    if (val === "REFLECTION") {
      message.style.color = "lime";
      message.textContent = "Yuh";
      setTimeout(() => goTo("therapy"), 1500);
      codeUnlocked.currentTime = 0;
      codeUnlocked.play();
    } else if (val === "SHATTERED") {
      message.style.color = "orange";
      message.textContent = "A trapdoor opens beneath you and you fall.";
      setTimeout(() => goTo("badTherapy"), 5000);
      thud.currentTime = 0;
      thud.play();
    } else {
      message.style.color = "red";
      message.textContent = "Nuh";
      thud.currentTime = 0;
      thud.play();
    }
    input.value = "";
  };
}

rooms.codes.init = initCodes;


// -------------------- Therapy --------------------
function initTherapy() {
  const inspectBox = document.getElementById("inspectBox");
  const inspectText = document.getElementById("inspectText");
  const thud = document.getElementById("thudSound");

  inspectBox.style.display = "none";

  const lore = {
    painting: "A family portrait. They look happy... Too happy.",
    bookshelf: "Most of the books are about how to prepare meat for dining.",
    fridgeNote: "A child's drawing of a happy family.",
    floor: "The floorboards here are worn thin.",
    hiddenDoor_locked: "You found a hidden door… it's locked.",
    hiddenDoor_open: "The key turns. The door creaks open."
  };

  document.querySelectorAll("#therapyRoom .inspect").forEach(span => {
    span.onclick = () => {
      const id = span.dataset.id;
      if (id === "hiddenDoor") {
        if (getFlag("hasKey")) {
          inspectText.textContent = lore.hiddenDoor_open;
          setTimeout(() => goTo("basement"), 1500);
        } else {
          inspectText.textContent = lore.hiddenDoor_locked;
          thud.currentTime = 0;
          thud.play();
        }
      } else {
        inspectText.textContent = lore[id];
      }
      inspectBox.style.display = "block";
    };
  });

  inspectBox.onclick = () => inspectBox.style.display = "none";
}

rooms.therapy.init = initTherapy;
