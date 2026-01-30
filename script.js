// -------------------- AUDIO --------------------
const ost = document.getElementById("ost");
if (ost) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();

  function setupAudio(id, type, freq) {
    const el = document.getElementById(id);
    if (!el) return;

    el.volume = 0.2;

    el.addEventListener("play", () => {
      const source = ctx.createMediaElementSource(el);
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;

      source.connect(filter);
      filter.connect(ctx.destination);
    });
  }

  // setup audios — only if they exist
  setupAudio("fridge", "lowpass", 250);
  setupAudio("oldMovieProjector", "lowpass", 250);
  setupAudio("voices", "highpass", 250);
  setupAudio("bossFightMusic", "pass", 250);
  setupAudio("crickets", "lowpass", 450);

  // safely set volume
  const thudSound = document.getElementById("thudSound");
  if (thudSound) thudSound.volume = 0.3;

  const dingSound = document.getElementById("dingSound");
  if (dingSound) dingSound.volume = 0.3;

  const codeUnlocked = document.getElementById("codeUnlocked");
  if (codeUnlocked) codeUnlocked.volume = 1;

  const crickets = document.getElementById("crickets");
  if (crickets) crickets.volume = 0.2;

  const bossFightMusic = document.getElementById("bossFightMusic");
  if (bossFightMusic) bossFightMusic.volume = 0.2;
}










// -------------------- Fade when entering rooms + Back button --------------------
const fade = document.getElementById("fade");

window.addEventListener("load", () => {
  requestAnimationFrame(() => {
    fade.classList.add("hidden");
  });
});

function fadeToPage(url) {
  fade.classList.remove("hidden");
  setTimeout(() => {
    window.location.href = url;
  }, 800); // match CSS duration
}

const backBtn = document.querySelector(".back");

document.addEventListener("DOMContentLoaded", () => {
  if (backBtn && sarahLeft) {
    backBtn.style.display = "block";
  }
});


function hideBackButton() {
  if (backBtn) backBtn.style.display = "none";
}

function showBackButton() {
  if (backBtn && sarahLeft) {
    backBtn.style.display = "block";
  }
}
















// -------------------- Inventory System --------------------

const inventoryList = document.getElementById("inventoryList");

function updateInventory() {
  if (!inventoryList) return;

  inventoryList.innerHTML = ""; // clear first

  // Cuff Keys
  if (localStorage.getItem("hasCuffKeys") === "true") {
    addItem("🔑 Cuff Keys");
  }

  // Sarah Key
  if (localStorage.getItem("hasKey") === "true") {
    addItem("🗝️ Basement Key");
  }

  // Kroko Reward
  const kroko = localStorage.getItem("krokoReward");

  if (kroko === "shield") {
    addItem("🛡️ Shield");
  }

  if (kroko === "damagedShield") {
    addItem("🛡️ Damaged Shield");
  }

  // Mirror Code
  const mirrorCode = localStorage.getItem("mirrorCode");

  if (mirrorCode) {
    addItem("🪞 Code: " + mirrorCode);
  }

}

function addItem(name) {
  const li = document.createElement("li");
  li.textContent = name;
  inventoryList.appendChild(li);
}

document.addEventListener("DOMContentLoaded", () => {
  updateInventory();
});

















// -------------------- Bedroom --------------------
const bedroomScript = document.getElementById("bedroomScript");

if (bedroomScript) {
  const journal = document.getElementById("journal");
  const journalBox = document.getElementById("journalBox");

  journal.addEventListener("click", () => {
    journalBox.style.display = "block";
  });

  function closeJournal() {
    journalBox.style.display = "none";
    document.getElementById("journalImg").style.display = "none";
  }

  function showJournal() {
    document.getElementById("journalImg").style.display = "block";
  }

}


// safe script
const safeScript = document.getElementById("safeScript");

if (safeScript) {
  const safeInput = document.getElementById("safeInput");
  const safeMessage = document.getElementById("safeMessage");

  function safeLogic(el) {
    const answer = safeInput.value.toLowerCase().trim();

    if (answer === "shadows") {
      safeMessage.textContent = "The safe clicks open. You find a key inside and take it.";
      setCuffKeys(true);
      localStorage.setItem("cuffKeysFromSafe", "true");
    } else {
      safeMessage.textContent = "Nothing happens.";
    }

    safeInput.value = "";
    cuffKeys()
  }
}












// -------------------- Memory system --------------------

// Cuff keys + Safe
let hasCuffKeys = localStorage.getItem("hasCuffKeys") === "true";


document.addEventListener("keydown", (e) => {
  if (e.key === "j") {
    setCuffKeys(true);
    console.log("Cuff keys added!");
  }
  if (e.key === "k") {
    setCuffKeys(false);
    console.log("Cuff keys removed!");
  }
});


function cuffKeys() {
  if (hasCuffKeys) {
    console.log("Has cuff keys");
  } else {
    console.log("No cuff keys");
  }
}
cuffKeys()


function setCuffKeys(value) {
  localStorage.setItem("hasCuffKeys", value ? "true" : "false");
  hasCuffKeys = value;
  updateInventory();
}


if (localStorage.getItem("cuffKeysFromSafe") && (bedroomScript) === "true") {
  safeMessage.textContent = "The safe is empty.";
}




// met Sarah
let metSarah = localStorage.getItem("metSarah") === "true";




// Sarah leaving
let sarahLeft = localStorage.getItem("sarahLeft") === "true";

function sarah() {
  if (sarahLeft) {
    console.log("Sarah has left the room.");
  }
}
sarah()







// Sarah Key
let hasKey = localStorage.getItem("hasKey") === "true";

if (hasKey) {
  console.log("You got the key!");
}







// Mirror cleared
let mirrorCleared = localStorage.getItem("mirrorCleared") === "true";
let mirrorShattered = localStorage.getItem("mirrorShattered") === "true";

function setMirrorShattered(value) {
  localStorage.setItem("mirrorShattered", value ? "true" : "false");
  mirrorShattered = value;
}

function setMirrorCleared(value) {
  localStorage.setItem("mirrorCleared", value ? "true" : "false");
  mirrorCleared = value;
}








// Reset Memory
const resetBtn = document.getElementById("resetGame");

if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    localStorage.clear();
    location.reload();
  });
}








// Kroko Memory
let krokoPlayed = localStorage.getItem("krokoPlayed") === "true";
let hasRewardKroko = localStorage.getItem("") === "true";

function logKrokoReward() {
  const reward = localStorage.getItem("krokoReward");
  if (reward) {
    console.log(`You have: ${reward}`);
  } else {
    console.log("No reward yet.");
  }
}
logKrokoReward();




























// -------------------- Kroko Spill --------------------
const krokoSpill = document.getElementById("krokoSpill");


if (krokoSpill) {
  const tall1 = document.getElementById("tall1");
  const tall2 = document.getElementById("tall2");
  const input = document.getElementById("krokoInput");

  const krokoText = document.getElementById("krokoText");
  const krokoRound = document.getElementById("krokoRound");
  const krokoButton = document.getElementById("krokoButton");

  let round = 0;
  let maxRounds = 5;
  let a = 0;
  let b = 0;

  let mistakes = 0;


  // Prevent playing more than once
  if (localStorage.getItem("krokoPlayed") === "true") {
    krokoSpill.innerHTML = "<p>Nothing more to get here.</p>";
  } else {
    updateKroko();
  }



  function rng() {
    a = Math.floor(Math.random() * 10) +1; //The +1 makes it a 1-10 instead of 0-9.
    b = Math.floor(Math.random() * 10) +1; //this is because code uses indexes starting from 0 as the first position. And also the random numbers are 0.bunchanumbers then when we x10 it, we also round it down with math floor. so this makes the numbers 0.4 and below into 0. since its rounded down.

    tall1.textContent = a;
    tall2.textContent = b;
  }
  rng();



  function submitKroko(el) {
    const val = input.value;
    let correct = false;

    if (a > b && val === ">") correct = true;
    if (a < b && val === "<") correct = true;
    if (a === b && val === "=") correct = true;
    if (a === b && val === "") correct = false;

    if (correct) {
      krokoText.textContent = "Correct";
    } else {
      krokoText.textContent = "False";
      mistakes++;
    }

    updateKroko()
  }



  function endGame() {
    krokoText.textContent = "";
    krokoRound.textContent = "";
    input.style.display = "none";
    tall1.style.display = "none";
    tall2.style.display = "none";
    tall2.style.display = "none";
    krokoButton.style.display = "none";

    let reward = "nothing";

    if (mistakes === 0) {
      krokoText.textContent = "You found a shield";
      reward = "shield";
    } else if (mistakes > maxRounds) {
      krokoText.textContent = "You found a damaged shield";
      reward = "damagedShield";
    } else {
      krokoText.textContent = "You got nothing";
      reward = "nothing";

    }

    // save to memory
    localStorage.setItem("krokoReward", reward); // either damaged shield, normal or none
    localStorage.setItem("krokoPlayed", "true"); // cant replay
    console.log(`Reward: ${reward}`);
  }



  function updateKroko() {
    console.log("Submitted");
    round++;
    rng();
    input.value = "";
    krokoRound.textContent = `Round ${round}/${maxRounds}`;

    if (round > maxRounds) {
      endGame();
      return;
    }


  }
}

























// -------------------- GAME --------------------
const hud = document.getElementById("hud")
const mirror = document.getElementById("mirror");

if (hud && mirror) {
  // this checks to see if the mirror is shattered
  if (mirrorShattered) {
    mirror.textContent = "The mirror is shattered.";
    circle.style.display = "none";
    gameOver = true;
  }



  const button = document.getElementById("hit");
  const status = document.getElementById("status");

  const circle = document.getElementById("circle");
  let scale = 0;
  let canClick = false;
  let timer;

  let shrinkInterval;
  let hitTimeout;
  let hits = 0;
  let cracks = -1;

  let gameOver = false;

  const hitsEl = document.getElementById("hits");
  const cracksEl = document.getElementById("cracks");

  function updateHUD() {
    hitsEl.textContent = `HITS: ${hits} / 10`;
    cracksEl.textContent = `CRACKS: ${cracks} / 5`;
  }



  function startRound() {
    canClick = false;
    scale = 3;
    circle.style.transform = `translate(-50%, -50%) scale(${scale})`;

    if (shrinkInterval) clearInterval(shrinkInterval);
    if (timer) clearTimeout(timer);

    shrinkInterval = setInterval(() => {
      scale -= 0.1;
      circle.style.transform = `translate(-50%, -50%) scale(${scale})`;


      // when it reaches the target size
      if (scale <= 1) {
        clearInterval(shrinkInterval);
        canClick = true;

        // hit window
        timer = setTimeout(() => {
          fail();
        }, 300);
      }
    }, 16);
    updateHUD();

  }


  circle.onclick = () => {
    if (gameOver) return;

    if (!canClick) {
      if (!gameOver) {
        console.log("Clicked too early");
        cracks += 1;
        updateHUD();
        mirror.classList.add("crack" + cracks);

        // play thud sound
        thudSound.currentTime = 0;
        thudSound.play();

        if (cracks >= 5) lose();
        else despawnCircle();
      }
      return;
    };

    console.log("Clicked in time!");
    hits += 1;
    updateHUD();

    // play ding sound
    dingSound.currentTime = 0;
    dingSound.play();

    if (hits >= 10) {
      win();
      return;
    }

    canClick = false;

    if (shrinkInterval) clearInterval(shrinkInterval);
    if (timer) clearTimeout(timer);


    despawnCircle();
  };


  function despawnCircle() {
    circle.style.opacity = 0;
    if (shrinkInterval) {
      clearInterval(shrinkInterval);
      shrinkInterval = null;
    }

    if (timer) {
      clearTimeout(timer);
      timer = null;
    }

    setTimeout(() => {
      if (!gameOver) {
        circle.style.opacity = 1;
        startRound();
      };
    }, 300);
  }


  function success() {
    if (!canClick) return;
    console.log("HIT");
    hits += 1;
    updateHUD();

    // play ding sound
    dingSound.currentTime = 0;
    dingSound.play();

    if (hits >= 10) {
      win();
    } else {
      startRound();
    }
  }


  function fail() {
    if (gameOver) return;
    if (!canClick) return;

    canClick = false;
    cracks += 1;
    console.log("MISS");
    updateHUD();

    // play thud sound
    thudSound.currentTime = 0;
    thudSound.play();

    mirror.classList.add("crack" + cracks);

    if (cracks >= 5) {
      lose();
    } else {
      startRound();
    }
  }


  function win() {
    mirror.textContent = "CODE: REFLECTION";
    circle.disabled = true;
    gameOver = true;

    setMirrorCleared(true);

    localStorage.setItem("mirrorCode", "REFLECTION");


    setTimeout(() => {
      // play code unlocked sound
      codeUnlocked.currentTime = 0;
      codeUnlocked.play();
    }, 100); // slight delay
  }


  function lose() {
    mirror.textContent = "CODE: SHATTERED";
    circle.disabled = true;
    gameOver = true;

    setMirrorShattered(true);

    localStorage.setItem("mirrorCode", "SHATTERED");


    setTimeout(() => {
      // play code unlocked sound
      codeUnlocked.currentTime = 0;
      codeUnlocked.play();
    }, 100); // slight delay
  }
}

















// -------------------- CODES --------------------
const codes = document.getElementById("codes")
if (codes) {
  const goodCode = "REFLECTION";
  const badCode = "SHATTERED";

  function checkCode(input, e) {
    const message = document.getElementById("message");

    if (!mirrorCleared && !mirrorShattered) {
      message.style.color = "gray";
      message.textContent = "You should reflect upon your actions.";
      thudSound.currentTime = 0;
      thudSound.play();
      input.value = "";
      return;
    }


    if (e.key === "Enter") {
      const val = input.value.trim().toUpperCase(); // no caps required

      if (val === goodCode) {
        message.style.color = "lime";
        message.textContent = "Yuh";
        // wait 1.5 seconds before redirect
        setTimeout(() => {
          fadeToPage("therapy.html");

        }, 1500); // 1.5 seconds
        // play code unlocked sound
        codeUnlocked.currentTime = 0;
        codeUnlocked.play();
      } else if (val === badCode) {
        message.style.color = "orange";
        message.textContent = "A trapdoor opens beneath you and you fall.";
        setTimeout(() => {
          fadeToPage("badTherapy.html");

        }, 5000); // 5 seconds
        // play thud sound
        thudSound.currentTime = 0;
        thudSound.play();
      } else {
        message.style.color = "red";
        message.textContent = "Nuh";
        // play thud sound
        thudSound.currentTime = 0;
        thudSound.play();
      }

      input.value = ""; // clear input
    }
  }
}



























// -------------------- Sarah Dialogue System --------------------

const dialogueBox = document.getElementById("dialogueBox");
if (dialogueBox) {
  const text = document.getElementById("dialogueText");
  const choices = document.getElementById("choices");
  const choiceA = document.getElementById("choiceA");
  const choiceB = document.getElementById("choiceB");

  let currentState = metSarah ? "introRepeat" : "intro";
  let lineIndex = -1;
  let hasKey = false;
  let escapeEnding = false;

  hideBackButton();



  // On page load
  document.addEventListener("DOMContentLoaded", () => {
    if (sarahLeft) {
      document.getElementById("sarahRoom").style.display = "block";
      dialogueBox.style.display = "none";
      currentState = "emptyRoom";
      console.log("Sarah is gone, no dialogue this time.");
    } else {
      document.getElementById("sarahChained").style.display = "block";
      dialogueBox.style.display = "block";
    }
  });



  function showLine() {
    if (sarahLeft && (
      currentState === "intro" ||
      currentState === "helpPath" ||
      currentState === "interrogateHelp" ||
      currentState === "freed" ||
      currentState === "freedStay" ||
      currentState === "freedLeave"
    )) {
      dialogueBox.style.display = "none";
      console.log("Skipping dialogue, Sarah already left.");
      return;
    }

    const state = dialogue[currentState];
    text.textContent = state.lines[lineIndex] || "";

    // Save key if state gives one and hasn't been saved yet
    if (state.givesKey && !hasKey) {
      localStorage.setItem("hasKey", "true");
      hasKey = true;
      console.log("Key received and saved to memory!");
    }

    if (currentState === "emptyRoom") {
      document.getElementById("sarahRoom").style.display = "block";
      document.getElementById("sarahLook").style.display = "none";
      dialogueBox.style.display = "none";
    }
    if (currentState === "escapeEnding") {
      document.getElementById("sarahRoom").style.display = "block";
      document.getElementById("sarahLook").style.display = "none";
    }
    if (currentState === "escapeEnding2") {
      document.getElementById("sarahRoom").style.display = "none";
    }
    if (currentState === "escapeEnding3") {
      ;
      document.getElementById("index").style.display = "block";
    }
    if (currentState === "freedStay") {
      document.getElementById("sarahLook").style.display = "block";
      document.getElementById("sarahLookDown").style.display = "none";
      document.getElementById("sarahChained").style.display = "none";
    }
    if (currentState === "freed") {
      document.getElementById("sarahLookDown").style.display = "block";
      document.getElementById("sarahChained").style.display = "none";
    }
    if (currentState === "helpPath") {
      document.getElementById("sarahChained").style.display = "block";
    }
    if (currentState === "leavePath") {
      document.getElementById("sarahChained").style.display = "none";
    }
  }



  if (sarahLeft) {
    // Sarah already left = show empty room
    document.getElementById("sarahChained").style.display = "none";
    document.getElementById("sarahRoom").style.display = "block";
  } else {
    // Normal start = show Sarah chained
    document.getElementById("sarahChained").style.display = "block";
    document.getElementById("sarahRoom").style.display = "none";
  }
  // Sarah is no longer in the room and its now empty
  if (currentState === "emptyRoom") {
    document.getElementById("sarahChained").style.display = "none";
    document.getElementById("sarahRoom").style.display = "block";
    dialogueBox.style.display = "none";
    document.getElementById("room1").style.display = "block"
  }
  // Mark Sarah as met after first intro
  if (currentState === "intro" && !metSarah) {
    localStorage.setItem("metSarah", "true");
    metSarah = true;
    console.log("met sarah is now set to true")
  }



  function showChoices() {
    const state = dialogue[currentState];
    if (!state.choices) return;



    // Fresh array so I can dynamically add free her as an option when we have the key
    let choicesArray = [...state.choices];

    if (
      (currentState === "helpPath" || currentState === "helpPath2" || currentState === "interrogateHelp") &&
      hasCuffKeys
    ) {
      choicesArray.unshift({ text: "Free her", next: "freed" });
    }





    // hide both buttons first
    choiceA.style.display = "none";
    choiceB.style.display = "none";

    // assign buttons based on what we have
    if (choicesArray[0]) {
      choiceA.textContent = choicesArray[0].text;
      choiceA.style.display = "inline-block";
      choiceA.onclick = (e) => {
        e.stopPropagation();
        currentState = choicesArray[0].next;
        lineIndex = -1;
        choices.style.display = "none";
        advanceDialogue();
      }
    }

    if (choicesArray[1]) {
      choiceB.textContent = choicesArray[1].text;
      choiceB.style.display = "inline-block";
      choiceB.onclick = (e) => {
        e.stopPropagation();
        currentState = choicesArray[1].next;
        lineIndex = -1;
        choices.style.display = "none";
        advanceDialogue();
      }
    }

    choices.style.display = "block";
  }



  const dialogue = {
    intro: {
      lines: [
        "You: What the...",
        "Stranger: Oh my days...",
        "Stranger: You scared the hell out of me dude.",
        "Stranger: I thought you were the owner for a sec.",
        "Stranger: Could you maybe help me get out of these chains?"
      ],
      choices: [
        { text: "Help her", next: "helpPath" },
        { text: "Leave her", next: "leavePath" }
      ]
    },

    introRepeat: {
      lines: [
        "Stranger: Hello again.",
        "You: Hey.",
      ],
      choices: [
        { text: "Help her", next: "helpPath2" },
        { text: "Leave her", next: "leavePathGood" }
      ]
    },


    helpPath: {
      lines: [
        "You: Yeah sure thing.",
        "You take a closer look at the chains and realize you need a key or something to lockpick it.",
        "You: I think I need a key to open them."
      ],
      choices: [
        { text: "Interrogate her", next: "interrogateHelp" },
        { text: "Leave her", next: "leavePathGood" }
      ]
    },


    helpPath2: {
      lines: [
        "You: Let me take a look at your chains.",
        "You take a closer look at the chains and realize you need a key or something to lockpick it.",
        "You: I think I need a key to open them."
      ],
      choices: [
        { text: "Interrogate her", next: "interrogateHelp" },
        { text: "Leave her", next: "leavePathGood" }
      ]
    },


    interrogateHelp: {
      lines: [
        "You: Why are you tied up here?",
        "You: Who did this to you?",
        "Stranger: I got grabbed by someone from behind on the way home...",
        "Stranger: Please just get me out..."
      ],
      choices: [
        { text: "Leave her", next: "leavePathGood" }
      ]
    },


    freed: {
      lines: [
        "Stranger: Oh my god... thank you so much...",
        "Stranger: Do you have any food? I'm starving...",
        "You: No, sorry... I don't have any.",
        "Stranger: It's okay... just being out of those shackles is a relief.",
        "Stranger: Why are you here anyway?",
        "You: I got lost... and well this house was unlocked.",
        "You: Not my best decision I guess.",
        "Stranger: Haha, yeah probably not.",
        "Stranger: But I'm forever thankful you came though...",
        "Sarah: I'm Sarah by the way.",
        "You: Nice to meet you, Sarah. I'm Ken.",
        "Sarah: We should leave while we still can.",
        "You: But I'm not done exploring yet...",
        "Sarah: Are you serious...?",
        "Sarah: You just found me here in shackles, and now you want to explore more?!",
        "You: What if there are more people like you here?",
        "Sarah: Shit... you're right...",
        "Sarah: But even so...",
        "Sarah: I don't want to stay here any longer than I have to.",
        "Sarah: We should go now. You coming with me or staying?"
      ],
      choices: [
        { text: "Leave with Sarah", next: "freedLeave" },
        { text: "Look for others", next: "freedStay" }
      ]
    },

    freedStay: {
      lines: [
        "You: I'll stay and look for more people like you.",
        "Sarah: Are you sure this is worth it?",
        "You: Yeah",
        "Sarah: Well if this is goodbye... take this key.",
        "Sarah: I saw the owner put it in here and I know remember the password.",
        "Sarah unlocks the small safe and gives you the key.",
        "Sarah: I don't know where it leads, but that's none of my concern.",
      ],
      choices: [
        { text: "Wish her good luck.", next: "emptyRoom" },
      ],
      end: true,
      givesKey: true,
    },


    freedLeave: {
      lines: [
        "You: You're right, I should value my life more than strangers.",
        "You: I'm coming with you. Let's get out of here.",
        "Sarah: Thank you Ken...",
        "Sarah: Let's go.",
        "You and Sarah leave the dark room together."
      ],
      next: "escapeEnding",
    },


    emptyRoom: {
      lines: [],
      sarahLeft: true,

    },

    escapeEnding: {
      lines: [
        "You: You're right, I should value my life more than strangers.",
        "You: I'm coming with you. Let's get out of here.",
        "Sarah: Thank you Ken...",
        "Sarah: Let's go.",
      ],
      next: "escapeEnding2"
    },

    escapeEnding2: {
      lines: [
        "You and Sarah leave the dark room together."
      ],
      next: "escapeEnding3"
    },

    escapeEnding3: {
      lines: [
        "yay you won :O",
      ],
      escapeEnding: true,
    },

    leavePath: {
      lines: [
        "Stranger: Wait… please—",
        "Stranger: Don't leave me here…",
        "You leave the stranger behind in the dark room.",
        "As you walk away, you hear faint sobbing echoing through the halls.",
      ],
      onEnd: () => {
        setTimeout(() => {
          fadeToPage("room1.html");
        });
      }
    },


    leavePathGood: {
      lines: [
        "You: I'm gonna go search for a key or a lockpick okay?",
        "Stranger: Yeah just please hurry...",
      ],
      onEnd: () => {
        setTimeout(() => {
          fadeToPage("room1.html");
        });
      }
    }
  };




  if (escapeEnding === true) {
    dialogueBox.style.display = "none";
    console.log("You both left the house");
  }


  function advanceDialogue(el) {
    const state = dialogue[currentState];

    // Mark Sarah as left immediately if this state has sarahLeft
    if (state.sarahLeft && !sarahLeft) {
      localStorage.setItem("sarahLeft", "true");
      sarahLeft = true;
      console.log("Sarah has left the room.");
      showBackButton();
      updateInventory();
    }

    // call showLine even if no lines
    if (!state.lines || state.lines.length === 0) {
      showLine();
    } else {
      lineIndex++;
      if (lineIndex < state.lines.length) {
        showLine();
        return;
      }
    }

    if (lineIndex >= state.lines.length) {
      if (state.onEnd) {
        state.onEnd();
      }
    }

    if (state.lines && lineIndex < state.lines.length) {
      showLine();
    } else if (state.choices) {
      showChoices();
    } else if (state.next) {
      currentState = state.next;
      lineIndex = -1;
      advanceDialogue();
    } else {
      text.textContent = "";
      dialogueBox.style.display = "none";
      showBackButton();

      // Save key if the state gives one
      if (state.givesKey) {
        localStorage.setItem("hasKey", "true");
        console.log("Key received and saved to memory!");
      }
    }
  }
}























// -------------------- Therapy Room --------------------

const therapyRoom = document.getElementById("therapyRoom")

if (therapyRoom) {
  const inspectBox = document.getElementById("inspectBox");


  function inspectItem(el) {
    const inspectText = document.getElementById("inspectText");



    const lore = {
      painting: "A family portrait. They look happy... Too happy.",
      bookshelf: "Most of the books are about how to prepare meat for dining.",
      fridgeNote: "A child's drawing of a happy family.",
      floor: "The floorboards here are worn thin.",
      hiddenDoor_locked: "You found a hidden door… it's locked.",
      hiddenDoor_open: "The key turns. The door creaks open."
    };



    // Hidden trapdoor to the basement
    const id = el.dataset.id;
    if (id === "hiddenDoor") {
      if (localStorage.getItem("hasKey") === "true") {
        inspectText.textContent = lore.hiddenDoor_open;

        setTimeout(() => {
          fadeToPage("basement.html"); // boss fight
        }, 1500);

      } else {
        inspectText.textContent = lore.hiddenDoor_locked;
        thudSound.currentTime = 0;
        thudSound.play();
      }
    } else {
      inspectText.textContent = lore[id];
    }
    inspectBox.style.display = "block";
  }



  function closeInspect() {
    inspectBox.style.display = "none";
  }
}
























// -------------------- Boss Dialogue + Fight --------------------
const bossFight = document.getElementById("bossFight");
if (bossFight) {

  const bossDialogueBox = document.getElementById("bossDialogueBox");
  const bossDialogueText = document.getElementById("bossDialogueText");
  const bossChoices = document.getElementById("bossChoices");
  const bossChoiceA = document.getElementById("bossChoiceA");
  const bossChoiceB = document.getElementById("bossChoiceB");

  const startBattleDiv = document.getElementById("startBattle");
  const startBattleBtn = document.getElementById("startBattleBtn");

  const bossHUD = document.getElementById("bossHUD");
  const bossStatus = document.getElementById("bossStatus");
  const bossPrompt = document.getElementById("bossPrompt");

  const playerStatus = document.getElementById("playerStatus")
  const attackCircle = document.getElementById("attackCircle");


  let currentState = "intro";
  let lineIndex = -1;


  // timer
  const timerEl = document.getElementById("timer");
  timerEl.style.display = "none"; // hides timer
  bossChoices.style.display = "none"; // hides choices


  let time = 0;
  let mainTimer = null;


  function startTimer() {
    if (mainTimer) return;
    time = Date.now();
    timerEl.style.display = "block"; // shows timer when the countdown starts

    mainTimer = setInterval(() => {
      const elapsedMs = Date.now() - time;
      const elapsedSec = elapsedMs / 1000;

      const minutes = Math.floor(elapsedMs / 60000);
      const seconds = Math.floor((elapsedMs % 60000) / 1000);
      timerEl.textContent =
        `${String(minutes).padStart(2, "0")}:` + `${String(seconds).padStart(2, "0")}`;



      bossDialogueBox.classList.remove(
        "panic-shake-slow",
        "panic-shake-mid",
        "panic-shake-fast",
      );



      if (elapsedSec >= 3 && elapsedSec < 10) {
        bossDialogueBox.classList.add("panic-shake-slow");
      } else if (elapsedSec >= 10 && elapsedSec < 20) {
        bossDialogueBox.classList.add("panic-shake-mid");
      } else if (elapsedSec >= 20 && elapsedSec < 30) {
        bossDialogueBox.classList.add("panic-shake-fast");
      } else if (elapsedSec >= 30) {
        // 30s timeout
        stopTimer();
        console.log("Player hesitated too long");
        bossChoices.style.display = "none";
        currentState = "caught";
        lineIndex = -1;
        showLine();
      }

    }, 100); // check every 100ms
  }

  function stopTimer() {
    if (mainTimer) {
      clearInterval(mainTimer);
      mainTimer = null;
      timerEl.style.display = "none";
    }
    bossDialogueBox.classList.remove(
      "panic-shake-slow",
      "panic-shake-mid",
      "panic-shake-fast",
    );
  }




  // --- Dialogue Logic ---
  const dialogue = {
    intro: {
      lines: [
        "You enter the basement and hear a person's breathing.",
        "It could be anyone.",
        "Another captive.",
        "Or the homeowner.",
        "What do you do?",
      ],
      bossChoices: [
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
        "You: I've seen what you do.",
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
        "Homeowner: Let them come.",
      ],
      next: "prepareBattle"
    },
    leave: {
      lines: [
        "You: Maybe this is too dangerous...",
        "You back up slowly out from the basement."
      ],
      onEnd: () => setTimeout(() => fadeToPage("therapy.html"), 1000)
    },
    caught: {
      lines: [
        "You freeze.",
        "Your heart starts pounding.",
        "The breathing suddenly stops.",
        "A hand grabs you from the darkness.",
      ],
      onEnd: () => stopTimer(),
      next: "grabbed"
    },
    grabbed: {
      lines: [
        "Your vision slowly fades.",
        "You hit the floor as you pass out.",
      ],
      next: "floor"
    },
    floor: {
      lines: [
        "You start thinking about your family.",
        "They're gonna be worried sick when you don't come home.",
        "Your last thoughts go to Sarah.",
        "At least she's safe now.",
        "Your death was not in vain.",
      ],
      onEnd: () => setTimeout(() => fadeToPage("basementFail.html"), 1500)
    },
    prepareBattle: {
      lines: [
        "You tighten your grip.",
        "You shake nervously.",
        "You can't seem to calm your nerves.",
        "But even so.",
        "You can't let this monster roam free.",
      ]
    },
  };

  function showLine(el) {
    const state = dialogue[currentState];
    if (!state || !state.lines) return;

    lineIndex++;
    if (lineIndex < state.lines.length) {
      bossDialogueText.textContent = state.lines[lineIndex];
      return;
    }

    if (state.bossChoices) {
      showChoices();
      return;
    }

    if (state.next) {
      currentState = state.next;
      lineIndex = -1;
      if (currentState === "prepareBattle") {
        bossDialogueBox.style.display = "none";
        startBattleDiv.style.display = "block";
        return;
      }
      showLine();
      return;
    }

    if (typeof state.onEnd === "function") {
      state.onEnd();
      return;
    }

    bossDialogueBox.style.display = "none";
  }

  function showChoices() {
    const state = dialogue[currentState];
    if (!state.bossChoices) return;

    bossChoices.style.display = "block";
    startTimer(); // start timer + panic check

    bossChoiceA.style.display = "inline-block";
    bossChoiceB.style.display = "inline-block";

    bossChoiceA.textContent = state.bossChoices[0].text;
    bossChoiceB.textContent = state.bossChoices[1].text;

    bossChoiceA.onclick = () => {
      stopTimer();
      currentState = state.bossChoices[0].next;
      lineIndex = 1;
      bossChoices.style.display = "none";
      showLine();
    };

    bossChoiceB.onclick = () => {
      stopTimer();
      currentState = state.bossChoices[1].next;
      lineIndex = 1;
      bossChoices.style.display = "none";
      showLine();
    };
  }
  showLine();
















  // vvvvvvvvvvvvvvvv BOSS FIGHT CODE vvvvvvvvvvvvvvvv

  let bossHP = 10;
  let playerHP = 1;
  let canClick = false;
  let attackTimer = null;

  const reward = localStorage.getItem("krokoReward");

  if (reward === "shield") {
    // +2 health
    playerHP += 2;
  }

  if (reward === "damagedShield") {
    // +1 health
    playerHP++;
  }


  // Start Battle Button
  function startBattleClick(el) {
    startBattleDiv.style.display = "none";
    bossHUD.style.display = "block";
    startBossFight();
  }

  function startBossFight() {
    bossHP = 10;
    updateHUD();
    nextAttack();
  }

  function updateHUD() {
    bossStatus.textContent = `Homeowner: ${bossHP} HP`;
    playerStatus.textContent = `You: ${playerHP} HP`;
  }

  function nextAttack() {
    canClick = false;
    bossPrompt.textContent = "Get ready...";
    attackCircle.style.display = "none";

    const wait = Math.random() * 5000; // 5 sec between each attack

    attackTimer = setTimeout(() => {
      bossPrompt.textContent = "ATTACK";
      attackCircle.style.display = "block";
      let top = Math.round(Math.random() * 75 + 10);
      let left = Math.round(Math.random() * 75 + 10);
      attackCircle.style.top = top + "%";
      attackCircle.style.left = left + "%";
      canClick = true;

      // if you dont click in time they miss
      setTimeout(() => {
        if (canClick) {
          miss();
        }
      }, 2500); // 2.5 seconds to click in time
    }, wait);
  }

  function attackClick(el) {
    if (!canClick) return;

    bossHP--;
    canClick = false;

    el.style.display = "none";
    bossPrompt.textContent = "-1HP"

    updateHUD()

    if (bossHP <= 0) {
      win();
      return;
    }
    nextAttack();
  }

  function miss() {
    canClick = false;
    attackCircle.style.display = "none";
    bossPrompt.textContent = "Miss";
    playerHP -= 1;
    updateHUD()

    if (playerHP < 1) {
      setTimeout(() => {
        lose();
      }, 500);
    } else {
      nextAttack();
    }
  }

  function win() {
    bossPrompt.textContent = "Homeowner down";
    bossStatus.textContent = "";
    attackCircle.style.display = "none";

    setTimeout(() => {
      fadeToPage("basementCells.html");
    }, 2500);
  }

  function lose() {
    bossPrompt.textContent = "You were hit";
    attackCircle.style.display = "none";

    setTimeout(() => {
      fadeToPage("basementFail.html");
    }, 2500);
  };
}






