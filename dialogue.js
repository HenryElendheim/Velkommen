// -------------------- Shared dialogue engine --------------------
// Both Sarah and the boss are the same state machine: walk through lines,
// branch on two choices, jump to the next state. Everything room specific
// (Sarah's images, the boss timer) is passed in as a hook.
function createDialogue(config) {
  const pickLineIndex = config.pickLineIndex ?? -1;
  let currentState = config.start;
  let lineIndex = -1;

  function render(state, line) {
    if (config.shouldSkip && config.shouldSkip(currentState)) {
      config.box.style.display = "none";
      return;
    }
    config.textEl.textContent = line || "";
    if (config.onRender) config.onRender(currentState, state, line);
  }

  function advance() {
    const state = config.data[currentState];
    if (!state) return;

    if (config.beforeStep) config.beforeStep(currentState, state);

    if (!state.lines || state.lines.length === 0) {
      render(state, "");
    } else {
      lineIndex++;
      if (lineIndex < state.lines.length) {
        render(state, state.lines[lineIndex]);
        return;
      }
    }

    if (state.onEnd) state.onEnd();

    if (state.choices) {
      showChoices(state);
    } else if (state.next) {
      currentState = state.next;
      lineIndex = -1;
      if (config.onTransition && config.onTransition(currentState)) return;
      advance();
    } else {
      config.box.style.display = "none";
      if (config.onDialogueEnd) config.onDialogueEnd(state);
    }
  }

  function showChoices(state) {
    const extra = config.extraChoices ? config.extraChoices(currentState) : [];
    const arr = extra.concat(state.choices);

    [config.buttonA, config.buttonB].forEach((btn, i) => {
      btn.style.display = "none";
      if (!arr[i]) return;
      btn.textContent = arr[i].text;
      btn.style.display = "inline-block";
      btn.onclick = (e) => {
        if (e) e.stopPropagation();
        if (config.onPick) config.onPick();
        currentState = arr[i].next;
        lineIndex = pickLineIndex;
        config.choicesEl.style.display = "none";
        advance();
      };
    });

    config.choicesEl.style.display = "block";
    if (config.onShowChoices) config.onShowChoices();
  }

  return {
    advance,
    goto(state) { currentState = state; lineIndex = -1; advance(); },
    get state() { return currentState; }
  };
}


// -------------------- Sarah --------------------
const sarahDialogue = {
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
      "You: Hey."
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
      "Sarah: I don't know where it leads, but that's none of my concern."
    ],
    choices: [
      { text: "Wish her good luck.", next: "emptyRoom" }
    ],
    end: true,
    givesKey: true
  },

  freedLeave: {
    lines: [
      "You: You're right, I should value my life more than strangers.",
      "You: I'm coming with you. Let's get out of here.",
      "Sarah: Thank you Ken...",
      "Sarah: Let's go.",
      "You and Sarah leave the dark room together."
    ],
    next: "escapeEnding"
  },

  emptyRoom: {
    lines: [],
    sarahLeft: true
  },

  escapeEnding: {
    lines: [
      "You: You're right, I should value my life more than strangers.",
      "You: I'm coming with you. Let's get out of here.",
      "Sarah: Thank you Ken...",
      "Sarah: Let's go."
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
      "yay you won :O"
    ],
    escapeEnding: true
  },

  leavePath: {
    lines: [
      "Stranger: Wait… please—",
      "Stranger: Don't leave me here…",
      "You leave the stranger behind in the dark room.",
      "As you walk away, you hear faint sobbing echoing through the halls."
    ],
    onEnd: () => goTo("room1")
  },

  leavePathGood: {
    lines: [
      "You: I'm gonna go search for a key or a lockpick okay?",
      "Stranger: Yeah just please hurry..."
    ],
    onEnd: () => goTo("room1")
  }
};


function initSarah() {
  const box = document.getElementById("dialogueBox");
  const textEl = document.getElementById("dialogueText");
  const choicesEl = document.getElementById("choices");
  const choiceA = document.getElementById("choiceA");
  const choiceB = document.getElementById("choiceB");
  const back = document.getElementById("sarahBack");

  const sarahChained = document.getElementById("sarahChained");
  const sarahLook = document.getElementById("sarahLook");
  const sarahLookDown = document.getElementById("sarahLookDown");
  const sarahRoom = document.getElementById("sarahRoom");
  const indexPic = document.getElementById("indexPic");

  const show = (el) => el.style.display = "block";
  const hide = (el) => el.style.display = "none";

  const sarahLeft = getFlag("sarahLeft");
  const metSarah = getFlag("metSarah");
  let keySaved = false;

  let start = metSarah ? "introRepeat" : "intro";
  if (sarahLeft) start = "emptyRoom";

  if (sarahLeft) {
    hide(sarahChained); show(sarahRoom); hide(box);
    if (back) show(back);
  } else {
    show(sarahChained); hide(sarahRoom); show(box);
    if (back) hide(back);
  }
  hide(sarahLook); hide(sarahLookDown); hide(indexPic);

  if (start === "intro" && !metSarah) setFlag("metSarah", true);

  const skipStates = ["intro", "helpPath", "interrogateHelp", "freed", "freedStay", "freedLeave"];

  const dlg = createDialogue({
    box, textEl, choicesEl, buttonA: choiceA, buttonB: choiceB,
    data: sarahDialogue,
    start,

    shouldSkip: (name) => getFlag("sarahLeft") && skipStates.includes(name),

    beforeStep: (name, state) => {
      if (state.sarahLeft && !getFlag("sarahLeft")) {
        setFlag("sarahLeft", true);
        if (back) show(back);
        updateInventory();
      }
    },

    extraChoices: (name) => {
      const canFree = name === "helpPath" || name === "helpPath2" || name === "interrogateHelp";
      return canFree && getFlag("hasCuffKeys") ? [{ text: "Free her", next: "freed" }] : [];
    },

    onRender: (name, state) => {
      if (state.givesKey && !keySaved) { setFlag("hasKey", true); keySaved = true; }

      if (name === "emptyRoom") { show(sarahRoom); hide(sarahLook); hide(box); }
      if (name === "escapeEnding") { show(sarahRoom); hide(sarahLook); }
      if (name === "escapeEnding2") { hide(sarahRoom); }
      if (name === "escapeEnding3") { show(indexPic); }
      if (name === "freedStay") { show(sarahLook); hide(sarahLookDown); hide(sarahChained); }
      if (name === "freed") { show(sarahLookDown); hide(sarahChained); }
      if (name === "helpPath") { show(sarahChained); }
      if (name === "leavePath") { hide(sarahChained); }
    },

    onDialogueEnd: (state) => {
      if (back && getFlag("sarahLeft")) show(back);
      if (state.givesKey) setFlag("hasKey", true);
    }
  });

  box.onclick = () => dlg.advance();
}

rooms.backroom.init = initSarah;
