// -------------------- Mirror: hold it together --------------------
// The glass keeps cracking. Seal each fracture by clicking it before it
// spreads. Seal 10 and the mirror holds (REFLECTION); let 5 finish
// spreading and it SHATTERS.
const GROW_TIME = 2200;    // ms for a crack to fully spread (matches the CSS)
const MIRROR_READY = 1000; // breather before it starts (covers the fade-in)

const CRACK_SVG =
  '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">' +
  '<path d="M50 50 L18 12"/><path d="M31 31 L23 24"/>' +
  '<path d="M50 50 L86 18"/><path d="M68 35 L75 28"/>' +
  '<path d="M50 50 L93 62"/><path d="M75 57 L83 56"/>' +
  '<path d="M50 50 L60 95"/><path d="M56 73 L63 79"/>' +
  '<path d="M50 50 L8 78"/><path d="M28 66 L21 71"/>' +
  '<path d="M50 50 L38 7"/>' +
  '</g></svg>';

let mirrorSpawn = null;
let mirrorReady = null;
const mirrorCracks = new Set();

function clearMirrorTimers() {
  clearTimeout(mirrorSpawn);
  clearTimeout(mirrorReady);
  mirrorCracks.forEach(c => c._timers && c._timers.forEach(clearTimeout));
  mirrorCracks.clear();
}

function showResult(el, text) {
  el.textContent = text;
  el.style.display = "block";
}

function initMirror() {
  const mirror = document.getElementById("mirror");
  const playArea = document.getElementById("playArea");
  const result = document.getElementById("mirrorResult");
  const sealedEl = document.getElementById("sealed");
  const shatterEl = document.getElementById("shatter");
  const thud = document.getElementById("thudSound");
  const ding = document.getElementById("dingSound");
  const codeUnlocked = document.getElementById("codeUnlocked");

  clearMirrorTimers();
  playArea.innerHTML = "";
  mirror.classList.remove("shake");
  result.style.display = "none";

  // already decided — don't let them replay it
  if (getFlag("mirrorShattered")) {
    sealedEl.textContent = "";
    shatterEl.textContent = "";
    showResult(result, "The mirror is shattered.");
    return;
  }
  if (getFlag("mirrorCleared")) {
    sealedEl.textContent = "";
    shatterEl.textContent = "";
    showResult(result, "CODE: REFLECTION");
    return;
  }

  let sealed = 0;
  let shatter = 0;
  let gameOver = false;

  function updateHUD() {
    sealedEl.textContent = `SEALED: ${sealed} / 10`;
    shatterEl.textContent = `SHATTER: ${shatter} / 5`;
  }
  updateHUD();

  function makeCrack(locked) {
    const c = document.createElement("div");
    c.className = locked ? "crack locked" : "crack";
    c.innerHTML = CRACK_SVG;
    c._rot = Math.floor(Math.random() * 360);
    c.style.left = (14 + Math.random() * 72) + "%";
    c.style.top = (10 + Math.random() * 80) + "%";
    c.style.transform = `translate(-50%, -50%) rotate(${c._rot}deg) scale(${locked ? 1.2 : 0.3})`;
    playArea.appendChild(c);
    return c;
  }

  function spawnCrack() {
    if (gameOver) return;

    const c = makeCrack(false);
    void c.offsetWidth; // reflow so it grows from small
    c.style.transform = `translate(-50%, -50%) rotate(${c._rot}deg) scale(1.25)`;
    c._timers = [
      setTimeout(() => c.classList.add("danger"), GROW_TIME * 0.55),
      setTimeout(() => matureCrack(c), GROW_TIME)
    ];
    c.onclick = (e) => {
      e.stopPropagation();
      sealCrack(c);
    };
    mirrorCracks.add(c);

    // they come faster the more you seal
    mirrorSpawn = setTimeout(spawnCrack, Math.max(600, 1300 - sealed * 70));
  }

  function sealCrack(c) {
    if (gameOver || !mirrorCracks.has(c)) return;
    c._timers.forEach(clearTimeout);
    mirrorCracks.delete(c);

    ding.currentTime = 0;
    ding.play();

    c.classList.remove("danger");
    c.style.transition = "transform 0.18s ease, opacity 0.18s";
    c.style.transform = `translate(-50%, -50%) rotate(${c._rot}deg) scale(0)`;
    c.style.opacity = "0";
    setTimeout(() => c.remove(), 220);

    sealed++;
    updateHUD();
    if (sealed >= 10) win();
  }

  function matureCrack(c) {
    if (gameOver || !mirrorCracks.has(c)) return;
    c._timers.forEach(clearTimeout);
    mirrorCracks.delete(c);

    thud.currentTime = 0;
    thud.play();

    c.classList.remove("danger");
    c.classList.add("locked");
    c.onclick = null;
    c.style.pointerEvents = "none";
    shake();

    shatter++;
    updateHUD();
    if (shatter >= 5) lose();
  }

  function shake() {
    mirror.classList.remove("shake");
    void mirror.offsetWidth;
    mirror.classList.add("shake");
  }

  function win() {
    gameOver = true;
    clearMirrorTimers();
    playArea.querySelectorAll(".crack").forEach(c => {
      c.style.transition = "opacity 0.6s";
      c.style.opacity = "0";
    });
    setMirrorCleared(true);
    localStorage.setItem("mirrorCode", "REFLECTION");
    showResult(result, "CODE: REFLECTION");
    setTimeout(() => {
      codeUnlocked.currentTime = 0;
      codeUnlocked.play();
    }, 100);
  }

  function lose() {
    gameOver = true;
    clearMirrorTimers();
    for (let i = 0; i < 8; i++) makeCrack(true);
    shake();
    setMirrorShattered(true);
    localStorage.setItem("mirrorCode", "SHATTERED");
    showResult(result, "CODE: SHATTERED");
    setTimeout(() => {
      codeUnlocked.currentTime = 0;
      codeUnlocked.play();
    }, 100);
  }

  // a breath before the glass starts giving way
  showResult(result, "Hold it together...");
  mirrorReady = setTimeout(() => {
    result.style.display = "none";
    spawnCrack();
  }, MIRROR_READY);
}

rooms.game.init = initMirror;
rooms.game.leave = clearMirrorTimers;


// -------------------- Boss --------------------
const bossDialogue = {
  intro: {
    lines: [
      "You enter the basement and hear a person's breathing.",
      "It could be anyone.",
      "Another captive.",
      "Or the homeowner.",
      "What do you do?"
    ],
    choices: [
      { text: "Approach", next: "approach" },
      { text: "Back away", next: "leave" }
    ]
  },
  approach: { lines: ["You approach the homeowner.", "You: Hey."], next: "scare" },
  scare: { lines: ["Homeowner: AH!"], next: "convo" },
  convo: {
    lines: [
      "Homeowner: What the hell?",
      "Homeowner: Why are you here?",
      "Homeowner: Who are you?",
      "You: I'm the guy from next door.",
      "You: I've seen what you do."
    ],
    next: "laugh"
  },
  laugh: {
    lines: [
      "Homeowner: Heh.",
      "Homeowner: You don't know much about me it seems.",
      "Homeowner: I'm not a just a kidnapper for fun.",
      "Homeowner: I just love the taste of human flesh.",
      "Homeowner: So please go ahead.",
      "Homeowner: Let them come."
    ],
    next: "prepareBattle"
  },
  leave: {
    lines: [
      "You: Maybe this is too dangerous...",
      "You back up slowly out from the basement."
    ],
    onEnd: () => setTimeout(() => goTo("therapy"), 1000)
  },
  caught: {
    lines: [
      "You freeze.",
      "Your heart starts pounding.",
      "The breathing suddenly stops.",
      "A hand grabs you from the darkness."
    ],
    next: "grabbed"
  },
  grabbed: {
    lines: [
      "Your vision slowly fades.",
      "You hit the floor as you pass out."
    ],
    next: "floor"
  },
  floor: {
    lines: [
      "You start thinking about your family.",
      "They're gonna be worried sick when you don't come home.",
      "Your last thoughts go to Sarah.",
      "At least she's safe now.",
      "Your death was not in vain."
    ],
    onEnd: () => setTimeout(() => goTo("basementFail"), 1500)
  },
  prepareBattle: {
    lines: [
      "You tighten your grip.",
      "You shake nervously.",
      "You can't seem to calm your nerves.",
      "But even so.",
      "You can't let this monster roam free."
    ]
  }
};

let bossMain = null;
let bossAttack = null;
let bossWindow = null;

function clearBossTimers() {
  clearInterval(bossMain);
  clearTimeout(bossAttack);
  clearTimeout(bossWindow);
  bossMain = null;
}

function initBoss() {
  const box = document.getElementById("bossDialogueBox");
  const textEl = document.getElementById("bossDialogueText");
  const choicesEl = document.getElementById("bossChoices");
  const choiceA = document.getElementById("bossChoiceA");
  const choiceB = document.getElementById("bossChoiceB");

  const startBattleDiv = document.getElementById("startBattle");
  const startBattleBtn = document.getElementById("startBattleBtn");
  const bossFight = document.getElementById("bossFight");
  const bossFigure = document.getElementById("bossFigure");
  const bossHpFill = document.getElementById("bossHpFill");
  const playerHearts = document.getElementById("playerHearts");
  const bossPrompt = document.getElementById("bossPrompt");
  const bossDamage = document.getElementById("bossDamage");
  const bossFlash = document.getElementById("bossFlash");
  const attackCircle = document.getElementById("attackCircle");
  const timerEl = document.getElementById("timer");
  const ding = document.getElementById("dingSound");
  const thud = document.getElementById("thudSound");

  clearBossTimers();
  box.style.display = "block";
  box.classList.remove("panic-shake-slow", "panic-shake-mid", "panic-shake-fast");
  startBattleDiv.style.display = "none";
  bossFight.classList.remove("fighting");
  bossFigure.className = "";
  bossPrompt.className = "";
  bossPrompt.textContent = "Wait...";
  attackCircle.style.display = "none";
  choicesEl.style.display = "none";
  timerEl.style.display = "none";

  const panic = ["panic-shake-slow", "panic-shake-mid", "panic-shake-fast"];

  function startTimer() {
    if (bossMain) return;
    const start = Date.now();
    timerEl.style.display = "block";
    timerEl.textContent = "00:30";

    bossMain = setInterval(() => {
      const ms = Date.now() - start;
      const sec = ms / 1000;
      const remaining = Math.max(0, 30000 - ms);
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      timerEl.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

      box.classList.remove(...panic);
      if (sec >= 3 && sec < 10) box.classList.add("panic-shake-slow");
      else if (sec >= 10 && sec < 20) box.classList.add("panic-shake-mid");
      else if (sec >= 20 && sec < 30) box.classList.add("panic-shake-fast");
      else if (sec >= 30) {
        stopTimer();
        choicesEl.style.display = "none";
        dlg.goto("caught");
      }
    }, 100);
  }

  function stopTimer() {
    clearInterval(bossMain);
    bossMain = null;
    timerEl.style.display = "none";
    box.classList.remove(...panic);
  }

  const dlg = createDialogue({
    box, textEl, choicesEl, buttonA: choiceA, buttonB: choiceB,
    data: bossDialogue,
    start: "intro",
    pickLineIndex: 1,
    onShowChoices: startTimer,
    onPick: stopTimer,
    onTransition: (name) => {
      if (name === "prepareBattle") {
        box.style.display = "none";
        startBattleDiv.style.display = "block";
        return true;
      }
      return false;
    }
  });

  box.onclick = () => dlg.advance();

  // --- fight ---
  const MAX_HP = 10;
  let bossHP = MAX_HP;
  let playerHP = 1;
  let canClick = false;

  const reward = localStorage.getItem("krokoReward");
  if (reward === "shield") playerHP += 2;
  if (reward === "damagedShield") playerHP += 1;

  function updateHUD() {
    bossHpFill.style.width = Math.max(0, bossHP) / MAX_HP * 100 + "%";
    bossHpFill.classList.toggle("low", bossHP <= 3 && bossHP > 0);
    playerHearts.textContent = "❤️".repeat(Math.max(0, playerHP));
  }

  // replay a one-shot animation by re-adding its class
  function pulse(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  // set the centre status text + its colour class (cleanly, no stacking)
  function setPrompt(text, cls) {
    bossPrompt.textContent = text;
    bossPrompt.className = "";
    void bossPrompt.offsetWidth;
    bossPrompt.className = cls;
  }

  function nextAttack() {
    canClick = false;
    setPrompt("Get ready...", "");
    attackCircle.style.display = "none";

    bossAttack = setTimeout(() => {
      setPrompt("ATTACK!", "attack");
      pulse(bossFigure, "lunge");
      attackCircle.style.top = Math.round(Math.random() * 60 + 18) + "%";
      attackCircle.style.left = Math.round(Math.random() * 70 + 15) + "%";
      attackCircle.style.display = "block";
      canClick = true;

      bossWindow = setTimeout(() => {
        if (canClick) miss();
      }, 2500);
    }, Math.random() * 1800 + 700);
  }

  function miss() {
    canClick = false;
    attackCircle.style.display = "none";
    setPrompt("MISSED!", "miss");
    pulse(bossFlash, "flash");
    pulse(playerHearts, "shake");
    thud.currentTime = 0;
    thud.play();
    playerHP -= 1;
    updateHUD();

    if (playerHP < 1) setTimeout(lose, 600);
    else nextAttack();
  }

  function win() {
    canClick = false;
    clearBossTimers();
    attackCircle.style.display = "none";
    bossHpFill.style.width = "0%";
    bossHpFill.classList.remove("low");
    bossFigure.classList.add("dead");
    setPrompt("THE HOMEOWNER FALLS", "win");
    setTimeout(() => goTo("basementCells"), 2800);
  }

  function lose() {
    canClick = false;
    clearBossTimers();
    attackCircle.style.display = "none";
    setPrompt("YOU WERE TAKEN", "miss");
    pulse(bossFlash, "flash");
    setTimeout(() => goTo("basementFail"), 2800);
  }

  startBattleBtn.onclick = () => {
    startBattleDiv.style.display = "none";
    bossFight.classList.add("fighting");
    bossHP = MAX_HP;
    bossFigure.className = "";
    updateHUD();
    nextAttack();
  };

  attackCircle.onclick = () => {
    if (!canClick) return;
    canClick = false;
    clearTimeout(bossWindow);
    bossHP--;
    attackCircle.style.display = "none";
    setPrompt("HIT!", "hit");
    pulse(bossFigure, "hit");
    bossDamage.textContent = "-1";
    pulse(bossDamage, "show");
    ding.currentTime = 0;
    ding.play();
    updateHUD();

    if (bossHP <= 0) win();
    else nextAttack();
  };

  dlg.advance();
}

rooms.basement.init = initBoss;
rooms.basement.leave = clearBossTimers;
