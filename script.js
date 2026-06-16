// -------------------- Rooms --------------------
// bg + ambient track + whether the inventory shows. init/leave get attached
// by the other files for the rooms that actually do something.
const rooms = {
  index:        { bg: "index.jpg",      audio: "crickets",          inventory: false },
  hallway:      { bg: "hallway.png",    audio: "oldMovieProjector", inventory: true },
  room1:        { bg: "room1.png",      audio: "fridge",            inventory: true },
  room2:        { bg: null,             audio: "oldMovieProjector", inventory: false },
  bedroom:      { bg: "bedroom.png",    audio: "oldMovieProjector", inventory: true },
  safe:         { bg: "safe.png",       audio: "oldMovieProjector", inventory: true },
  darkhallway:  { bg: "scary door.jpg", audio: "oldMovieProjector", inventory: true },
  codes:        { bg: null,             audio: "fridge2",           inventory: true },
  game:         { bg: "mirror.png",     audio: "fridge",            inventory: false },
  backroom:     { bg: null,             audio: "ambienceBass",      inventory: true },
  therapy:      { bg: null,             audio: "fridge2",           inventory: true },
  badTherapy:   { bg: null,             audio: "fridge2",           inventory: false },
  basement:     { bg: null,             audio: "fridge2",           inventory: false },
  basementCells:{ bg: null,             audio: null,                inventory: false },
  basementFail: { bg: null,             audio: null,                inventory: false }
};

let current = null;


// -------------------- Audio --------------------
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const ambients = ["crickets", "oldMovieProjector", "fridge", "fridge2", "ambienceBass"];
const wired = new Set();

// muffled ambient through a filter, but only hook it up once per element
function setupAudio(id, type, freq) {
  const el = document.getElementById(id);
  if (!el) return;

  el.addEventListener("play", () => {
    if (wired.has(el)) return;
    wired.add(el);

    const source = audioCtx.createMediaElementSource(el);
    const filter = audioCtx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;

    source.connect(filter);
    filter.connect(audioCtx.destination);
  });
}

[
  ["fridge", "lowpass", 250],
  ["fridge2", "lowpass", 250],
  ["ambienceBass", "lowpass", 250],
  ["oldMovieProjector", "lowpass", 250],
  ["crickets", "lowpass", 450]
].forEach(args => setupAudio(...args));

const volumes = {
  crickets: 0.2, oldMovieProjector: 0.2, fridge: 0.2, fridge2: 0.2, ambienceBass: 0.2,
  thudSound: 0.3, dingSound: 0.3, codeUnlocked: 1
};
for (const id in volumes) {
  const el = document.getElementById(id);
  if (el) el.volume = volumes[id];
}

function playAmbient(id) {
  ambients.forEach(a => {
    const el = document.getElementById(a);
    if (!el) return;
    if (a === id) el.play().catch(() => {});
    else el.pause();
  });
}

// browsers block sound until the first click
document.addEventListener("click", () => {
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (current) playAmbient(rooms[current].audio);
}, { once: true });


// -------------------- Navigation + fade --------------------
const fade = document.getElementById("fade");

function showRoom(name) {
  const room = rooms[name];
  if (!room) return;

  const old = rooms[current];
  if (old && old.leave) old.leave();

  document.querySelectorAll(".room").forEach(section => {
    section.classList.toggle("active", section.dataset.room === name);
  });

  document.body.style.backgroundImage = room.bg ? `url('${room.bg}')` : "none";

  inventory.style.display = room.inventory ? "block" : "none";
  if (room.inventory) updateInventory();

  playAmbient(room.audio);

  current = name;
  if (room.init) room.init();
}

function goTo(name) {
  fade.classList.remove("hidden");
  setTimeout(() => {
    showRoom(name);
    requestAnimationFrame(() => fade.classList.add("hidden"));
  }, 800); // match CSS duration
}


// -------------------- Inventory --------------------
const inventory = document.getElementById("inventory");
const inventoryList = document.getElementById("inventoryList");

function addItem(name) {
  const li = document.createElement("li");
  li.textContent = name;
  inventoryList.appendChild(li);
}

function updateInventory() {
  if (!inventoryList) return;
  inventoryList.innerHTML = "";

  if (getFlag("hasCuffKeys")) addItem("🔑 Cuff Keys");
  if (getFlag("hasKey")) addItem("🗝️ Basement Key");

  const kroko = localStorage.getItem("krokoReward");
  if (kroko === "shield") addItem("🛡️ Shield");
  if (kroko === "damagedShield") addItem("🛡️ Damaged Shield");

  const mirrorCode = localStorage.getItem("mirrorCode");
  if (mirrorCode) addItem("🪞 Code: " + mirrorCode);
}


// -------------------- Memory --------------------
function getFlag(key) {
  return localStorage.getItem(key) === "true";
}

function setFlag(key, value) {
  localStorage.setItem(key, value ? "true" : "false");
}

function setCuffKeys(value) {
  setFlag("hasCuffKeys", value);
  updateInventory();
}

function setMirrorCleared(value) {
  setFlag("mirrorCleared", value);
}

function setMirrorShattered(value) {
  setFlag("mirrorShattered", value);
}

// quick testing shortcuts
document.addEventListener("keydown", (e) => {
  if (e.key === "j") setCuffKeys(true);
  if (e.key === "k") setCuffKeys(false);
});


// -------------------- Start --------------------
window.addEventListener("DOMContentLoaded", () => {
  const reset = document.getElementById("resetGame");
  if (reset) reset.addEventListener("click", () => {
    localStorage.clear();
    location.reload();
  });

  showRoom("index");
  requestAnimationFrame(() => fade.classList.add("hidden"));
});
