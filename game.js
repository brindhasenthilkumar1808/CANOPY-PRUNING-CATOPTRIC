(() => {
  "use strict";

  const WIDTH = 960;
  const HEIGHT = 600;
  const REFLECTOR_RADIUS = 41;
  const REFLECTOR_DEPTH = 31;
  const SAVE_KEY = "canopy-pruning-catoptric-v1";
  const CANOPY_SURFACES = [
    { id: "west-branch-low", type: "blocker", prunable: true, start: { x: 126, y: 284 }, end: { x: 215, y: 302 } },
    { id: "west-branch-high", type: "bumper", prunable: true, start: { x: 145, y: 250 }, end: { x: 222, y: 270 } },
    { id: "east-branch-low", type: "blocker", prunable: true, start: { x: 747, y: 292 }, end: { x: 846, y: 268 } },
    { id: "east-branch-high", type: "bumper", prunable: true, start: { x: 752, y: 246 }, end: { x: 824, y: 223 } },
    { id: "center-branch", type: "bumper", prunable: true, start: { x: 448, y: 319 }, end: { x: 542, y: 289 } },
  ];
  const STARTER_CANOPY_SURFACES = CANOPY_SURFACES.slice(1, 3);

  function loadSavedProgress() {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (!saved) {
        return {
          unlockedLevel: 0,
          bestTimes: LEVELS.map(() => null),
          bestScores: LEVELS.map(() => 0),
          completedObjectives: LEVELS.map(() => []),
          muted: false,
          audioVolume: 0.72,
          musicEnabled: true,
        };
      }

      const parsed = JSON.parse(saved);
      return {
        unlockedLevel: Number.isInteger(parsed.unlockedLevel)
          ? Math.max(0, Math.min(LEVELS.length - 1, parsed.unlockedLevel))
          : 0,
        bestTimes: LEVELS.map((_, index) =>
          Number.isFinite(parsed.bestTimes && parsed.bestTimes[index])
            ? Math.max(0, parsed.bestTimes[index])
            : null,
        ),
        bestScores: LEVELS.map((_, index) =>
          Number.isFinite(parsed.bestScores && parsed.bestScores[index])
            ? Math.max(0, parsed.bestScores[index])
            : 0,
        ),
        completedObjectives: LEVELS.map((level, index) => {
          const savedObjectives = Array.isArray(parsed.completedObjectives && parsed.completedObjectives[index])
            ? parsed.completedObjectives[index]
            : [];
          return level.receivers
            .map((receiver) => receiver.id)
            .filter((id) => savedObjectives.includes(id));
        }),
        muted: typeof parsed.muted === "boolean" ? parsed.muted : false,
        audioVolume: Number.isFinite(parsed.audioVolume)
          ? Math.max(0, Math.min(1, parsed.audioVolume))
          : 0.72,
        musicEnabled: typeof parsed.musicEnabled === "boolean" ? parsed.musicEnabled : true,
      };
    } catch (error) {
      console.warn("Could not read saved game progress; starting with defaults.", error);
      return {
        unlockedLevel: 0,
        bestTimes: LEVELS.map(() => null),
        bestScores: LEVELS.map(() => 0),
        completedObjectives: LEVELS.map(() => []),
        muted: false,
        audioVolume: 0.72,
        musicEnabled: true,
      };
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          unlockedLevel: state.unlockedLevel,
          bestTimes: state.bestTimes,
          bestScores: state.bestScores,
          completedObjectives: state.completedObjectives,
          muted: state.muted,
          audioVolume: state.audioVolume,
          musicEnabled: state.musicEnabled,
        }),
      );
    } catch (error) {
      console.warn("Could not save game progress.", error);
    }
  }

  const LEVELS = [
    {
      name: "Guided Starter Terrace",
      subtitle: "Learn to turn sunlight into a reflected path.",
      sky: ["#203e42", "#83a875"],
      ground: "#334e3e",
      accent: "#f4d988",
      beam: "rgba(255, 238, 172, 0.62)",
      night: false,
      timeLimit: null,
      tutorial: [
        "1  Drive gently with W / S or the arrow keys.",
        "2  Move the mouse to aim the reflector at the receiver.",
        "3  Let sunlight rebound from a gold wall to charge the node.",
      ],
      sun: { x: 760, y: 142 },
      vehicleStart: { x: 540, y: 449 },
      maxPrunes: 2,
      receivers: [
        { id: "sunwell", label: "Sunwell", x: 490, y: 250, radius: 14, chargeRate: 28, requiredCharge: 100 },
      ],
      bumperWalls: [
        { type: "bumper", start: { x: 505.5, y: 301 }, end: { x: 550.5, y: 379 } },
        { type: "bumper", start: { x: 468, y: 264 }, end: { x: 494, y: 336 } },
        { type: "bumper", start: { x: 738, y: 292 }, end: { x: 785, y: 336 } },
      ],
      beamBlockers: [
        { type: "blocker", start: { x: 150, y: 254 }, end: { x: 216, y: 280 } },
        { type: "blocker", start: { x: 859, y: 286 }, end: { x: 919, y: 254 } },
      ],
      hazards: [],
      foliage: ["#54784c", "#405f46", "#71915a"],
      canopySurfaces: STARTER_CANOPY_SURFACES,
    },
    {
      name: "Overgrowth Challenge",
      subtitle: "Route every beam before the terrace closes in.",
      sky: ["#171e3c", "#465875"],
      ground: "#34434b",
      accent: "#c5e8e4",
      beam: "rgba(179, 226, 242, 0.62)",
      night: true,
      timeLimit: 150,
      tutorial: [
        "Route the beam through angled bumpers to charge every node.",
        "Warning knots become solid while glowing; move clear before they erupt.",
      ],
      sun: { x: 752, y: 135 },
      vehicleStart: { x: 610, y: 449 },
      maxPrunes: 5,
      receivers: [
        { id: "moonwell", label: "Moonwell", x: 490, y: 250, radius: 14, chargeRate: 24, requiredCharge: 120 },
        { id: "west-bloom", label: "West bloom", x: 276, y: 274, radius: 13, chargeRate: 21, requiredCharge: 80 },
        { id: "east-bloom", label: "East bloom", x: 520, y: 340, radius: 14, chargeRate: 21, requiredCharge: 140 },
      ],
      bumperWalls: [
        { type: "bumper", start: { x: 505.5, y: 301 }, end: { x: 550.5, y: 379 } },
        { type: "bumper", start: { x: 468, y: 264 }, end: { x: 494, y: 336 } },
        { type: "bumper", start: { x: 738, y: 292 }, end: { x: 785, y: 336 } },
        { type: "bumper", start: { x: 560, y: 355 }, end: { x: 594, y: 320 } },
        { type: "bumper", start: { x: 610, y: 380 }, end: { x: 650, y: 345 } },
        { type: "bumper", start: { x: 350, y: 390 }, end: { x: 380, y: 350 } },
        { type: "bumper", start: { x: 570, y: 275 }, end: { x: 610, y: 245 } },
      ],
      beamBlockers: [
        { type: "blocker", start: { x: 150, y: 254 }, end: { x: 216, y: 280 } },
        { type: "blocker", start: { x: 859, y: 286 }, end: { x: 919, y: 254 } },
      ],
      hazards: [
        { id: "knot-west", x: 430, y: 449, radius: 15, period: 14, activeDuration: 3, warningDuration: 3, phaseOffset: 11 },
        { id: "knot-east", x: 720, y: 449, radius: 15, period: 14, activeDuration: 3, warningDuration: 3, phaseOffset: 5 },
      ],
      foliage: ["#42625d", "#354b55", "#608078"],
      canopySurfaces: CANOPY_SURFACES,
    },
  ];

  const BONSAI_TREES = [
    { x: 181, y: 359, scale: 0.83, lean: -1 },
    { x: 790, y: 351, scale: 0.98, lean: 1 },
    { x: 504, y: 411, scale: 0.63, lean: -1 },
  ];
  const BONSAI_PADS = [
    { x: -47, y: -76, rx: 34, ry: 16 },
    { x: 37, y: -90, rx: 33, ry: 15 },
    { x: 9, y: -104, rx: 30, ry: 14 },
    { x: -12, y: -56, rx: 28, ry: 12 },
  ];
  const GARDEN_STONES = [
    { x: 322, y: 470, rx: 25, ry: 10 },
    { x: 364, y: 467, rx: 17, ry: 8 },
    { x: 666, y: 470, rx: 28, ry: 11 },
    { x: 714, y: 468, rx: 17, ry: 8 },
    { x: 127, y: 465, rx: 14, ry: 7 },
    { x: 841, y: 464, rx: 18, ry: 8 },
  ];
  const GARDEN_PLANTS = [
    { x: 75, y: 468 }, { x: 294, y: 468 }, { x: 392, y: 398 },
    { x: 610, y: 398 }, { x: 729, y: 468 }, { x: 886, y: 468 },
    { x: 102, y: 346 }, { x: 310, y: 346 }, { x: 891, y: 338 },
  ];
  const CONTROL_INSTRUCTIONS = [
    ["W / ↑   or   S / ↓", "Drive the solar cart forward and back."],
    ["A / ←   and   D / →", "Steer gently; the cart stays on its terrace."],
    ["Mouse", "Aim the independent parabolic reflector."],
    ["Space", "Lock or unlock the current reflector angle."],
    ["P / Escape", "Pause the garden; resume when you are ready."],
    ["R", "Restart the current terrace."],
    ["H", "Toggle a context-aware hint while playing."],
    ["Z / Y", "Undo or redo the last player action."],
    ["M", "Mute or restore the garden's generated sounds."],
    ["F3", "Show collision boundaries for debugging."],
  ];

  const savedProgress = loadSavedProgress();
  const state = {
    running: false,
    gameState: "MENU",
    menuPanel: "main",
    selectedLevel: 0,
    transitionAlpha: 1,
    pausedByVisibility: false,
    collisionFlash: 0,
    collisionFlashX: 0,
    elapsedTime: 0,
    levelTime: 0,
    deltaTime: 0,
    currentLevel: 0,
    gameOver: false,
    outcome: "playing",
    unlockedLevel: savedProgress.unlockedLevel,
    bestTimes: savedProgress.bestTimes,
    bestScores: savedProgress.bestScores,
    completedObjectives: savedProgress.completedObjectives,
    muted: savedProgress.muted,
    audioVolume: savedProgress.audioVolume,
    musicEnabled: savedProgress.musicEnabled,
    debugCollisions: false,
    receiverProgress: LEVELS.map((level) =>
      level.receivers.map((receiver) => ({
        id: receiver.id,
        charge: 0,
        requiredCharge: receiver.requiredCharge ?? 100,
        activated: false,
        activatedAt: null,
      })),
    ),
    player: {
      x: 220,
      y: 438,
      width: 46,
      height: 48,
      velocityX: 0,
      velocityY: 0,
    },
    vehicle: {
      position: { x: 540, y: 449 },
      velocity: { x: 0, y: 0 },
      acceleration: { x: 0, y: 0 },
      throttleInput: 0,
      steeringInput: 0,
      rotation: 0,
      wheelRotation: 0,
      suspensionOffset: 0,
      suspensionVelocity: 0,
      movementBob: 0,
      reflectorRotation: 0,
      targetReflectorRotation: 0,
      reflectorLocked: false,
      reflectorPivot: { x: 13, y: -31 },
    },
    activeTool: "reflector",
    score: 0,
    tutorialProgress: [false, false, false],
    showHint: false,
    prunedCanopies: LEVELS.map(() => new Set()),
    pruneBursts: [],
    routeFeedback: "",
    routeFeedbackTime: 0,
    toolFeedback: "",
    toolFeedbackTime: 0,
  };

  const GAMEPLAY_KEYS = new Set([
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "KeyW",
    "KeyA",
    "KeyS",
    "KeyD",
    "KeyR",
    "Space",
    "Digit1",
    "Digit2",
    "F3",
    "KeyM",
    "KeyH",
    "KeyZ",
    "KeyY",
    "Enter",
    "Escape",
    "KeyP",
  ]);
  const TERRACE_BOUNDS = { left: 38, right: 922 };
  const SOLID_COLLIDERS = [
    { type: "circle", x: 364, y: 467, radius: 10, category: "rock" },
    { type: "rect", x: 310, y: 460, width: 24, height: 20, category: "rock" },
    { type: "circle", x: 841, y: 464, radius: 12, category: "rock" },
  ];
  const MAX_VEHICLE_SPEED = 148;

  class Input {
    constructor(canvas) {
      this.pressed = new Set();
      this.sparePressed = new Set();
      this.held = new Set();
      this.pointerPosition = null;
      this.clickPosition = null;
      this.updatePointerPosition = this.updatePointerPosition.bind(this);
      this.onKeyDown = this.onKeyDown.bind(this);
      this.onKeyUp = this.onKeyUp.bind(this);
      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keyup", this.onKeyUp);
      canvas.addEventListener("pointermove", this.updatePointerPosition);
      canvas.addEventListener("pointerdown", (event) => {
        this.updatePointerPosition(event);
        this.clickPosition = this.pointerPosition;
        canvas.focus();
      });
      window.addEventListener("blur", () => {
        this.pressed.clear();
        this.held.clear();
      });
    }

    onKeyDown(event) {
      if (!GAMEPLAY_KEYS.has(event.code)) {
        return;
      }

      event.preventDefault();
      if (!this.held.has(event.code)) {
        this.pressed.add(event.code);
        this.held.add(event.code);
      }
    }

    onKeyUp(event) {
      this.held.delete(event.code);
    }

    consumePressed() {
      const pressed = this.pressed;
      this.pressed = this.sparePressed;
      this.pressed.clear();
      this.sparePressed = pressed;
      return pressed;
    }

    consumeClick() {
      const position = this.clickPosition;
      this.clickPosition = null;
      return position;
    }

    isDown(code) {
      return this.held.has(code);
    }

    updatePointerPosition(event) {
      const bounds = event.currentTarget.getBoundingClientRect();
      this.pointerPosition = {
        x: ((event.clientX - bounds.left) / bounds.width) * WIDTH,
        y: ((event.clientY - bounds.top) / bounds.height) * HEIGHT,
      };
    }
  }

  class AudioSystem {
    constructor() {
      this.context = null;
      this.masterGain = null;
      this.engineOscillator = null;
      this.engineGain = null;
      this.ambientGain = null;
      this.ambientNodes = [];
      this.musicGain = null;
      this.musicTimer = null;
      this.musicStep = 0;
      this.musicEnabled = true;
      this.muted = false;
      this.volume = 0.72;
    }

    ensureContext() {
      if (this.context) {
        return this.context;
      }
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        return null;
      }
      this.context = new AudioContextClass();
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.context.destination);
      this.startAmbient(this.context);
      this.startMusic(this.context);
      return this.context;
    }

    startAmbient(context) {
      if (this.ambientGain) {
        return;
      }
      this.ambientGain = context.createGain();
      this.ambientGain.gain.value = 0.42;
      this.ambientGain.connect(this.masterGain);

      const breeze = context.createOscillator();
      const breezeGain = context.createGain();
      breeze.type = "sine";
      breeze.frequency.value = 0.18;
      breezeGain.gain.value = 0.018;
      breeze.connect(breezeGain);
      breezeGain.connect(this.ambientGain);
      breeze.start();

      const rustleBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const rustleData = rustleBuffer.getChannelData(0);
      for (let index = 0; index < rustleData.length; index += 1) {
        rustleData[index] = (Math.random() * 2 - 1) * 0.28;
      }
      const rustle = context.createBufferSource();
      const rustleFilter = context.createBiquadFilter();
      const rustleGain = context.createGain();
      rustle.loop = true;
      rustleFilter.type = "lowpass";
      rustleFilter.frequency.value = 720;
      rustleFilter.Q.value = 0.6;
      rustleGain.gain.value = 0.018;
      rustle.buffer = rustleBuffer;
      rustle.connect(rustleFilter);
      rustleFilter.connect(rustleGain);
      rustleGain.connect(this.ambientGain);
      rustle.start();
      this.ambientNodes.push(breeze, rustle);
    }

    startMusic(context) {
      if (this.musicGain) {
        return;
      }
      this.musicGain = context.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.42 : 0;
      this.musicGain.connect(this.masterGain);
      const melody = [293.66, 349.23, 440, 523.25, 440, 392, 329.63, 392];
      this.musicTimer = window.setInterval(() => {
        if (!this.musicEnabled || context.state !== "running") {
          return;
        }

        const now = context.currentTime;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(melody[this.musicStep % melody.length], now);
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.linearRampToValueAtTime(0.12, now + 0.035);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        oscillator.connect(envelope);
        envelope.connect(this.musicGain);
        oscillator.start(now);
        oscillator.stop(now + 0.74);
        this.musicStep += 1;
      }, 900);
    }

    tone(frequency, duration, waveform = "sine", volume = 0.09, delay = 0, pan = 0) {
      const context = this.ensureContext();
      if (!context) {
        return;
      }
      if (context.state === "suspended") {
        context.resume();
      }
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const panner = typeof context.createStereoPanner === "function"
        ? context.createStereoPanner()
        : null;
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      if (panner) {
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), start);
        gain.connect(panner);
        panner.connect(this.masterGain);
      } else {
        gain.connect(this.masterGain);
      }
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    }

    panForX(x) {
      return Math.max(-1, Math.min(1, (x / WIDTH) * 2 - 1));
    }

    play(effect, pan = 0) {
      const patterns = {
        reflector: [[720, 0.045, "triangle", 0.035]],
        reflection: [[390, 0.07, "triangle", 0.055], [560, 0.055, "sine", 0.035, 0.04]],
        charge: [[880, 0.04, "sine", 0.025]],
        prune: [[180, 0.06, "triangle", 0.04], [520, 0.1, "sine", 0.045, 0.045]],
        activation: [[659, 0.12, "sine", 0.07], [988, 0.18, "sine", 0.06, 0.1]],
        "level-start": [[392, 0.1, "sine", 0.035], [587, 0.16, "sine", 0.04, 0.1]],
        warning: [[220, 0.16, "square", 0.035]],
        failure: [[220, 0.22, "triangle", 0.07], [146, 0.34, "sine", 0.07, 0.18]],
        victory: [[523, 0.14, "sine", 0.065], [659, 0.14, "sine", 0.065, 0.13], [784, 0.14, "sine", 0.065, 0.26], [1047, 0.3, "sine", 0.07, 0.39]],
      };
      const notes = patterns[effect];
      if (!notes) {
        throw new Error(`Unknown audio effect "${effect}".`);
      }
      notes.forEach(([frequency, duration, waveform, volume, delay]) => {
        this.tone(frequency, duration, waveform, volume, delay || 0, pan);
      });
    }

    setEngine(active, speed) {
      if (!active && !this.engineOscillator) {
        return;
      }
      const context = this.ensureContext();
      if (!context) {
        return;
      }
      if (active && !this.engineOscillator) {
        this.engineOscillator = context.createOscillator();
        this.engineGain = context.createGain();
        this.engineOscillator.type = "sawtooth";
        this.engineOscillator.frequency.value = 76;
        this.engineGain.gain.value = 0.0001;
        this.engineOscillator.connect(this.engineGain);
        this.engineGain.connect(this.masterGain);
        this.engineOscillator.start();
      }
      if (this.engineGain) {
        const now = context.currentTime;
        this.engineGain.gain.setTargetAtTime(active ? 0.018 : 0.0001, now, 0.09);
        if (active) {
          this.engineOscillator.frequency.setTargetAtTime(72 + Math.min(speed, MAX_VEHICLE_SPEED) * 0.22, now, 0.12);
        }
      }
    }

    setMuted(muted) {
      this.muted = muted;
      const context = this.ensureContext();
      if (context && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, context.currentTime, 0.03);
      }
    }

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, volume));
      const context = this.context;
      if (context && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0 : this.volume,
          context.currentTime,
          0.03,
        );
      }
    }

    setMusicEnabled(enabled) {
      this.musicEnabled = enabled;
      if (this.context && this.musicGain) {
        this.musicGain.gain.setTargetAtTime(
          enabled ? 0.42 : 0,
          this.context.currentTime,
          0.12,
        );
      }
    }
  }

  class Player {
    constructor(playerState) {
      this.state = playerState;
    }

    getBounds() {
      return {
        x: this.state.x,
        y: this.state.y,
        width: this.state.width,
        height: this.state.height,
      };
    }
  }

  class Vehicle {
    constructor(vehicleState) {
      this.state = vehicleState;
    }

    getPivotPosition() {
      const { position, rotation, reflectorPivot } = this.state;
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      const bodyY = position.y + this.state.suspensionOffset + this.state.movementBob;
      return {
        x: position.x + reflectorPivot.x * cos - reflectorPivot.y * sin,
        y: bodyY + reflectorPivot.x * sin + reflectorPivot.y * cos,
      };
    }

    getReflectorAngle() {
      return this.state.rotation + this.state.reflectorRotation;
    }

    getReflectorPoint(localX, localY) {
      const pivot = this.getPivotPosition();
      const angle = this.getReflectorAngle();
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: pivot.x + localX * cos - localY * sin,
        y: pivot.y + localX * sin + localY * cos,
      };
    }

    getReflectorSurface() {
      return {
        type: "parabola",
        origin: this.getPivotPosition(),
        angle: this.getReflectorAngle(),
        radius: REFLECTOR_RADIUS,
        depth: REFLECTOR_DEPTH,
      };
    }

    aimAt(pointerPosition) {
      if (this.state.reflectorLocked || !pointerPosition) {
        return;
      }

      const pivot = this.getPivotPosition();
      const pointerAngle = Math.atan2(pointerPosition.y - pivot.y, pointerPosition.x - pivot.x);
      const rawTargetAngle = pointerAngle + Math.PI / 2 - this.state.rotation;
      const targetAngle = Math.atan2(Math.sin(rawTargetAngle), Math.cos(rawTargetAngle));
      this.state.targetReflectorRotation = Math.max(-0.8, Math.min(0.8, targetAngle + 0.55));
    }
  }

  class Physics {
    constructor(collision) {
      this.collision = collision;
    }

    update(player, deltaTime) {
      player.x += player.velocityX * deltaTime;
      player.y += player.velocityY * deltaTime;
    }

    updateVehicle(vehicle, input, deltaTime, colliders = SOLID_COLLIDERS) {
      const fixedStep = 1 / 120;
      const stepCount = Math.max(1, Math.ceil(deltaTime / fixedStep));
      const stepDuration = deltaTime / stepCount;
      const throttle =
        Number(input.isDown("KeyW") || input.isDown("ArrowUp")) -
        Number(input.isDown("KeyS") || input.isDown("ArrowDown"));
      const steering =
        Number(input.isDown("KeyD") || input.isDown("ArrowRight")) -
        Number(input.isDown("KeyA") || input.isDown("ArrowLeft"));

      let firstImpact = null;
      for (let step = 0; step < stepCount; step += 1) {
        const impact = this.stepVehicle(vehicle, throttle, steering, stepDuration, colliders);
        if (impact && (!firstImpact || impact.category === "hazard")) {
          firstImpact = impact;
        }
      }
      return firstImpact;
    }

    stepVehicle(vehicle, throttle, steering, deltaTime, colliders) {
      const model = vehicle.state;
      const { position, velocity, acceleration } = model;
      model.throttleInput += (throttle - model.throttleInput) * Math.min(1, deltaTime * 9);
      model.steeringInput += (steering - model.steeringInput) * Math.min(1, deltaTime * 11);

      acceleration.x = model.throttleInput * 420;
      acceleration.y = 0;
      velocity.x += acceleration.x * deltaTime;
      velocity.x *= Math.exp(-2.4 * deltaTime);
      velocity.x = Math.max(-MAX_VEHICLE_SPEED, Math.min(MAX_VEHICLE_SPEED, velocity.x));
      velocity.y += acceleration.y * deltaTime;

      const targetRotation = model.steeringInput * 0.16;
      model.rotation += (targetRotation - model.rotation) * Math.min(1, deltaTime * 7);

      const previousX = position.x;
      position.x += velocity.x * deltaTime;
      const impact = this.collision.detectVehicleImpact(vehicle, previousX, colliders);
      this.collision.resolveVehicleImpact(vehicle, impact);

      position.y += velocity.y * deltaTime;
      model.wheelRotation += (velocity.x / 14) * deltaTime;
      model.movementBob = Math.sin(model.wheelRotation * 2) * Math.min(Math.abs(velocity.x) / MAX_VEHICLE_SPEED, 1) * 0.55;

      const suspensionTarget =
        -Math.min(Math.abs(acceleration.x) * 0.0015, 0.65) -
        Math.min(Math.abs(velocity.x) * 0.002, 0.3);
      const suspensionAcceleration =
        (suspensionTarget - model.suspensionOffset) * 62 - model.suspensionVelocity * 13;
      model.suspensionVelocity += suspensionAcceleration * deltaTime;
      model.suspensionOffset += model.suspensionVelocity * deltaTime;

      model.reflectorRotation +=
        (model.targetReflectorRotation - model.reflectorRotation) * Math.min(1, deltaTime * 8);
      return impact;
    }
  }

  class Optics {
    constructor(collision) {
      this.collision = collision;
      this.levelSurfaces = new WeakMap();
    }

    getScene(level, vehicle) {
      const source = level.sun;
      const pruned = state.prunedCanopies[state.currentLevel];
      const surfaces = [
        null,
        ...level.bumperWalls,
        ...level.beamBlockers,
        ...(level.extraReflectors ?? []),
        ...(level.canopySurfaces ?? []).filter((surface) => !pruned.has(surface.id)),
      ];
      surfaces[0] = vehicle.getReflectorSurface();
      const vertex = vehicle.getReflectorPoint(0, REFLECTOR_DEPTH);
      const incoming = this.normalize(this.subtract(vertex, source));
      const trace = this.traceMultipleReflections(source, incoming, surfaces, 6, level.receivers);
      const receiverCharged = trace.receiverHits.length > 0;
      const routes = level.receivers.map((receiver) => {
        const hit = trace.receiverHits.find((entry) => entry.id === receiver.id);
        return {
          id: receiver.id,
          reached: Boolean(hit),
          bounceCount: hit ? hit.bumperBounces : 0,
          point: hit ? hit.point : null,
        };
      });

      return {
        source,
        receivers: level.receivers,
        segments: trace.segments,
        reflections: trace.reflections,
        mirrorReflection: trace.reflections.find((reflection) => reflection.surfaceIndex === 0) || null,
        blockerImpacts: trace.blockerImpacts,
        receiverHits: trace.receiverHits,
        routes,
        bumperBounces: trace.bumperBounces,
        receiverCharged,
        aligned: receiverCharged,
        beamColor: level.beam,
      };
    }

    traceMultipleReflections(origin, direction, surfaces, maxReflections = 6, receivers = []) {
      const segments = [];
      const reflections = [];
      const receiverHits = new Map();
      const blockerImpacts = [];
      let rayOrigin = origin;
      let rayDirection = this.normalize(direction);
      let bumperBounces = 0;

      for (let bounce = 0; bounce < maxReflections; bounce += 1) {
        let closestHit = null;
        surfaces.forEach((surface, surfaceIndex) => {
          const hit = this.intersectSurface(rayOrigin, rayDirection, surface);
          if (hit && (!closestHit || hit.distance < closestHit.distance)) {
            closestHit = { ...hit, surfaceIndex };
          }
        });

        const maxDistance = closestHit ? closestHit.distance : 1200;
        if (bumperBounces > 0) {
          receivers.forEach((receiver) => {
            if (receiverHits.has(receiver.id)) return;
            const hit = this.intersectReceiver(rayOrigin, rayDirection, maxDistance, receiver);
            if (hit) {
              receiverHits.set(receiver.id, {
                id: receiver.id,
                point: hit.point,
                bumperBounces,
              });
            }
          });
        }

        const segmentEnd = closestHit
          ? closestHit.point
          : this.add(rayOrigin, this.scale(rayDirection, maxDistance));
        segments.push({
          start: rayOrigin,
          end: segmentEnd,
          reflected: reflections.length > 0,
          bumperBounces,
        });

        if (!closestHit) {
          return {
            segments,
            reflections,
            direction: rayDirection,
            bumperBounces,
            receiverHits: Array.from(receiverHits.values()),
            blockerImpacts,
          };
        }

        const surface = surfaces[closestHit.surfaceIndex];
        if (surface.type === "blocker") {
          blockerImpacts.push({ point: closestHit.point, surfaceIndex: closestHit.surfaceIndex });
          return {
            segments,
            reflections,
            direction: rayDirection,
            bumperBounces,
            receiverHits: Array.from(receiverHits.values()),
            blockerImpacts,
          };
        }

        const reflection = this.reflectRay(rayDirection, closestHit.normal);
        const outgoing = reflection.direction;
        reflections.push({
          point: closestHit.point,
          normal: closestHit.normal,
          incoming: rayDirection,
          outgoing,
          incidenceCosine: reflection.incidenceCosine,
          incidenceAngle: reflection.incidenceAngle,
          surfaceIndex: closestHit.surfaceIndex,
          type: surface.type,
        });
        if (surface.type === "bumper") {
          bumperBounces += 1;
        }
        rayOrigin = this.add(closestHit.point, this.scale(outgoing, 0.01));
        rayDirection = outgoing;
      }

      if (bumperBounces > 0) {
        receivers.forEach((receiver) => {
          if (receiverHits.has(receiver.id)) return;
          const hit = this.intersectReceiver(rayOrigin, rayDirection, 1200, receiver);
          if (hit) {
            receiverHits.set(receiver.id, { id: receiver.id, point: hit.point, bumperBounces });
          }
        });
      }
      segments.push({
        start: rayOrigin,
        end: this.add(rayOrigin, this.scale(rayDirection, 1200)),
        reflected: reflections.length > 0,
        bumperBounces,
      });
      return {
        segments,
        reflections,
        direction: rayDirection,
        bumperBounces,
        receiverHits: Array.from(receiverHits.values()),
        blockerImpacts,
      };
    }

    intersectSurface(origin, direction, surface) {
      if (surface.type === "parabola") {
        return this.intersectParabola(origin, direction, surface);
      }
      if (surface.type === "bumper" || surface.type === "blocker") {
        return this.collision.raySegmentIntersection(origin, direction, surface);
      }
      return null;
    }

    intersectReceiver(origin, direction, maxDistance, receiver) {
      const toReceiver = this.subtract(receiver, origin);
      const projection = this.dot(toReceiver, direction);
      if (projection < 0 || projection > maxDistance) {
        return null;
      }
      const closestPoint = this.add(origin, this.scale(direction, projection));
      const perpendicularDistance = Math.hypot(receiver.x - closestPoint.x, receiver.y - closestPoint.y);
      if (perpendicularDistance > receiver.radius) {
        return null;
      }
      const entryDistance = Math.max(
        0,
        projection - Math.sqrt(receiver.radius * receiver.radius - perpendicularDistance * perpendicularDistance),
      );
      if (entryDistance > maxDistance) {
        return null;
      }
      return {
        distance: entryDistance,
        point: this.add(origin, this.scale(direction, entryDistance)),
      };
    }

    intersectParabola(origin, direction, surface) {
      const cos = Math.cos(surface.angle);
      const sin = Math.sin(surface.angle);
      const offsetX = origin.x - surface.origin.x;
      const offsetY = origin.y - surface.origin.y;
      const localOrigin = {
        x: offsetX * cos + offsetY * sin,
        y: -offsetX * sin + offsetY * cos,
      };
      const localDirection = {
        x: direction.x * cos + direction.y * sin,
        y: -direction.x * sin + direction.y * cos,
      };
      const curve = surface.depth / (surface.radius * surface.radius);
      const a = curve * localDirection.x * localDirection.x;
      const b = 2 * curve * localOrigin.x * localDirection.x + localDirection.y;
      const c = curve * localOrigin.x * localOrigin.x + localOrigin.y - surface.depth;
      let roots = [];

      if (Math.abs(a) < 1e-8) {
        if (Math.abs(b) < 1e-8) {
          return null;
        }
        roots = [-c / b];
      } else {
        const discriminant = b * b - 4 * a * c;
        if (discriminant < 0) {
          return null;
        }
        const root = Math.sqrt(discriminant);
        roots = [(-b - root) / (2 * a), (-b + root) / (2 * a)];
      }

      for (const distance of roots.filter((root) => root > 0.01).sort((first, second) => first - second)) {
        const localX = localOrigin.x + localDirection.x * distance;
        if (Math.abs(localX) > surface.radius) {
          continue;
        }
        const localY = localOrigin.y + localDirection.y * distance;
        const localNormal = this.normalize({ x: -2 * curve * localX, y: -1 });
        const normal = this.normalize({
          x: localNormal.x * cos - localNormal.y * sin,
          y: localNormal.x * sin + localNormal.y * cos,
        });
        return {
          distance,
          point: this.add(origin, this.scale(direction, distance)),
          normal,
        };
      }
      return null;
    }

    reflectRay(direction, normal) {
      const incoming = this.normalize(direction);
      const surfaceNormal = this.normalize(normal);
      const incidenceCosine = Math.max(-1, Math.min(1, this.dot(incoming, surfaceNormal)));
      const directionOut = this.normalize(
        this.subtract(incoming, this.scale(surfaceNormal, 2 * this.dot(incoming, surfaceNormal))),
      );
      return {
        direction: directionOut,
        incidenceCosine,
        incidenceAngle: Math.acos(Math.abs(incidenceCosine)),
      };
    }

    reflect(direction, normal) {
      return this.reflectRay(direction, normal).direction;
    }

    normalize(vector) {
      const length = Math.hypot(vector.x, vector.y) || 1;
      return { x: vector.x / length, y: vector.y / length };
    }

    subtract(first, second) {
      return { x: first.x - second.x, y: first.y - second.y };
    }

    add(first, second) {
      return { x: first.x + second.x, y: first.y + second.y };
    }

    scale(vector, scalar) {
      return { x: vector.x * scalar, y: vector.y * scalar };
    }

    dot(first, second) {
      return first.x * second.x + first.y * second.y;
    }

    cross(first, second) {
      return first.x * second.y - first.y * second.x;
    }
  }

  class LevelManager {
    getLevel(index) {
      return LEVELS[index] ?? LEVELS[0];
    }

    selectLevel(index) {
      if (index >= 0 && index < LEVELS.length) {
        state.currentLevel = index;
      }
    }

    get currentLevel() {
      return this.getLevel(state.currentLevel);
    }
  }

  class HazardManager {
    constructor(levels) {
      this.levelTimes = levels.map(() => 0);
      this.runtime = levels.map((level) =>
        level.hazards.map((hazard) => ({
          ...hazard,
          state: "inactive",
          growth: 0.45,
          warningProgress: 0,
          currentRadius: hazard.radius * 0.45,
        })),
      );
    }

    update(levelIndex, deltaTime) {
      const level = LEVELS[levelIndex];
      this.levelTimes[levelIndex] += deltaTime;
      const elapsedTime = this.levelTimes[levelIndex];

      const runtimeHazards = this.runtime[levelIndex];
      for (let index = 0; index < level.hazards.length; index += 1) {
        const hazard = level.hazards[index];
        const cycle = (elapsedTime + hazard.phaseOffset) % hazard.period;
        const warningStart = hazard.period - hazard.warningDuration;
        const status =
          cycle < hazard.activeDuration
            ? "active"
            : cycle >= warningStart
              ? "warning"
              : "inactive";
        const warningProgress =
          status === "warning" ? (cycle - warningStart) / hazard.warningDuration : 0;
        const runtime = runtimeHazards[index];
        const targetGrowth =
          status === "active"
            ? 1.08 + Math.sin(elapsedTime * 8 + index) * 0.07
            : status === "warning"
              ? 0.72 + warningProgress * 0.25
              : 0.45;
        runtime.state = status;
        runtime.warningProgress = warningProgress;
        runtime.growth += (targetGrowth - runtime.growth) * Math.min(1, deltaTime * 4);
        runtime.currentRadius = hazard.radius * runtime.growth;
      }
      return runtimeHazards;
    }

    reset() {
      this.levelTimes.fill(0);
      this.runtime.forEach((_, index) => {
        this.resetLevel(index);
      });
    }

    resetLevel(levelIndex) {
      this.levelTimes[levelIndex] = 0;
      const hazards = this.runtime[levelIndex];
      if (!hazards) {
        return;
      }
      hazards.forEach((hazard) => {
        hazard.state = "inactive";
        hazard.growth = 0.45;
        hazard.warningProgress = 0;
        hazard.currentRadius = hazard.radius * hazard.growth;
      });
    }
  }

  class ReceiverManager {
    constructor() {
      this.activatedThisFrame = false;
      this.chargeableHit = false;
      this.previousRoutes = new Map();
    }

    update(levelIndex, receivers, opticalScene, deltaTime) {
      const progress = state.receiverProgress[levelIndex];
      this.activatedThisFrame = false;
      this.chargeableHit = false;
      state.routeFeedbackTime = Math.max(0, state.routeFeedbackTime - deltaTime);

      for (let index = 0; index < progress.length; index += 1) {
        const node = progress[index];
        if (node.activated) {
          this.previousRoutes.set(node.id, true);
          continue;
        }
        let isHit = false;
        for (let hitIndex = 0; hitIndex < opticalScene.receiverHits.length; hitIndex += 1) {
          const hit = opticalScene.receiverHits[hitIndex];
          if (hit.id === node.id && hit.bumperBounces > 0) {
            isHit = true;
            break;
          }
        }
        if (!isHit) {
          if (this.previousRoutes.get(node.id)) {
            state.routeFeedback = `Sunlight left ${receivers[index].label || node.id}`;
            state.routeFeedbackTime = 2;
          }
          this.previousRoutes.set(node.id, false);
          continue;
        }
        const receiver = receivers[index];
        if (!receiver || receiver.id !== node.id) {
          throw new Error(`Receiver progress references unknown receiver "${node.id}".`);
        }
        this.chargeableHit = true;
        if (!this.previousRoutes.get(node.id)) {
          state.routeFeedback = `Sunlight reached ${receiver.label || receiver.id}`;
          state.routeFeedbackTime = 2;
        }
        this.previousRoutes.set(node.id, true);
        node.charge = Math.min(node.requiredCharge, node.charge + receiver.chargeRate * deltaTime);
        node.activated = node.charge >= node.requiredCharge;
        if (node.activated) {
          node.activatedAt = state.elapsedTime;
          this.activatedThisFrame = true;
          state.score += 250;
          const completed = state.completedObjectives[levelIndex];
          if (!completed.includes(node.id)) {
            completed.push(node.id);
            saveProgress();
          }
          state.routeFeedback = `${receiver.label || receiver.id} activated`;
          state.routeFeedbackTime = 2;
        }
      }
    }

    reset() {
      state.receiverProgress.forEach((level) => {
        level.forEach((node) => {
          node.charge = 0;
          node.activated = false;
          node.activatedAt = null;
        });
      });
      this.previousRoutes.clear();
    }
  }

  class Collision {
    overlaps(first, second) {
      return (
        first.x < second.x + second.width &&
        first.x + first.width > second.x &&
        first.y < second.y + second.height &&
        first.y + first.height > second.y
      );
    }

    circlesOverlap(first, second) {
      const dx = first.x - second.x;
      const dy = first.y - second.y;
      const radius = first.radius + second.radius;
      return dx * dx + dy * dy <= radius * radius;
    }

    circleIntersectsRectangle(circle, rectangle) {
      const closestX = Math.max(rectangle.x, Math.min(circle.x, rectangle.x + rectangle.width));
      const closestY = Math.max(rectangle.y, Math.min(circle.y, rectangle.y + rectangle.height));
      const dx = circle.x - closestX;
      const dy = circle.y - closestY;
      return dx * dx + dy * dy <= circle.radius * circle.radius;
    }

    raySegmentIntersection(origin, direction, segment) {
      const wallDirection = { x: segment.end.x - segment.start.x, y: segment.end.y - segment.start.y };
      const offset = { x: segment.start.x - origin.x, y: segment.start.y - origin.y };
      const cross = direction.x * wallDirection.y - direction.y * wallDirection.x;
      if (Math.abs(cross) < 1e-8) {
        return null;
      }

      const distance = (offset.x * wallDirection.y - offset.y * wallDirection.x) / cross;
      const wallPosition = (offset.x * direction.y - offset.y * direction.x) / cross;
      if (distance <= 0.01 || wallPosition < 0 || wallPosition > 1) {
        return null;
      }
      const length = Math.hypot(wallDirection.x, wallDirection.y) || 1;
      return {
        distance,
        point: { x: origin.x + direction.x * distance, y: origin.y + direction.y * distance },
        normal: { x: -wallDirection.y / length, y: wallDirection.x / length },
      };
    }

    getVehicleBounds(vehicle, position = vehicle.state.position) {
      const { rotation } = vehicle.state;
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      const corners = [
        { x: -62, y: -17 },
        { x: 62, y: -17 },
        { x: -62, y: 32 },
        { x: 62, y: 32 },
      ];
      const worldCorners = corners.map((corner) => ({
        x: position.x + corner.x * cos - corner.y * sin,
        y: position.y + corner.x * sin + corner.y * cos,
      }));
      const xs = worldCorners.map((corner) => corner.x);
      const ys = worldCorners.map((corner) => corner.y);
      const left = Math.min(...xs);
      const right = Math.max(...xs);
      const top = Math.min(...ys);
      const bottom = Math.max(...ys);
      return { x: left, y: top, width: right - left, height: bottom - top };
    }

    detectVehicleImpact(vehicle, previousX, colliders) {
      const model = vehicle.state;
      const previousBounds = this.getVehicleBounds(vehicle, { ...model.position, x: previousX });
      const bounds = this.getVehicleBounds(vehicle);
      const direction = Math.sign(model.position.x - previousX);
      const sweptTop = Math.min(previousBounds.y, bounds.y);
      const sweptBottom = Math.max(previousBounds.y + previousBounds.height, bounds.y + bounds.height);

      for (const collider of colliders) {
        if (
          collider.category === "hazard" &&
          collider.type === "circle" &&
          this.circleIntersectsRectangle(collider, bounds)
        ) {
          return {
            category: collider.category,
            collider,
            positionX: previousX,
            direction,
            impactSpeed: Math.abs(model.velocity.x),
          };
        }
      }

      if (direction !== 0) {
        for (const collider of colliders) {
          if (collider.type === "circle") {
            const verticalGap = Math.max(sweptTop - collider.y, 0, collider.y - sweptBottom);
            if (verticalGap > collider.radius) continue;

            const halfWidth = Math.max(previousBounds.width, bounds.width) / 2;
            const horizontalReach = halfWidth + Math.sqrt(collider.radius ** 2 - verticalGap ** 2);
            const contactX = collider.x - direction * horizontalReach;
            const crossed = direction > 0
              ? previousX <= contactX && model.position.x >= contactX
              : previousX >= contactX && model.position.x <= contactX;
            if (crossed || this.circleIntersectsRectangle(collider, bounds)) {
              return {
                category: collider.category,
                collider,
                positionX: contactX,
                direction,
                impactSpeed: Math.abs(model.velocity.x),
              };
            }
            continue;
          }

          const overlapsVertically =
            sweptBottom > collider.y && sweptTop < collider.y + collider.height;
          const overlapsHorizontally =
            bounds.x < collider.x + collider.width &&
            bounds.x + bounds.width > collider.x;
          const crossed =
            overlapsVertically &&
            ((direction > 0 &&
              previousBounds.x + previousBounds.width <= collider.x &&
              bounds.x + bounds.width >= collider.x) ||
              (direction < 0 &&
                previousBounds.x >= collider.x + collider.width &&
                bounds.x <= collider.x + collider.width));
          if (overlapsVertically && (overlapsHorizontally || crossed)) {
            if (direction > 0) {
              return {
                category: collider.category,
                collider,
                positionX: model.position.x + collider.x - (bounds.x + bounds.width),
                direction,
                impactSpeed: Math.abs(model.velocity.x),
              };
            }
            return {
              category: collider.category,
              collider,
              positionX: model.position.x + collider.x + collider.width - bounds.x,
              direction,
              impactSpeed: Math.abs(model.velocity.x),
            };
          }
        }
      }

      if (bounds.x < TERRACE_BOUNDS.left) {
        if (direction < 0) {
          return {
            category: "boundary",
            positionX: model.position.x + TERRACE_BOUNDS.left - bounds.x,
            direction,
            impactSpeed: Math.abs(model.velocity.x),
          };
        }
      } else if (bounds.x + bounds.width > TERRACE_BOUNDS.right) {
        if (direction > 0) {
          return {
            category: "boundary",
            positionX: model.position.x - (bounds.x + bounds.width - TERRACE_BOUNDS.right),
            direction,
            impactSpeed: Math.abs(model.velocity.x),
          };
        }
      }

      return null;
    }

    resolveVehicleImpact(vehicle, impact) {
      if (!impact) {
        return;
      }
      vehicle.state.position.x = impact.positionX;
      vehicle.state.velocity.x = 0;
      if (impact.impactSpeed > 12) {
        vehicle.state.suspensionVelocity += Math.min(impact.impactSpeed * 0.035, 4);
      }
      return impact;
    }
  }

  class Renderer {
    constructor(context) {
      this.context = context;
      this.skyGradients = new WeakMap();
      this.wallGradients = new WeakMap();
      this.stoneGradients = new WeakMap();
      this.dishGradient = null;
    }

    getSkyGradient(level) {
      let gradient = this.skyGradients.get(level);
      if (!gradient) {
        gradient = this.context.createLinearGradient(0, 0, 0, HEIGHT);
        gradient.addColorStop(0, level.sky[0]);
        gradient.addColorStop(1, level.sky[1]);
        this.skyGradients.set(level, gradient);
      }
      return gradient;
    }

    getWindAt(elapsedTime, x) {
      return (
        Math.sin(elapsedTime * 0.42 + x * 0.006) * 0.65 +
        Math.sin(elapsedTime * 0.19 + x * 0.011) * 0.35
      );
    }

    render(
      level,
      player,
      vehicle,
      scene,
      elapsedTime,
      receiverProgress,
      hazards,
      collisionFlash,
      collisionFlashX,
      debugData,
    ) {
      const context = this.context;
      context.clearRect(0, 0, WIDTH, HEIGHT);
      context.fillStyle = this.getSkyGradient(level);
      context.fillRect(0, 0, WIDTH, HEIGHT);
      this.drawAtmosphere(level, elapsedTime);
      this.drawHills(level);
      this.drawCanopyLayers(level, elapsedTime);
      this.drawSun(scene.source, level.accent, level.night);
      this.drawSunParticles(scene.source, level.accent, elapsedTime);
      this.drawDistantGarden(level, elapsedTime);
      this.drawCanopyObstacles(level, elapsedTime);
      this.drawPruneBursts(elapsedTime, level.accent);
      this.drawGardenMist(level, elapsedTime);
      this.drawTerraces(level);
      this.drawGardenShadows(level, scene.source, elapsedTime);
      this.drawBonsai(level, BONSAI_TREES[0], elapsedTime);
      this.drawBonsai(level, BONSAI_TREES[1], elapsedTime);
      this.drawBonsai(level, BONSAI_TREES[2], elapsedTime);
      this.drawGardenDetails(level, elapsedTime);
      this.drawGardenLanterns(level, elapsedTime);
      this.drawBranchKnots(hazards, elapsedTime, level.accent);
      this.drawBumperWalls(level, elapsedTime, level.accent);
      this.drawReflectiveObjectMarkers(level, elapsedTime, level.accent);
      this.drawBeamBlockers(level);
      this.drawBeam(scene, elapsedTime);
      this.drawRoutingPaths(scene, elapsedTime, level.accent);
      this.drawMirrorReflection(scene, elapsedTime, level.accent);
      this.drawReflectionGuides(scene, level.accent);
      this.drawWallImpacts(scene, elapsedTime, level.accent);
      this.drawTargetBeds(level.receivers, receiverProgress, elapsedTime, level.accent);
      this.drawReceivers(level.receivers, receiverProgress, scene, elapsedTime, level.accent);
      this.drawReceiverParticles(level.receivers, receiverProgress, elapsedTime, level.accent);
      this.drawVehicle(vehicle, level, elapsedTime);
      this.drawCollisionFlash(vehicle.state.position.y, collisionFlash, collisionFlashX, level.accent);
      this.drawPlayer(player);
      this.drawFireflies(level, elapsedTime);
      this.drawLightDust(level, elapsedTime);
      this.drawWindborneLeaves(level, elapsedTime);
      this.drawForegroundFoliage(level, elapsedTime);
      if (debugData) {
        this.drawCollisionDebug(debugData, level);
      }
    }

    drawCollisionFlash(y, intensity, x, accent) {
      if (intensity <= 0.01) {
        return;
      }
      const context = this.context;
      context.save();
      context.globalAlpha = intensity * 0.8;
      context.strokeStyle = "#fff0c1";
      context.shadowColor = accent;
      context.shadowBlur = 12;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, y, 13 + (1 - intensity) * 16, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }

    drawInteractionOverlay(level, pointerPosition, activeTool, vehicle, hazards, elapsedTime) {
      const context = this.context;
      const pivot = vehicle.getPivotPosition();
      const focus = activeTool === "reflector" ? pivot : pointerPosition;
      if (!focus) {
        return;
      }
      context.save();
      context.globalAlpha = 0.8;
      context.strokeStyle = activeTool === "reflector" ? level.accent : "#e9b875";
      context.lineWidth = 1.2;
      context.setLineDash([4, 4]);
      context.beginPath();
      context.arc(focus.x, focus.y, activeTool === "reflector" ? 29 : 18, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(focus.x - 7, focus.y);
      context.lineTo(focus.x + 7, focus.y);
      context.moveTo(focus.x, focus.y - 7);
      context.lineTo(focus.x, focus.y + 7);
      context.stroke();

      if (activeTool === "pruner") {
        const pruned = state.prunedCanopies[state.currentLevel];
        level.canopySurfaces?.forEach((surface) => {
          if (pruned.has(surface.id) || !surface.prunable || !pointerPosition) {
            return;
          }
          const distance = this.distanceToSegment(pointerPosition, surface.start, surface.end);
          if (distance > 18) {
            return;
          }
          context.globalAlpha = 0.92;
          context.strokeStyle = "#ffe3a0";
          context.lineWidth = 4;
          context.beginPath();
          context.moveTo(surface.start.x, surface.start.y);
          context.lineTo(surface.end.x, surface.end.y);
          context.stroke();
        });
        hazards.forEach((hazard) => {
          if (hazard.state !== "warning") {
            return;
          }
          const hover = pointerPosition && Math.hypot(pointerPosition.x - hazard.x, pointerPosition.y - hazard.y) < hazard.radius + 24;
          context.globalAlpha = hover ? 0.95 : 0.5;
          context.strokeStyle = hover ? "#ffe3a0" : "#e9b875";
          context.beginPath();
          context.arc(hazard.x, hazard.y, hazard.radius + (hover ? 17 : 12), 0, Math.PI * 2);
          context.stroke();
        });
      }
      context.restore();
    }

    distanceToSegment(point, start, end) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy || 1;
      const projection = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
      const closestX = start.x + projection * dx;
      const closestY = start.y + projection * dy;
      return Math.hypot(point.x - closestX, point.y - closestY);
    }

    drawAtmosphere(level, elapsedTime) {
      const context = this.context;
      const glow = context.createRadialGradient(478, 210, 24, 478, 210, 460);
      glow.addColorStop(0, level.night ? "rgba(149, 196, 209, 0.11)" : "rgba(245, 228, 163, 0.13)");
      glow.addColorStop(1, "rgba(10, 22, 30, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, WIDTH, HEIGHT);

      context.save();
      context.globalAlpha = level.night ? 0.22 : 0.34;
      context.strokeStyle = level.night ? "#91b7b8" : "#f4d99a";
      context.lineWidth = 1;
      for (let index = 0; index < 8; index += 1) {
        const x = 80 + index * 132 + Math.sin(elapsedTime * 0.12 + index) * 10;
        context.beginPath();
        context.moveTo(x, 0);
        context.bezierCurveTo(x - 9, 58, x + 12, 102, x - 4, 164);
        context.stroke();
      }
      context.restore();

      if (level.night) {
        context.save();
        context.fillStyle = "rgba(225, 238, 223, 0.72)";
        for (let index = 0; index < 38; index += 1) {
          const x = (index * 173 + 31) % WIDTH;
          const y = 28 + ((index * 83) % 230);
          const twinkle = 0.45 + Math.sin(elapsedTime * 1.4 + index) * 0.2;
          context.globalAlpha = twinkle;
          context.beginPath();
          context.arc(x, y, index % 7 === 0 ? 1.5 : 0.8, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      } else {
        context.save();
        context.strokeStyle = "rgba(255, 237, 177, 0.055)";
        context.lineWidth = 28;
        for (let index = 0; index < 5; index += 1) {
          const sway = Math.sin(elapsedTime * 0.16 + index) * 11;
          context.beginPath();
          context.moveTo(716 + index * 30, 110);
          context.lineTo(450 + index * 69 + sway, 458);
          context.stroke();
        }
        context.restore();
      }
    }

    drawCanopyLayers(level, elapsedTime) {
      const context = this.context;
      const dark = level.night ? "#172c35" : "#183d38";
      const mid = level.night ? "rgba(31, 61, 65, 0.82)" : "rgba(32, 79, 57, 0.84)";
      const light = level.night ? "rgba(76, 113, 105, 0.42)" : "rgba(99, 139, 77, 0.48)";

      context.save();
      context.fillStyle = dark;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(WIDTH, 0);
      context.lineTo(WIDTH, 78);
      for (let index = 10; index >= 0; index -= 1) {
        const x = index * 96;
        const radius = 48 + (index % 3) * 10;
        const y = 67 + Math.sin(index * 1.6) * 12;
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
      context.lineTo(0, 0);
      context.fill();

      context.fillStyle = mid;
      context.beginPath();
      context.moveTo(0, 96);
      context.bezierCurveTo(146, 74, 246, 121, 368, 89);
      context.bezierCurveTo(540, 44, 646, 114, 786, 82);
      context.bezierCurveTo(866, 63, 916, 82, WIDTH, 69);
      context.lineTo(WIDTH, 155);
      context.lineTo(0, 155);
      context.closePath();
      context.fill();

      context.fillStyle = light;
      for (let index = 0; index < 18; index += 1) {
        const x = -26 + index * 61;
        const wind = this.getWindAt(elapsedTime, x);
        const y = 118 + Math.sin(index * 1.7) * 18 + wind * 2.6;
        context.beginPath();
        context.ellipse(x, y, 34 + (index % 4) * 7, 15 + (index % 3) * 4, -0.2, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    drawGardenMist(level, elapsedTime) {
      const context = this.context;
      context.save();
      context.globalCompositeOperation = "screen";
      for (let index = 0; index < 4; index += 1) {
        const drift = Math.sin(elapsedTime * 0.16 + index * 1.9) * 34;
        const x = 170 + index * 220 + drift;
        const y = 292 + Math.sin(index * 2.2) * 22;
        const mist = context.createRadialGradient(x, y, 0, x, y, 118);
        mist.addColorStop(0, level.night ? "rgba(135, 188, 186, 0.09)" : "rgba(238, 226, 165, 0.10)");
        mist.addColorStop(1, "rgba(255, 255, 255, 0)");
        context.fillStyle = mist;
        context.fillRect(x - 120, y - 48, 240, 96);
      }
      context.restore();
    }

    drawHills(level) {
      const context = this.context;
      context.fillStyle = level.night ? "rgba(35, 54, 72, 0.74)" : "rgba(64, 101, 82, 0.62)";
      context.beginPath();
      context.moveTo(0, 315);
      context.bezierCurveTo(150, 236, 218, 278, 356, 300);
      context.bezierCurveTo(507, 320, 572, 240, 731, 278);
      context.bezierCurveTo(824, 301, 886, 258, 960, 274);
      context.lineTo(960, 430);
      context.lineTo(0, 430);
      context.closePath();
      context.fill();

      context.fillStyle = level.night ? "rgba(31, 52, 65, 0.64)" : "rgba(48, 82, 68, 0.52)";
      context.beginPath();
      context.moveTo(0, 345);
      context.bezierCurveTo(131, 299, 227, 331, 359, 326);
      context.bezierCurveTo(537, 319, 623, 292, 779, 333);
      context.bezierCurveTo(862, 354, 919, 322, 960, 329);
      context.lineTo(960, 454);
      context.lineTo(0, 454);
      context.closePath();
      context.fill();
    }

    drawSun(source, color, isMoon) {
      const context = this.context;
      context.save();
      context.shadowColor = color;
      context.shadowBlur = isMoon ? 38 : 54;
      context.fillStyle = isMoon ? "rgba(220, 240, 225, 0.95)" : color;
      context.beginPath();
      context.arc(source.x, source.y, isMoon ? 22 : 29, 0, Math.PI * 2);
      context.fill();
      if (isMoon) {
        context.shadowBlur = 0;
        context.fillStyle = "#303f5a";
        context.beginPath();
        context.arc(source.x + 10, source.y - 7, 20, 0, Math.PI * 2);
        context.fill();
      } else {
        context.globalAlpha = 0.22;
        context.strokeStyle = color;
        context.lineWidth = 1;
        context.beginPath();
        context.arc(source.x, source.y, 42, 0, Math.PI * 2);
        context.stroke();
      }
      context.restore();
    }

    drawSunParticles(source, color, elapsedTime) {
      const context = this.context;
      context.save();
      for (let index = 0; index < 12; index += 1) {
        const phase = elapsedTime * (0.28 + (index % 4) * 0.035) + index * 0.53;
        const orbit = 35 + (index % 4) * 11;
        const x = source.x + Math.cos(phase) * orbit;
        const y = source.y + Math.sin(phase * 0.83) * orbit * 0.54;
        const radius = 0.8 + (index % 3) * 0.45;
        context.globalAlpha = 0.25 + (Math.sin(phase * 2) + 1) * 0.22;
        context.fillStyle = index % 3 === 0 ? "#fff6cf" : color;
        context.shadowColor = color;
        context.shadowBlur = 7;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    drawDistantGarden(level, elapsedTime) {
      const context = this.context;
      context.save();
      context.strokeStyle = level.night ? "rgba(24, 39, 43, 0.86)" : "rgba(40, 62, 46, 0.82)";
      context.lineWidth = 13;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(0, 222);
      context.bezierCurveTo(112, 172, 135, 203, 202, 177);
      context.moveTo(960, 211);
      context.bezierCurveTo(858, 174, 837, 205, 775, 176);
      context.stroke();
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(116, 196);
      context.lineTo(87, 161);
      context.moveTo(165, 190);
      context.lineTo(197, 149);
      context.moveTo(850, 195);
      context.lineTo(824, 153);
      context.moveTo(808, 190);
      context.lineTo(785, 160);
      context.stroke();
      context.restore();

      for (let index = 0; index < 8; index += 1) {
        const x = 70 + index * 116;
        const y = 323 + Math.sin(index * 2.4) * 15;
        const radius = 31 + (index % 3) * 8;
        context.fillStyle = level.foliage[(index + 1) % level.foliage.length];
        context.beginPath();
        context.ellipse(x, y, radius, radius * 0.57, 0, 0, Math.PI * 2);
        context.fill();
      }

      const glintX = 134 + ((elapsedTime * 9) % 700);
      const glintY = 244 + Math.sin(elapsedTime * 0.55) * 21;
      const glint = context.createRadialGradient(glintX, glintY, 1, glintX, glintY, 38);
      glint.addColorStop(0, level.night ? "rgba(188, 231, 234, 0.2)" : "rgba(255, 237, 174, 0.22)");
      glint.addColorStop(1, "rgba(255, 255, 220, 0)");
      context.fillStyle = glint;
      context.fillRect(glintX - 40, glintY - 40, 80, 80);
    }

    drawCanopyObstacles(level, elapsedTime) {
      const context = this.context;
      const pruned = state.prunedCanopies[state.currentLevel];
      level.canopySurfaces?.forEach((surface, index) => {
        if (pruned.has(surface.id) || !surface.prunable) {
          return;
        }
        const sway = Math.sin(elapsedTime * 0.7 + index) * 1.5;
        context.save();
        context.translate(0, sway);
        context.lineCap = "round";
        context.strokeStyle = "rgba(16, 30, 25, 0.55)";
        context.lineWidth = surface.type === "bumper" ? 13 : 11;
        context.beginPath();
        context.moveTo(surface.start.x, surface.start.y);
        context.lineTo(surface.end.x, surface.end.y);
        context.stroke();
        context.strokeStyle = surface.type === "bumper" ? "#b39b60" : "#614936";
        context.lineWidth = surface.type === "bumper" ? 7 : 8;
        context.beginPath();
        context.moveTo(surface.start.x, surface.start.y);
        context.lineTo(surface.end.x, surface.end.y);
        context.stroke();
        if (surface.type === "bumper") {
          context.strokeStyle = "rgba(247, 230, 171, 0.68)";
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(surface.start.x, surface.start.y - 2);
          context.lineTo(surface.end.x, surface.end.y - 2);
          context.stroke();
        }
        context.fillStyle = level.foliage[(index + 1) % level.foliage.length];
        [surface.start, surface.end].forEach((point, pointIndex) => {
          context.beginPath();
          context.ellipse(
            point.x + (pointIndex ? 5 : -5),
            point.y - 5,
            16 + (index % 3) * 3,
            8,
            pointIndex ? 0.25 : -0.25,
            0,
            Math.PI * 2,
          );
          context.fill();
        });
        context.restore();
      });
    }

    drawPruneBursts(elapsedTime, accent) {
      const context = this.context;
      state.pruneBursts = state.pruneBursts.filter((burst) => elapsedTime - burst.startedAt < 0.9);
      state.pruneBursts.forEach((burst) => {
        const age = elapsedTime - burst.startedAt;
        const progress = Math.max(0, Math.min(1, age / 0.9));
        const easeOut = 1 - (1 - progress) ** 3;
        const arc = Math.sin(progress * Math.PI) * 9;
        context.save();
        context.globalAlpha = (1 - progress) * (1 - progress * 0.18);
        for (let index = 0; index < 8; index += 1) {
          const angle = index * Math.PI / 4 + burst.seed;
          const distance = 8 + easeOut * 28;
          const x = burst.x + Math.cos(angle) * distance;
          const y = burst.y + Math.sin(angle) * distance - arc - progress * 9;
          context.fillStyle = index % 2 ? accent : "#b9d47e";
          context.beginPath();
          context.ellipse(
            x,
            y,
            3.5 * (1 - progress * 0.3),
            1.7 * (1 - progress * 0.2),
            angle + progress * 2.4,
            0,
            Math.PI * 2,
          );
          context.fill();
        }
        context.globalAlpha *= 0.72;
        context.strokeStyle = accent;
        context.lineWidth = 2;
        context.beginPath();
        context.arc(burst.x, burst.y, 7 + easeOut * 17, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      });
    }

    drawBumperWalls(level, elapsedTime, accent) {
      const context = this.context;
      level.bumperWalls.forEach((wall, index) => {
        let gradient = this.wallGradients.get(wall);
        if (!gradient) {
          gradient = context.createLinearGradient(wall.start.x, wall.start.y, wall.end.x, wall.end.y);
          gradient.addColorStop(0, "#78847a");
          gradient.addColorStop(0.48, accent);
          gradient.addColorStop(1, "#66746f");
          this.wallGradients.set(wall, gradient);
        }

        context.save();
        context.lineCap = "round";
        context.shadowColor = accent;
        context.shadowBlur = 10;
        context.strokeStyle = "rgba(12, 24, 25, 0.86)";
        context.lineWidth = 12;
        context.beginPath();
        context.moveTo(wall.start.x, wall.start.y);
        context.lineTo(wall.end.x, wall.end.y);
        context.stroke();
        context.strokeStyle = gradient;
        context.lineWidth = 7;
        context.stroke();
        context.shadowBlur = 0;
        context.strokeStyle = "rgba(255, 255, 235, 0.72)";
        context.lineWidth = 1.2;
        context.beginPath();
        context.moveTo(wall.start.x, wall.start.y);
        context.lineTo(wall.end.x, wall.end.y);
        context.stroke();

        const shimmer = (elapsedTime * 0.38 + index * 0.31) % 1;
        const glintX = wall.start.x + (wall.end.x - wall.start.x) * shimmer;
        const glintY = wall.start.y + (wall.end.y - wall.start.y) * shimmer;
        context.fillStyle = "#fff6ca";
        context.globalAlpha = 0.35 + Math.sin(elapsedTime * 3 + index) * 0.15;
        context.beginPath();
        context.arc(glintX, glintY, 2, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });
    }

    drawBeamBlockers(level) {
      const context = this.context;
      level.beamBlockers.forEach((blocker) => {
        context.save();
        context.lineCap = "round";
        context.strokeStyle = "rgba(25, 30, 27, 0.94)";
        context.lineWidth = 13;
        context.beginPath();
        context.moveTo(blocker.start.x, blocker.start.y);
        context.lineTo(blocker.end.x, blocker.end.y);
        context.stroke();
        context.strokeStyle = "#79583b";
        context.lineWidth = 8;
        context.stroke();
        context.strokeStyle = "rgba(207, 165, 105, 0.46)";
        context.lineWidth = 2;
        context.stroke();
        context.restore();
      });
    }

    drawReflectiveObjectMarkers(level, elapsedTime, accent) {
      const context = this.context;
      level.bumperWalls.forEach((wall, index) => {
        const shimmer = (elapsedTime * 0.25 + index * 0.17) % 1;
        const start = wall.start;
        const end = wall.end;
        const markerX = start.x + (end.x - start.x) * shimmer;
        const markerY = start.y + (end.y - start.y) * shimmer;
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        context.save();
        context.translate(markerX, markerY);
        context.rotate(angle);
        context.globalAlpha = 0.35 + Math.sin(elapsedTime * 4 + index) * 0.1;
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(-7, -5);
        context.lineTo(7, -5);
        context.moveTo(-7, 5);
        context.lineTo(7, 5);
        context.stroke();
        context.restore();

        context.save();
        context.fillStyle = "#d9c98e";
        context.strokeStyle = "rgba(25, 38, 35, 0.9)";
        context.lineWidth = 1.5;
        [start, end].forEach((point) => {
          context.beginPath();
          context.arc(point.x, point.y, 4.5, 0, Math.PI * 2);
          context.fill();
          context.stroke();
        });
        context.restore();
      });
    }

    drawTargetBeds(receivers, progress, elapsedTime, accent) {
      const context = this.context;
      receivers.forEach((receiver, index) => {
        const status = progress[index];
        const charge = status ? status.charge : 0;
        const activated = status ? status.activated : false;
        const pulse = 0.5 + Math.sin(elapsedTime * 2.2 + index) * 0.12;
        context.save();
        context.translate(receiver.x, receiver.y);
        context.globalAlpha = activated ? 0.42 : 0.2 + charge * 0.001;
        context.fillStyle = accent;
        context.shadowColor = accent;
        context.shadowBlur = activated ? 18 : 9;
        context.beginPath();
        context.ellipse(0, 0, receiver.radius + 14 + pulse * 3, receiver.radius * 0.55, 0, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
        context.globalAlpha = 0.45 + charge * 0.003;
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.setLineDash([3, 5]);
        context.beginPath();
        context.arc(0, 0, receiver.radius + 10 + pulse * 2, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
        context.restore();
      });
    }

    drawBeam(scene, elapsedTime) {
      const context = this.context;
      context.save();
      context.beginPath();
      context.rect(0, 0, WIDTH, HEIGHT);
      context.clip();
      context.lineCap = "round";

      scene.segments.forEach((segment, index) => {
        const hasBounced = segment.bumperBounces > 0;
        context.beginPath();
        context.moveTo(segment.start.x, segment.start.y);
        context.lineTo(segment.end.x, segment.end.y);
        context.strokeStyle = scene.beamColor;
        context.globalAlpha = hasBounced ? (scene.aligned ? 1 : 0.86) : 0.64;
        context.lineWidth = hasBounced ? (scene.aligned ? 3 : 2.5) : 1.8;
        context.shadowColor = scene.beamColor;
        context.shadowBlur = hasBounced ? (scene.aligned ? 20 : 13) : 8;
        context.stroke();

        context.shadowBlur = 0;
        context.globalAlpha *= hasBounced ? 0.9 : 0.55;
        context.strokeStyle = "#fff4c4";
        context.lineWidth = 0.8;
        context.stroke();

        for (let particle = 0; particle < 2; particle += 1) {
          const progress = (elapsedTime * 0.32 + index * 0.37 + particle * 0.47) % 1;
          const particleX = segment.start.x + (segment.end.x - segment.start.x) * progress;
          const particleY = segment.start.y + (segment.end.y - segment.start.y) * progress;
          context.globalAlpha = particle === 0 ? 0.62 : 0.34;
          context.fillStyle = "#fff8d7";
          context.shadowColor = scene.beamColor;
          context.shadowBlur = 12;
          context.beginPath();
          context.arc(particleX, particleY, hasBounced ? 2 : 1.4, 0, Math.PI * 2);
          context.fill();
        }
      });
      context.restore();
    }

    drawRoutingPaths(scene, elapsedTime, accent) {
      const context = this.context;
      scene.routes.forEach((route, index) => {
        if (!route.reached || !route.point) {
          return;
        }
        const pulse = 0.45 + (Math.sin(elapsedTime * 5 + index) + 1) * 0.18;
        context.save();
        context.globalAlpha = pulse;
        context.strokeStyle = accent;
        context.lineWidth = 1.2;
        context.setLineDash([2, 5]);
        context.beginPath();
        context.arc(route.point.x, route.point.y, 20 + pulse * 6, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
        context.fillStyle = "#fff4be";
        context.beginPath();
        context.arc(route.point.x, route.point.y, 2.2, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });
    }

    drawWallImpacts(scene, elapsedTime, accent) {
      const context = this.context;
      scene.reflections.forEach((reflection, index) => {
        if (reflection.type !== "bumper") {
          return;
        }
        const pulse = (Math.sin(elapsedTime * 8 + index * 1.7) + 1) * 0.5;
        const { x, y } = reflection.point;
        context.save();
        context.globalAlpha = 0.22 + pulse * 0.25;
        context.fillStyle = accent;
        context.shadowColor = accent;
        context.shadowBlur = 12;
        context.beginPath();
        context.arc(x, y, 4 + pulse * 2, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 0.65 + pulse * 0.3;
        context.shadowBlur = 0;
        context.strokeStyle = "#fff7d4";
        context.lineWidth = 1;
        context.beginPath();
        context.arc(x, y, 2 + pulse * 1.5, 0, Math.PI * 2);
        context.stroke();
        context.strokeStyle = "#fff4b6";
        context.lineWidth = 1;
        for (let spark = 0; spark < 4; spark += 1) {
          const angle = elapsedTime * 2.2 + spark * Math.PI / 2 + index;
          const inner = 5 + pulse;
          const outer = 8 + pulse * 3;
          context.beginPath();
          context.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
          context.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
          context.stroke();
        }
        context.restore();
      });
      scene.blockerImpacts.forEach((impact, index) => {
        const pulse = (Math.sin(elapsedTime * 6 + index) + 1) * 0.5;
        context.save();
        context.globalAlpha = 0.18 + pulse * 0.2;
        context.fillStyle = "#c5d5c4";
        context.shadowColor = "#e9f1d8";
        context.shadowBlur = 9;
        context.beginPath();
        context.arc(impact.point.x, impact.point.y, 3 + pulse, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });
    }

    drawMirrorReflection(scene, elapsedTime, accent) {
      const reflection = scene.mirrorReflection;
      if (!reflection) {
        return;
      }
      const context = this.context;
      const pulse = 0.7 + Math.sin(elapsedTime * 6) * 0.2;
      const point = reflection.point;
      const normal = reflection.normal;
      const outgoing = reflection.outgoing;
      context.save();
      context.globalAlpha = 0.6 + pulse * 0.25;
      context.fillStyle = "#fff4be";
      context.shadowColor = accent;
      context.shadowBlur = 14;
      context.beginPath();
      context.arc(point.x, point.y, 3 + pulse, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;

      const ripple = (elapsedTime * 0.72) % 1;
      context.globalAlpha = (1 - ripple) * 0.52;
      context.strokeStyle = accent;
      context.lineWidth = 1.2;
      context.beginPath();
      context.arc(point.x, point.y, 4 + ripple * 22, 0, Math.PI * 2);
      context.stroke();

      context.globalAlpha = 0.34;
      context.strokeStyle = "#fff1bd";
      context.lineWidth = 1;
      context.setLineDash([3, 4]);
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(point.x + normal.x * 24, point.y + normal.y * 24);
      context.stroke();
      context.setLineDash([]);

      context.globalAlpha = 0.82;
      context.strokeStyle = accent;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(point.x + outgoing.x * 31, point.y + outgoing.y * 31);
      context.stroke();
      context.fillStyle = accent;
      context.beginPath();
      context.arc(point.x + outgoing.x * 31, point.y + outgoing.y * 31, 2, 0, Math.PI * 2);
      context.fill();

      const glintTravel = (elapsedTime * 0.55) % 1;
      const glintDistance = 7 + glintTravel * 30;
      context.globalAlpha = 1 - glintTravel;
      context.fillStyle = "#fff8d8";
      context.shadowColor = accent;
      context.shadowBlur = 8;
      context.beginPath();
      context.ellipse(
        point.x + outgoing.x * glintDistance,
        point.y + outgoing.y * glintDistance,
        3.5,
        1.2,
        Math.atan2(outgoing.y, outgoing.x),
        0,
        Math.PI * 2,
      );
      context.fill();
      context.restore();
    }

    drawReflectionGuides(scene, accent) {
      const context = this.context;
      scene.reflections.forEach((reflection) => {
        if (reflection.surfaceIndex === 0) {
          return;
        }
        const { point, normal, outgoing } = reflection;
        context.save();
        context.globalAlpha = 0.34;
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.setLineDash([2, 4]);
        context.beginPath();
        context.moveTo(point.x - normal.x * 16, point.y - normal.y * 16);
        context.lineTo(point.x + normal.x * 16, point.y + normal.y * 16);
        context.stroke();
        context.setLineDash([]);
        context.globalAlpha = 0.6;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(point.x + outgoing.x * 18, point.y + outgoing.y * 18);
        context.stroke();
        context.restore();
      });
    }

    drawReceivers(receivers, progress, scene, elapsedTime, accent) {
      const context = this.context;
      receivers.forEach((receiver) => {
        const status = progress.find((node) => node.id === receiver.id);
        const charge = status ? status.charge : 0;
        const requiredCharge = status ? status.requiredCharge : receiver.requiredCharge ?? 100;
        const activated = status ? status.activated : false;
        const route = scene.routes.find((entry) => entry.id === receiver.id);
        const hit = Boolean(route && route.reached);
        const pulse = activated
          ? 0.76 + Math.sin((elapsedTime - status.activatedAt) * 4) * 0.18
          : 0.4 + charge * 0.004;
        const color = activated || hit ? accent : "#aab9a4";

        context.save();
        context.translate(receiver.x, receiver.y);
        context.globalAlpha = 0.78;
        context.fillStyle = "rgba(16, 29, 31, 0.8)";
        context.beginPath();
        context.arc(0, 0, receiver.radius + 3, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = "rgba(206, 214, 174, 0.42)";
        context.lineWidth = 1.5;
        context.beginPath();
        context.arc(0, 0, receiver.radius, 0, Math.PI * 2);
        context.stroke();

        if (charge > 0) {
          context.strokeStyle = color;
          context.lineWidth = 3;
          context.shadowColor = color;
          context.shadowBlur = 9 + pulse * 7;
          context.beginPath();
          context.arc(0, 0, receiver.radius + 4, -Math.PI / 2, -Math.PI / 2 + (charge / requiredCharge) * Math.PI * 2);
          context.stroke();
        }

        context.shadowColor = hit || activated ? color : "transparent";
        context.shadowBlur = activated ? 17 : hit ? 12 : 0;
        context.fillStyle = `rgba(169, 210, 183, ${0.18 + charge * 0.004})`;
        context.beginPath();
        context.arc(0, 0, receiver.radius * 0.56, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = color;
        context.lineWidth = 1.4;
        context.beginPath();
        context.arc(0, 0, receiver.radius * 0.35, 0, Math.PI * 2);
        context.stroke();
        context.beginPath();
        context.moveTo(-4, 0);
        context.lineTo(4, 0);
        context.moveTo(0, -4);
        context.lineTo(0, 4);
        context.stroke();

        context.shadowBlur = 0;
        context.fillStyle = activated ? accent : "#e4e9d4";
        context.font = "10px Trebuchet MS, sans-serif";
        context.textAlign = "center";
        context.fillText(
          activated ? "GROWN" : hit ? "LINKED" : `${Math.floor((charge / requiredCharge) * 100)}%`,
          0,
          receiver.radius + 16,
        );
        context.restore();
      });
    }

    drawReceiverParticles(receivers, progress, elapsedTime, accent) {
      const context = this.context;
      receivers.forEach((receiver, receiverIndex) => {
        const status = progress[receiverIndex];
        if (!status || status.activatedAt === null) {
          return;
        }

        const age = elapsedTime - status.activatedAt;
        const lifetime = 2.8;
        if (age < 0 || age >= lifetime) {
          return;
        }
        const fade = 1 - age / lifetime;
        context.save();
        for (let particle = 0; particle < 20; particle += 1) {
          const angle = particle * 2.399 + receiverIndex * 0.7;
          const speed = 24 + (particle % 5) * 7;
          const distance = age * speed;
          const x = receiver.x + Math.cos(angle + age * 0.18) * distance;
          const y = receiver.y + Math.sin(angle) * distance - age * age * (14 + particle % 4 * 3);
          const radius = 1.1 + (particle % 3) * 0.65;
          context.globalAlpha = fade * (0.45 + (particle % 4) * 0.12);
          context.fillStyle = particle % 5 === 0 ? "#fff2be" : accent;
          context.beginPath();
          context.ellipse(
            x,
            y,
            radius * (particle % 2 ? 1.8 : 1),
            radius * 0.65,
            angle + age,
            0,
            Math.PI * 2,
          );
          context.fill();
        }
        context.restore();
      });
    }

    drawCollisionDebug(debugData, level) {
      const context = this.context;
      context.save();
      context.lineWidth = 1.5;
      context.setLineDash([5, 3]);
      context.strokeStyle = "#ff53d8";
      const vehicle = debugData.vehicleBounds;
      context.strokeRect(vehicle.x, vehicle.y, vehicle.width, vehicle.height);

      debugData.colliders.forEach((collider) => {
        context.strokeStyle = collider.category === "hazard" ? "#ff554f" : "#54e8ff";
        context.beginPath();
        if (collider.type === "circle") {
          context.arc(collider.x, collider.y, collider.radius, 0, Math.PI * 2);
          context.stroke();
        } else {
          context.strokeRect(collider.x, collider.y, collider.width, collider.height);
        }
      });

      debugData.hazards.forEach((hazard) => {
        context.strokeStyle = hazard.state === "active" ? "#ff554f" : "#ffc95c";
        context.beginPath();
        context.arc(hazard.x, hazard.y, hazard.currentRadius, 0, Math.PI * 2);
        context.stroke();
      });
      level.bumperWalls.forEach((wall) => {
        context.strokeStyle = "#ffe95d";
        context.beginPath();
        context.moveTo(wall.start.x, wall.start.y);
        context.lineTo(wall.end.x, wall.end.y);
        context.stroke();
      });
      level.beamBlockers.forEach((blocker) => {
        context.strokeStyle = "#ff8c56";
        context.beginPath();
        context.moveTo(blocker.start.x, blocker.start.y);
        context.lineTo(blocker.end.x, blocker.end.y);
        context.stroke();
      });
      context.restore();
    }

    drawTerraces(level) {
      const context = this.context;
      const color = level.night ? "#293a39" : "#374b39";
      context.fillStyle = level.night ? "#192a2e" : "#26382f";
      context.fillRect(0, 526, WIDTH, HEIGHT - 526);

      this.drawTerrace({ x: 38, y: 357, width: 312, height: 39, color });
      this.drawTerrace({ x: 686, y: 349, width: 236, height: 43, color });
      this.drawTerrace({ x: 413, y: 405, width: 288, height: 36, color });
      this.drawTerrace({ x: 38, y: 480, width: 884, height: 58, color });

      context.fillStyle = level.night ? "#4c6352" : "#708357";
      context.fillRect(46, 472, 868, 8);
      context.fillStyle = level.night ? "rgba(190, 208, 155, 0.17)" : "rgba(228, 220, 158, 0.3)";
      context.fillRect(47, 472, 866, 2);
    }

    drawTerrace(terrace) {
      const context = this.context;
      const { x, y, width, height, color } = terrace;
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(x, y + 9);
      context.quadraticCurveTo(x, y, x + 12, y);
      context.lineTo(x + width - 12, y);
      context.quadraticCurveTo(x + width, y, x + width, y + 10);
      context.lineTo(x + width, y + height - 12);
      context.quadraticCurveTo(x + width, y + height, x + width - 12, y + height);
      context.lineTo(x + 12, y + height);
      context.quadraticCurveTo(x, y + height, x, y + height - 12);
      context.closePath();
      context.fill();

      context.fillStyle = "#493b32";
      context.fillRect(x + 8, y + 13, width - 16, height - 15);
      context.fillStyle = "#644c39";
      context.fillRect(x + 10, y + 18, width - 20, 4);
      context.fillStyle = "#566a46";
      context.beginPath();
      context.moveTo(x, y + 11);
      context.quadraticCurveTo(x + 2, y + 2, x + 14, y + 3);
      context.lineTo(x + width - 18, y + 3);
      context.quadraticCurveTo(x + width - 4, y + 3, x + width, y + 14);
      context.lineTo(x + width, y + 18);
      context.quadraticCurveTo(x + width * 0.68, y + 14, x + width * 0.46, y + 19);
      context.quadraticCurveTo(x + width * 0.19, y + 23, x, y + 16);
      context.closePath();
      context.fill();

      context.fillStyle = "rgba(179, 190, 118, 0.55)";
      for (let index = 0; index < Math.floor(width / 47); index += 1) {
        const patchX = x + 20 + index * 43;
        context.beginPath();
        context.ellipse(patchX, y + 7 + (index % 2) * 5, 9 + (index % 3) * 2, 2.5, 0, 0, Math.PI * 2);
        context.fill();
      }
    }

    drawGardenShadows(level, source, elapsedTime) {
      const context = this.context;
      context.save();
      context.fillStyle = level.night
        ? "rgba(5, 12, 24, 0.22)"
        : "rgba(9, 20, 15, 0.2)";

      BONSAI_TREES.forEach((tree, index) => {
        const sunOffset = Math.max(-92, Math.min(92, (tree.x - source.x) * 0.16));
        const windSway = this.getWindAt(elapsedTime, tree.x + index * 73) * 2.5;
        const shadowX = tree.x + sunOffset + windSway;
        const shadowY = tree.y + 2;
        context.beginPath();
        context.ellipse(shadowX, shadowY, 66 * tree.scale, 8 * tree.scale, 0, 0, Math.PI * 2);
        context.fill();

        BONSAI_PADS.forEach((pad) => {
          const spread = pad.x * tree.scale * 0.72;
          const depth = pad.y < -82 ? -1 : 1;
          context.beginPath();
          context.ellipse(
            shadowX + spread,
            shadowY + depth * 2,
            pad.rx * tree.scale * 0.62,
            pad.ry * tree.scale * 0.38,
            0,
            0,
            Math.PI * 2,
          );
          context.fill();
        });
      });

      context.restore();
    }

    drawBonsai(level, tree, elapsedTime) {
      const context = this.context;
      context.save();
      context.translate(tree.x, tree.y);
      context.scale(tree.scale, tree.scale);
      context.lineCap = "round";
      context.lineJoin = "round";

      context.fillStyle = "rgba(11, 20, 18, 0.2)";
      context.beginPath();
      context.ellipse(0, 1, 63, 8, 0, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = "#624432";
      context.lineWidth = 10;
      context.beginPath();
      context.moveTo(0, 0);
      context.bezierCurveTo(-8, -23, 8, -44, tree.lean * 4, -78);
      context.stroke();

      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(-2, -33);
      context.bezierCurveTo(-24, -45, -32, -58, -43, -73);
      context.moveTo(2, -49);
      context.bezierCurveTo(24, -58, 31, -71, 37, -87);
      context.moveTo(0, -66);
      context.bezierCurveTo(-2, -80, 8, -91, 13, -101);
      context.stroke();

      BONSAI_PADS.forEach((pad, index) => {
        const wind = this.getWindAt(elapsedTime, tree.x + pad.x);
        const sway = wind * 1.4;
        const lift = Math.abs(wind) * 0.7;
        context.save();
        context.translate(sway, lift);
        context.fillStyle = level.foliage[index % level.foliage.length];
        context.beginPath();
        context.ellipse(pad.x, pad.y, pad.rx, pad.ry, index % 2 ? -0.08 : 0.08, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = level.night ? "rgba(190, 211, 172, 0.14)" : "rgba(224, 225, 160, 0.23)";
        context.lineWidth = 1;
        context.beginPath();
        context.ellipse(pad.x - 3, pad.y - 5, pad.rx * 0.7, 3, 0, Math.PI, Math.PI * 2);
        context.stroke();
        context.restore();
      });

      context.restore();
    }

    drawGardenDetails(level, elapsedTime) {
      const context = this.context;
      GARDEN_STONES.forEach((stone, index) => {
        let gradient = this.stoneGradients.get(stone);
        if (!gradient) {
          gradient = context.createLinearGradient(stone.x, stone.y - stone.ry, stone.x, stone.y + stone.ry);
          gradient.addColorStop(0, index % 2 ? "#a29b7f" : "#8e927f");
          gradient.addColorStop(1, "#515c53");
          this.stoneGradients.set(stone, gradient);
        }
        context.fillStyle = gradient;
        context.beginPath();
        context.ellipse(stone.x, stone.y, stone.rx, stone.ry, (index % 3 - 1) * 0.12, Math.PI, Math.PI * 2);
        context.lineTo(stone.x + stone.rx, stone.y);
        context.ellipse(stone.x, stone.y, stone.rx, stone.ry, (index % 3 - 1) * 0.12, 0, Math.PI);
        context.closePath();
        context.fill();
        context.strokeStyle = "rgba(224, 220, 190, 0.25)";
        context.lineWidth = 1;
        context.beginPath();
        context.ellipse(stone.x - stone.rx * 0.12, stone.y - stone.ry * 0.3, stone.rx * 0.48, 1.5, -0.12, Math.PI, Math.PI * 2);
        context.stroke();
      });

      for (let index = 0; index < 25; index += 1) {
        const x = 57 + ((index * 137) % 842);
        const y = index % 2 === 0 ? 475 : 518;
        const size = 1.4 + (index % 3);
        context.fillStyle = index % 2 ? "rgba(203, 178, 126, 0.52)" : "rgba(147, 158, 109, 0.48)";
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      }

      GARDEN_PLANTS.forEach((plant, index) => {
        const sway = this.getWindAt(elapsedTime, plant.x + index * 29) * 2.5;
        context.strokeStyle = level.foliage[index % level.foliage.length];
        context.lineWidth = 2;
        for (let blade = -1; blade <= 1; blade += 1) {
          context.beginPath();
          context.moveTo(plant.x, plant.y);
          context.quadraticCurveTo(plant.x + blade * 5 + sway, plant.y - 9, plant.x + blade * 9 + sway, plant.y - 18 - Math.abs(blade) * 2);
          context.stroke();
        }
        context.fillStyle = level.night ? "rgba(181, 222, 179, 0.52)" : "rgba(217, 220, 153, 0.56)";
        context.beginPath();
        context.arc(plant.x, plant.y - 18, 1.5, 0, Math.PI * 2);
        context.fill();
      });

      context.strokeStyle = level.night ? "rgba(172, 194, 154, 0.23)" : "rgba(224, 208, 148, 0.24)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(58, 452);
      context.bezierCurveTo(249, 443, 353, 457, 477, 447);
      context.bezierCurveTo(625, 436, 730, 454, 899, 443);
      context.stroke();
    }

    drawGardenLanterns(level, elapsedTime) {
      const context = this.context;
      const lanterns = [
        { x: 91, y: 357, scale: 0.78, phase: 0 },
        { x: 881, y: 349, scale: 0.84, phase: 1.7 },
      ];
      const stone = level.night ? "#65756d" : "#887c61";
      const stoneLight = level.night ? "#a3b2a1" : "#b8a77c";
      const stoneShade = level.night ? "#344944" : "#554b3c";

      lanterns.forEach((lantern) => {
        const flicker = 0.82 + Math.sin(elapsedTime * 2.1 + lantern.phase) * 0.08;
        const glow = context.createRadialGradient(
          lantern.x,
          lantern.y - 42 * lantern.scale,
          2,
          lantern.x,
          lantern.y - 42 * lantern.scale,
          42 * lantern.scale,
        );
        glow.addColorStop(
          0,
          level.night
            ? `rgba(182, 232, 214, ${0.19 * flicker})`
            : `rgba(255, 224, 153, ${0.2 * flicker})`,
        );
        glow.addColorStop(1, "rgba(255, 224, 153, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(lantern.x, lantern.y - 42 * lantern.scale, 42 * lantern.scale, 0, Math.PI * 2);
        context.fill();

        context.save();
        context.translate(lantern.x, lantern.y);
        context.scale(lantern.scale, lantern.scale);
        context.fillStyle = "rgba(8, 17, 15, 0.24)";
        context.beginPath();
        context.ellipse(0, 3, 19, 4, 0, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = stoneShade;
        context.fillRect(-11, -4, 22, 4);
        context.fillStyle = stone;
        context.beginPath();
        context.moveTo(-9, -4);
        context.lineTo(-7, -9);
        context.lineTo(7, -9);
        context.lineTo(9, -4);
        context.closePath();
        context.fill();
        context.fillStyle = stoneLight;
        context.fillRect(-3, -29, 6, 20);
        context.fillStyle = stone;
        context.fillRect(-8, -39, 16, 11);

        context.fillStyle = level.night
          ? `rgba(199, 240, 218, ${0.8 * flicker})`
          : `rgba(255, 224, 153, ${0.86 * flicker})`;
        context.fillRect(-4, -36, 8, 6);
        context.fillStyle = stoneShade;
        context.beginPath();
        context.moveTo(-14, -39);
        context.lineTo(-10, -45);
        context.lineTo(10, -45);
        context.lineTo(14, -39);
        context.lineTo(0, -37);
        context.closePath();
        context.fill();
        context.fillStyle = stoneLight;
        context.beginPath();
        context.moveTo(-16, -45);
        context.lineTo(-12, -51);
        context.lineTo(12, -51);
        context.lineTo(16, -45);
        context.closePath();
        context.fill();
        context.fillStyle = stone;
        context.beginPath();
        context.moveTo(-8, -51);
        context.lineTo(0, -58);
        context.lineTo(8, -51);
        context.closePath();
        context.fill();
        context.strokeStyle = level.night
          ? "rgba(208, 229, 200, 0.34)"
          : "rgba(245, 231, 183, 0.4)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(-10, -50);
        context.lineTo(10, -50);
        context.stroke();
        context.restore();
      });
    }

    drawForegroundFoliage(level, elapsedTime) {
      const context = this.context;
      context.save();
      context.lineCap = "round";

      const tufts = [
        [26, 536, 1.15], [82, 548, 0.84], [238, 552, 0.74], [314, 545, 0.92],
        [686, 548, 0.8], [758, 541, 1.08], [878, 547, 0.88], [936, 532, 1.2],
      ];
      tufts.forEach(([x, y, scale], index) => {
        const sway = this.getWindAt(elapsedTime, x + index * 41) * 4;
        context.strokeStyle = level.night ? "#263f3b" : "#31583d";
        context.lineWidth = 2.5 * scale;
        for (let blade = -2; blade <= 2; blade += 1) {
          context.beginPath();
          context.moveTo(x, y);
          context.quadraticCurveTo(
            x + blade * 8 + sway,
            y - 17 * scale,
            x + blade * 14 + sway * 1.4,
            y - (30 + Math.abs(blade) * 5) * scale,
          );
          context.stroke();
        }
      });

      const leaves = [
        [48, 166, 0.8], [92, 204, 0.6], [910, 158, 0.75], [864, 190, 0.6],
        [18, 292, 0.55], [946, 284, 0.62], [127, 522, 0.45], [830, 519, 0.48],
      ];
      leaves.forEach(([x, y, scale], index) => {
        const wind = this.getWindAt(elapsedTime, x + index * 53);
        const drift = wind * 7;
        const angle = wind * 0.18;
        context.save();
        context.translate(x + drift, y);
        context.rotate(angle);
        context.fillStyle = level.foliage[index % level.foliage.length];
        context.globalAlpha = 0.72;
        context.beginPath();
        context.moveTo(0, 0);
        context.bezierCurveTo(14 * scale, -16 * scale, 26 * scale, -8 * scale, 20 * scale, 5 * scale);
        context.bezierCurveTo(12 * scale, 12 * scale, 5 * scale, 9 * scale, 0, 0);
        context.fill();
        context.strokeStyle = "rgba(237, 223, 157, 0.28)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(2, 0);
        context.lineTo(17 * scale, -2 * scale);
        context.stroke();
        context.restore();
      });
      context.restore();
    }

    drawBranchKnots(hazards, elapsedTime, accent) {
      const context = this.context;
      hazards.forEach((hazard, index) => {
        const warning = hazard.state === "warning";
        const active = hazard.state === "active";
        const pulse = (Math.sin(elapsedTime * (active ? 9 : 3) + index) + 1) * 0.5;
        const bark = active ? "#9b513e" : "#75533a";
        context.save();
        context.translate(hazard.x, hazard.y);
        context.scale(hazard.growth, hazard.growth);

        if (warning || active) {
          context.globalAlpha = active ? 0.18 + pulse * 0.16 : 0.12 + pulse * 0.12;
          context.fillStyle = active ? "#ff7551" : "#f3ca69";
          context.beginPath();
          context.arc(0, 0, hazard.radius + 12 + pulse * 4, 0, Math.PI * 2);
          context.fill();
        }

        context.globalAlpha = 1;
        context.strokeStyle = bark;
        context.lineWidth = 7;
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(-hazard.radius, 3);
        context.bezierCurveTo(-hazard.radius * 1.25, -hazard.radius, -2, -hazard.radius * 0.8, 0, 1);
        context.bezierCurveTo(3, hazard.radius, hazard.radius * 1.1, hazard.radius * 0.9, hazard.radius, -4);
        context.stroke();

        context.strokeStyle = active ? "#e79766" : "#b28a55";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, -2, hazard.radius * 0.38, 0.2, Math.PI * 1.85);
        context.moveTo(-hazard.radius * 0.55, -3);
        context.quadraticCurveTo(-hazard.radius, -hazard.radius * 1.1, -hazard.radius * 1.15, -hazard.radius * 0.7);
        context.moveTo(hazard.radius * 0.45, 0);
        context.quadraticCurveTo(hazard.radius * 1.2, hazard.radius * 0.2, hazard.radius * 1.15, hazard.radius * 0.75);
        context.stroke();

        if (warning || active) {
          context.strokeStyle = active ? "#ff8861" : "#f3d37e";
          context.globalAlpha = 0.65 + pulse * 0.3;
          context.lineWidth = 1.5;
          context.setLineDash([3, 4]);
          context.beginPath();
          context.arc(0, 0, hazard.radius + 9 + pulse * 2, 0, Math.PI * 2);
          context.stroke();
          context.setLineDash([]);
          context.fillStyle = active ? "#ffb06e" : accent;
          context.font = "bold 12px Trebuchet MS, sans-serif";
          context.textAlign = "center";
          context.fillText(active ? "!" : "!", 0, -hazard.radius - 14);
        }
        context.restore();
      });
    }

    drawFireflies(level, elapsedTime) {
      const context = this.context;
      context.save();
      context.shadowColor = level.night ? "#c4ebcf" : "#ffe5a0";
      context.shadowBlur = 11;
      for (let index = 0; index < 11; index += 1) {
        const x = 95 + ((index * 127 + elapsedTime * (8 + index % 4)) % 780);
        const y = 282 + ((index * 61 + Math.sin(elapsedTime * 0.7 + index) * 13) % 166);
        context.globalAlpha = 0.28 + (Math.sin(elapsedTime * 2 + index * 1.7) + 1) * 0.25;
        context.fillStyle = level.night ? "#c4ebcf" : "#ffe5a0";
        context.beginPath();
        context.arc(x, y, index % 4 === 0 ? 2 : 1.4, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    drawLightDust(level, elapsedTime) {
      const context = this.context;
      context.save();
      context.globalCompositeOperation = "screen";
      context.shadowBlur = 5;
      for (let index = 0; index < 14; index += 1) {
        const phase = elapsedTime * (0.16 + (index % 3) * 0.025) + index * 1.37;
        const x = 70 + ((index * 83 + Math.sin(phase) * 28) % 820 + 820) % 820;
        const y = 218 + ((index * 47 + elapsedTime * (4 + index % 2)) % 235);
        const alpha = 0.08 + (Math.sin(phase * 2.1) + 1) * 0.07;
        context.globalAlpha = alpha;
        context.fillStyle = level.night ? "#b5d8d0" : "#f6dfa0";
        context.shadowColor = context.fillStyle;
        context.beginPath();
        context.arc(x, y, index % 4 === 0 ? 1.5 : 0.8, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    drawWindborneLeaves(level, elapsedTime) {
      const context = this.context;
      context.save();
      for (let index = 0; index < 8; index += 1) {
        const seedX = index * 139 + 27;
        const wind = this.getWindAt(elapsedTime, seedX);
        const travel = elapsedTime * (17 + index % 4 * 3 + wind * 7);
        const x = ((seedX + travel) % (WIDTH + 64) + WIDTH + 64) % (WIDTH + 64) - 32;
        const y = 185 + (index * 59) % 270 + Math.sin(elapsedTime * 0.62 + index) * 17 + wind * 6;
        const rotation = elapsedTime * (0.42 + index % 3 * 0.12) + index * 0.9;
        const size = 0.48 + index % 3 * 0.12;

        context.save();
        context.globalAlpha = level.night ? 0.46 : 0.58;
        context.translate(x, y);
        context.rotate(rotation);
        context.scale(size, size);
        context.fillStyle = level.foliage[index % level.foliage.length];
        context.beginPath();
        context.moveTo(-8, 0);
        context.bezierCurveTo(-3, -7, 7, -6, 10, 0);
        context.bezierCurveTo(5, 6, -4, 6, -8, 0);
        context.fill();
        context.strokeStyle = level.night
          ? "rgba(201, 231, 210, 0.4)"
          : "rgba(246, 224, 159, 0.4)";
        context.lineWidth = 0.8;
        context.beginPath();
        context.moveTo(-6, 0);
        context.lineTo(8, 0);
        context.stroke();
        context.restore();
      }
      context.restore();
    }

    drawVehicle(vehicle, level, elapsedTime) {
      const context = this.context;
      const model = vehicle.state;
      context.save();
      context.translate(model.position.x, model.position.y + model.suspensionOffset + model.movementBob);
      context.rotate(model.rotation);

      context.fillStyle = "rgba(10, 19, 17, 0.28)";
      context.beginPath();
      context.ellipse(0, 27, 73, 9, 0, 0, Math.PI * 2);
      context.fill();

      this.drawVehicleWheel(-43, 17, model.wheelRotation);
      this.drawVehicleWheel(43, 17, model.wheelRotation);

      context.strokeStyle = "#b49a65";
      context.lineWidth = 4;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(-44, 13);
      context.lineTo(-34, -4);
      context.lineTo(39, -4);
      context.lineTo(46, 13);
      context.stroke();

      context.fillStyle = "#25383a";
      context.strokeStyle = "#d1b877";
      context.lineWidth = 2;
      context.beginPath();
      context.roundRect(-62, -10, 124, 22, 7);
      context.fill();
      context.stroke();

      context.fillStyle = "#385451";
      context.beginPath();
      context.roundRect(-52, -17, 45, 10, 3);
      context.fill();
      context.strokeStyle = "rgba(176, 222, 209, 0.72)";
      context.lineWidth = 1;
      for (let index = 0; index < 4; index += 1) {
        const x = -44 + index * 9;
        context.beginPath();
        context.moveTo(x, -16);
        context.lineTo(x - 3, -8);
        context.stroke();
      }

      context.fillStyle = "#b98648";
      context.fillRect(-61, -2, 5, 6);
      context.fillRect(56, -2, 5, 6);
      context.fillStyle = level.accent;
      context.globalAlpha = 0.9;
      context.beginPath();
      context.arc(-58.5, 1, 1.4, 0, Math.PI * 2);
      context.arc(58.5, 1, 1.4, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;

      context.strokeStyle = "#c69b58";
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(5, -8);
      context.lineTo(13, -31);
      context.stroke();
      context.strokeStyle = "rgba(244, 224, 172, 0.7)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(5, -9);
      context.lineTo(13, -30);
      context.stroke();

      context.save();
      context.translate(model.reflectorPivot.x, model.reflectorPivot.y);
      context.rotate(model.reflectorRotation);
      if (!this.dishGradient) {
        this.dishGradient = context.createLinearGradient(0, 0, 0, 29);
        this.dishGradient.addColorStop(0, "#e5e3c9");
        this.dishGradient.addColorStop(0.45, "#9ac1ba");
        this.dishGradient.addColorStop(1, "#527c7e");
      }
      const dishGradient = this.dishGradient;
      context.fillStyle = dishGradient;
      context.strokeStyle = "#e8d59b";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-REFLECTOR_RADIUS, 0);
      context.quadraticCurveTo(0, REFLECTOR_DEPTH * 2, REFLECTOR_RADIUS, 0);
      context.quadraticCurveTo(0, (REFLECTOR_DEPTH - 6) * 2, -REFLECTOR_RADIUS, 0);
      context.closePath();
      context.fill();
      context.stroke();

      context.strokeStyle = "rgba(250, 249, 221, 0.8)";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(-36, -1);
      context.quadraticCurveTo(0, (REFLECTOR_DEPTH - 4) * 2, 36, -1);
      context.stroke();

      context.strokeStyle = "#c99b54";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(0, 5);
      context.lineTo(0, 18);
      context.stroke();
      context.fillStyle = level.accent;
      context.shadowColor = level.accent;
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(0, 17, 4, 0, Math.PI * 2);
      context.fill();
      context.restore();

      context.fillStyle = "#e0c779";
      context.strokeStyle = "#453d2d";
      context.lineWidth = 2;
      const pivotPulse = 6.5 + (Math.sin(elapsedTime * 4) + 1) * 0.6;
      context.shadowColor = level.accent;
      context.shadowBlur = 7 + Math.sin(elapsedTime * 4) * 2;
      context.beginPath();
      context.arc(model.reflectorPivot.x, model.reflectorPivot.y, pivotPulse, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.shadowBlur = 0;
      context.fillStyle = "#fff1bd";
      context.beginPath();
      context.arc(model.reflectorPivot.x, model.reflectorPivot.y, 2.2, 0, Math.PI * 2);
      context.fill();

      context.restore();
    }

    drawVehicleWheel(x, y, rotation) {
      const context = this.context;
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.fillStyle = "#182325";
      context.strokeStyle = "#bbc0aa";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(0, 0, 15, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.fillStyle = "#899485";
      context.beginPath();
      context.arc(0, 0, 8, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#e5d6a5";
      context.lineWidth = 1.5;
      for (let spoke = 0; spoke < 6; spoke += 1) {
        const angle = (spoke / 6) * Math.PI * 2;
        context.beginPath();
        context.moveTo(Math.cos(angle) * 3, Math.sin(angle) * 3);
        context.lineTo(Math.cos(angle) * 7, Math.sin(angle) * 7);
        context.stroke();
      }
      context.fillStyle = "#263739";
      context.beginPath();
      context.arc(0, 0, 2.5, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }

    drawPlayer(player) {
      const context = this.context;
      context.save();
      context.translate(player.x, player.y);
      context.fillStyle = "#e7d2a4";
      context.beginPath();
      context.ellipse(23, 30, 17, 15, 0, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.arc(23, 16, 15, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(10, 9);
      context.lineTo(12, -3);
      context.lineTo(20, 6);
      context.moveTo(26, 6);
      context.lineTo(35, -3);
      context.lineTo(36, 11);
      context.fill();
      context.fillStyle = "#24383b";
      context.beginPath();
      context.arc(18, 17, 1.8, 0, Math.PI * 2);
      context.arc(28, 17, 1.8, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  class HUD {
    constructor(context) {
      this.context = context;
      this.hitRegions = [];
      this.hitRegionCount = 0;
    }

    renderGameplay(
      level,
      levelIndex,
      vehicle,
      receiverProgress,
      hazards,
      levelTime,
      muted,
      activeTool,
      toolFeedback,
      toolFeedbackTime,
      routeFeedback,
      routeFeedbackTime,
      hintText,
    ) {
      const context = this.context;
      this.hitRegionCount = 0;
      context.save();
      context.fillStyle = "rgba(13, 26, 30, 0.88)";
      context.beginPath();
      context.roundRect(22, 18, 436, 160, 14);
      context.fill();
      context.strokeStyle = "rgba(223, 218, 172, 0.18)";
      context.lineWidth = 1;
      context.stroke();
      context.fillStyle = "#f3efd8";
      context.font = "600 18px Trebuchet MS, sans-serif";
      context.fillText(level.name, 40, 46);
      context.textAlign = "right";
      context.fillStyle = "#d7c98f";
      context.font = "600 11px Trebuchet MS, sans-serif";
      context.fillText(`LEVEL ${levelIndex + 1} / ${LEVELS.length}`, 440, 44);
      context.textAlign = "left";
      context.fillStyle = "#b8cdb5";
      context.font = "12px Trebuchet MS, sans-serif";
      context.fillText(level.subtitle, 40, 65);
      context.textAlign = "right";
      context.fillStyle = "#e9d795";
      context.font = "600 12px Trebuchet MS, sans-serif";
      context.fillText(`SCORE ${String(state.score).padStart(4, "0")}`, 440, 64);
      context.textAlign = "left";

      const interactiveGuide = levelIndex === 0;
      const activeTutorialStep = interactiveGuide
        ? state.tutorialProgress.findIndex((completed) => !completed)
        : -1;
      level.tutorial.forEach((line, index) => {
        const completed = interactiveGuide && state.tutorialProgress[index];
        context.fillStyle = completed
          ? "#a5c3a0"
          : index === activeTutorialStep ? "#ffe5a7" : "#c2cbb8";
        context.font = index === activeTutorialStep
          ? "600 12px Trebuchet MS, sans-serif"
          : "12px Trebuchet MS, sans-serif";
        context.fillText(`${completed ? "✓ " : ""}${line}`, 40, 88 + index * 16);
      });

      context.fillStyle = "#a9c2a8";
      context.font = "11px Trebuchet MS, sans-serif";
      const controlY = level.tutorial.length > 2 ? 145 : 129;
      context.fillText("W/S or ↑/↓ DRIVE   ·   A/D STEER   ·   MOUSE AIM", 40, controlY);
      context.fillText(
        `SPACE ${vehicle.state.reflectorLocked ? "UNLOCK" : "LOCK"} AIM · P PAUSE · R RESTART · H HINT · Z UNDO · Y REDO`,
        40,
        controlY + 15,
      );

      context.fillStyle = "rgba(13, 26, 30, 0.9)";
      context.beginPath();
      context.roundRect(650, 18, 288, 168, 14);
      context.fill();
      context.strokeStyle = "rgba(223, 218, 172, 0.18)";
      context.stroke();
      context.fillStyle = "#f3efd8";
      context.textAlign = "left";
      context.font = "600 14px Trebuchet MS, sans-serif";
      context.fillText("LIGHT ROUTING", 668, 43);
      context.textAlign = "right";
      context.font = "600 12px Trebuchet MS, sans-serif";
      context.fillStyle = level.timeLimit
        ? level.timeLimit - levelTime <= 20 ? "#ff9d81" : "#e2dba9"
        : "#b8cdb5";
      context.fillText(
        level.timeLimit
          ? `TIME ${this.formatTime(Math.max(0, level.timeLimit - levelTime))}`
          : "NO TIMER",
        805,
        43,
      );
      context.textAlign = "center";
      context.fillStyle = muted ? "#d9a89a" : "#c8dfb5";
      context.font = "600 10px Trebuchet MS, sans-serif";
      context.beginPath();
      context.roundRect(858, 27, 62, 24, 8);
      context.fillStyle = "rgba(107, 133, 100, 0.32)";
      context.fill();
      context.strokeStyle = "rgba(211, 226, 190, 0.3)";
      context.stroke();
      context.fillStyle = muted ? "#f0b2a1" : "#d3e5bb";
      context.fillText(muted ? "SOUND OFF" : "SOUND ON", 889, 43);

      context.textAlign = "left";
      context.font = "11px Trebuchet MS, sans-serif";
      receiverProgress.forEach((status, index) => {
        const receiver = level.receivers[index];
        const y = 70 + index * 25;
        const active = status.activated;
        context.fillStyle = active ? level.accent : "#c9d2bd";
        context.fillText(receiver.label || receiver.id, 668, y);
        context.fillStyle = "rgba(221, 229, 205, 0.16)";
        context.beginPath();
        context.roundRect(748, y - 9, 113, 7, 4);
        context.fill();
        context.fillStyle = active ? level.accent : "#a8c8a9";
        context.beginPath();
        context.roundRect(748, y - 9, 113 * (status.charge / status.requiredCharge), 7, 4);
        context.fill();
        context.textAlign = "right";
        context.fillStyle = active ? level.accent : "#d5d9c6";
        context.fillText(`${Math.floor((status.charge / status.requiredCharge) * 100)}%`, 910, y);
        context.textAlign = "left";
      });
      const objectiveY = 76 + receiverProgress.length * 25;
      let chargedCount = 0;
      for (let index = 0; index < receiverProgress.length; index += 1) {
        chargedCount += Number(receiverProgress[index].activated);
      }
      context.fillStyle = "#e2dba9";
      context.font = "600 10px Trebuchet MS, sans-serif";
      context.fillText(
        `OBJECTIVES ${chargedCount}/${receiverProgress.length}   ·   DISH ${Math.round(
          (vehicle.state.reflectorRotation * 180) / Math.PI,
        )}° ${vehicle.state.reflectorLocked ? "LOCKED" : "AIMING"}`,
        668,
        objectiveY,
      );
      let hasActiveHazard = false;
      let hasWarningHazard = false;
      for (let index = 0; index < hazards.length; index += 1) {
        hasActiveHazard ||= hazards[index].state === "active";
        hasWarningHazard ||= hazards[index].state === "warning";
      }
      const hazardStatus = hasActiveHazard
        ? "KNOT ACTIVE — MOVE CLEAR"
        : hasWarningHazard ? "KNOT WARNING — REPOSITION" : "ROUTE THE BEAM VIA A WALL";
      context.fillStyle = hasActiveHazard || hasWarningHazard ? "#ffac86" : "#b8cdb5";
      context.fillText(hazardStatus, 668, objectiveY + 17);
      const prunableCount = (level.canopySurfaces || []).filter((surface) => surface.prunable).length;
      const prunedCount = (level.canopySurfaces || []).filter((surface) => state.prunedCanopies[levelIndex].has(surface.id)).length;
      context.fillStyle = prunedCount === prunableCount ? level.accent : "#d0c187";
      context.fillText(`PRUNING ${prunedCount}/${prunableCount}`, 668, objectiveY + 33);
      context.fillStyle = "rgba(221, 229, 205, 0.12)";
      context.fillRect(668, 169, 252, 1);
      context.font = "600 10px Trebuchet MS, sans-serif";
      context.fillStyle = activeTool === "reflector" ? level.accent : "#bfc9b3";
      context.fillText("1  REFLECTOR", 668, 182);
      context.fillStyle = activeTool === "pruner" ? "#e9b875" : "#bfc9b3";
      context.fillText("2  PRUNER", 772, 182);
      if (toolFeedbackTime > 0 && toolFeedback) {
        context.textAlign = "right";
        context.globalAlpha = Math.min(1, toolFeedbackTime * 2);
        context.fillStyle = "#f3efd8";
        context.font = "10px Trebuchet MS, sans-serif";
        context.fillText(toolFeedback, 920, 205);
      }
      if (routeFeedbackTime > 0 && routeFeedback) {
        context.textAlign = "left";
        context.globalAlpha = Math.min(1, routeFeedbackTime * 2);
        context.fillStyle = level.accent;
        context.font = "600 10px Trebuchet MS, sans-serif";
        context.fillText(routeFeedback, 668, 205);
      }
      context.textAlign = "right";
      context.fillStyle = state.debugCollisions ? "#ff8be6" : "rgba(0,0,0,0)";
      context.fillText(state.debugCollisions ? "DEBUG" : "", 920, objectiveY + 17);
      context.restore();

      if (hintText) {
        context.save();
        context.fillStyle = "rgba(12, 24, 27, 0.9)";
        context.strokeStyle = "rgba(223, 218, 172, 0.45)";
        context.lineWidth = 1;
        context.beginPath();
        context.roundRect(180, 504, 600, 70, 12);
        context.fill();
        context.stroke();
        context.fillStyle = level.accent;
        context.font = "600 10px Trebuchet MS, sans-serif";
        context.textAlign = "left";
        context.fillText("GARDEN HINT  ·  PRESS H TO HIDE", 200, 524);
        context.fillStyle = "#f1efdc";
        context.font = "12px Trebuchet MS, sans-serif";
        context.fillText(hintText, 200, 547, 560);
        context.restore();
      }
    }

    formatTime(seconds) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
      return `${minutes}:${remainingSeconds}`;
    }

    addHitRegion(id, x, y, width, height, disabled = false) {
      if (disabled) {
        return null;
      }
      let region = this.hitRegions[this.hitRegionCount];
      if (!region) {
        region = {};
        this.hitRegions.push(region);
      }
      region.id = id;
      region.x = x;
      region.y = y;
      region.width = width;
      region.height = height;
      this.hitRegionCount += 1;
      return region;
    }

    getHitAt(position) {
      for (let index = this.hitRegionCount - 1; index >= 0; index -= 1) {
        const region = this.hitRegions[index];
        if (
          position.x >= region.x &&
          position.x <= region.x + region.width &&
          position.y >= region.y &&
          position.y <= region.y + region.height
        ) {
          return region;
        }
      }
      return null;
    }

    drawButton(id, label, x, y, width, height, pointer, disabled = false, secondary = "") {
      const context = this.context;
      this.addHitRegion(id, x, y, width, height, disabled);
      const hovered = !disabled && pointer &&
        pointer.x >= x && pointer.x <= x + width &&
        pointer.y >= y && pointer.y <= y + height;
      context.save();
      context.fillStyle = disabled
        ? "rgba(89, 91, 77, 0.46)"
        : hovered ? "rgba(113, 143, 96, 0.8)" : "rgba(70, 99, 73, 0.72)";
      context.strokeStyle = disabled
        ? "rgba(195, 188, 148, 0.16)"
        : hovered ? "#e5d79d" : "rgba(218, 210, 165, 0.52)";
      context.lineWidth = hovered ? 2 : 1;
      context.beginPath();
      context.roundRect(x, y, width, height, 10);
      context.fill();
      context.stroke();
      context.fillStyle = disabled ? "#8f9781" : "#f1efd9";
      context.textAlign = "center";
      context.font = "600 15px Trebuchet MS, sans-serif";
      context.fillText(label, x + width / 2, secondary ? y + height / 2 - 3 : y + height / 2 + 5);
      if (secondary) {
        context.fillStyle = disabled ? "#969984" : "#c2d0b1";
        context.font = "11px Trebuchet MS, sans-serif";
        context.fillText(secondary, x + width / 2, y + height / 2 + 15);
      }
      context.restore();
    }

    drawModal(title, subtitle, x, y, width, height) {
      const context = this.context;
      context.save();
      context.fillStyle = "rgba(7, 17, 20, 0.62)";
      context.fillRect(0, 0, WIDTH, HEIGHT);
      context.fillStyle = "rgba(24, 42, 37, 0.96)";
      context.strokeStyle = "rgba(221, 207, 151, 0.72)";
      context.lineWidth = 2;
      context.beginPath();
      context.roundRect(x, y, width, height, 20);
      context.fill();
      context.stroke();
      context.textAlign = "center";
      context.fillStyle = "#f3efd8";
      context.font = "600 25px Trebuchet MS, sans-serif";
      context.fillText(title, WIDTH / 2, y + 52);
      context.fillStyle = "#c1ceb5";
      context.font = "14px Trebuchet MS, sans-serif";
      context.fillText(subtitle, WIDTH / 2, y + 78);
      context.restore();
    }

    renderMenu(pointer) {
      const context = this.context;
      this.hitRegionCount = 0;

      if (state.gameState === "MENU") {
        if (state.menuPanel === "main") {
          this.drawModal("Canopy-Pruning Catoptric", "A miniature garden of light, patience, and reflection.", 238, 70, 484, 460);
          context.save();
          context.fillStyle = "#d3d9b3";
          context.textAlign = "center";
          context.font = "13px Trebuchet MS, sans-serif";
          context.fillText("静かな庭に、光の道を。", WIDTH / 2, 190);
          context.restore();
          const nextLevel = Math.min(state.unlockedLevel, LEVELS.length - 1);
          this.drawButton(
            "play",
            state.bestTimes[LEVELS.length - 1] === null ? "PLAY" : "PLAY AGAIN",
            330,
            220,
            300,
            52,
            pointer,
            false,
            `Begin ${LEVELS[nextLevel].name}`,
          );
          this.drawButton("levels", "LEVEL SELECT", 330, 282, 300, 48, pointer);
          this.drawButton("instructions", "CONTROLS & INSTRUCTIONS", 330, 340, 300, 48, pointer);
          this.drawButton("audio", "AUDIO SETTINGS", 330, 398, 300, 48, pointer);
          this.drawButton("exit", "EXIT", 330, 454, 300, 34, pointer);
          context.save();
          context.fillStyle = "#b8c5a5";
          context.textAlign = "center";
          context.font = "11px Trebuchet MS, sans-serif";
          context.fillText(this.getBestSummary(), WIDTH / 2, 490);
          context.restore();
        } else if (state.menuPanel === "instructions") {
          this.drawModal("A quiet hand, a redirected sun", "Controls & garden guide", 180, 95, 600, 410);
          this.drawInstructionLines(CONTROL_INSTRUCTIONS, 248, 188);
          this.drawButton("back", "BACK TO MENU", 380, 442, 200, 42, pointer);
        } else if (state.menuPanel === "audio") {
          this.drawModal("Sound of the garden", "Audio settings", 210, 125, 540, 350);
          context.save();
          context.fillStyle = "#e7e1bf";
          context.textAlign = "center";
          context.font = "14px Trebuchet MS, sans-serif";
          context.fillText(state.muted ? "Sound is muted" : "Sound is on", 480, 226);
          context.fillText(
            state.musicEnabled ? "Background music is on" : "Background music is off",
            480,
            250,
          );
          context.fillText(`MASTER VOLUME  ${Math.round(state.audioVolume * 100)}%`, 480, 294);
          context.fillStyle = "rgba(220, 226, 202, 0.2)";
          context.beginPath();
          context.roundRect(330, 310, 300, 12, 6);
          context.fill();
          context.fillStyle = "#a9c999";
          context.beginPath();
          context.roundRect(330, 310, 300 * state.audioVolume, 12, 6);
          context.fill();
          context.fillStyle = "#efe2ad";
          context.beginPath();
          context.arc(330 + 300 * state.audioVolume, 316, 9, 0, Math.PI * 2);
          context.fill();
          context.restore();
          this.addHitRegion("volume", 320, 295, 320, 42);
          this.drawButton("toggle-mute", state.muted ? "UNMUTE" : "MUTE", 365, 355, 110, 44, pointer);
          this.drawButton("back", "BACK TO MENU", 485, 355, 150, 44, pointer);
          this.drawButton(
            "toggle-music",
            state.musicEnabled ? "BACKGROUND MUSIC: ON" : "BACKGROUND MUSIC: OFF",
            365,
            407,
            270,
            40,
            pointer,
          );
        } else {
          this.drawModal("Leave the garden?", "Your progress is safely stored in this browser.", 240, 175, 480, 250);
          context.save();
          context.fillStyle = "#c6d2b9";
          context.textAlign = "center";
          context.font = "13px Trebuchet MS, sans-serif";
          context.fillText("Close this tab when you are ready to leave.", WIDTH / 2, 270);
          context.restore();
          this.drawButton("back", "KEEP PLAYING", 300, 330, 160, 44, pointer);
          this.drawButton("confirm-exit", "EXIT GAME", 500, 330, 160, 44, pointer);
        }
      } else if (state.gameState === "LEVEL_SELECT") {
        this.drawModal("Choose your terrace", "Select an unlocked garden to begin.", 140, 88, 680, 424);
        for (let index = 0; index < LEVELS.length; index += 1) {
          this.drawLevelCard(index, index === state.selectedLevel, pointer);
        }
        this.drawButton("back", "BACK TO MENU", 380, 445, 200, 42, pointer);
      } else if (state.gameState === "PAUSED") {
        this.drawModal(
          "A moment of stillness",
          state.pausedByVisibility ? "Paused because this tab was hidden." : "The terrace is paused.",
          300,
          150,
          360,
          300,
        );
        this.drawButton("resume", "RESUME", 350, 248, 260, 46, pointer);
        this.drawButton("restart", "RESTART TERRACE", 350, 304, 260, 44, pointer);
        this.drawButton("return-menu", "RETURN TO MENU", 350, 358, 260, 44, pointer);
      } else if (state.gameState === "LEVEL_COMPLETE") {
        this.drawVictoryCelebration();
        this.drawModal("Terrace restored", "A fine path of indirect sunlight.", 240, 165, 480, 270);
        this.drawCompletionSummary();
        this.drawButton("next-level", "CONTINUE TO LEVEL 2", 340, 340, 280, 46, pointer);
        this.drawButton("return-menu", "RETURN TO MENU", 360, 395, 240, 40, pointer);
      } else if (state.gameState === "GAME_COMPLETE") {
        this.drawVictoryCelebration();
        this.drawModal("The garden is in balance", "Every receiver glows beneath the canopy.", 220, 160, 520, 285);
        this.drawCompletionSummary();
        this.drawButton("return-menu", "RETURN TO MENU", 360, 360, 240, 46, pointer);
      } else if (state.gameState === "GAME_OVER") {
        const message = state.outcome === "timeout"
          ? "Time ran out before every receiver could charge."
          : "An active branch knot tangled the solar cart.";
        this.drawModal("The canopy caught you", message, 240, 165, 480, 270);
        context.save();
        context.fillStyle = "#d2d8bd";
        context.textAlign = "center";
        context.font = "12px Trebuchet MS, sans-serif";
        context.fillText(
          `Score  ${String(state.score).padStart(4, "0")}    ·    Retry the terrace to restore the route`,
          WIDTH / 2,
          270,
        );
        context.restore();
        this.drawButton("retry", "TRY AGAIN", 350, 305, 260, 46, pointer);
        this.drawButton("return-menu", "RETURN TO MENU", 360, 365, 240, 42, pointer);
      }
    }

    getBestSummary() {
      let summary = "";
      for (let index = 0; index < state.bestTimes.length; index += 1) {
        const bestTime = state.bestTimes[index];
        if (bestTime !== null) {
          summary += `${summary ? "     " : "PERSONAL BEST  ·  "}L${index + 1} ${this.formatTime(bestTime)}`;
        }
      }
      return summary || "Two terraces await. Complete the starter route to unlock Level 2.";
    }

    drawVictoryCelebration() {
      const context = this.context;
      context.save();
      for (let index = 0; index < 18; index += 1) {
        const phase = state.elapsedTime * 0.55 + index * 0.73;
        const x = WIDTH / 2 + Math.cos(phase) * (245 + index % 4 * 13);
        const y = 300 + Math.sin(phase * 1.2) * (110 + index % 5 * 9);
        context.globalAlpha = 0.25 + (Math.sin(phase * 1.8) + 1) * 0.2;
        context.fillStyle = index % 3 === 0 ? "#fff2bc" : "#c8dfb5";
        context.shadowColor = "#e9d889";
        context.shadowBlur = 10;
        context.beginPath();
        context.arc(x, y, 1.5 + index % 3 * 0.5, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    drawLevelCard(index, selected, pointer) {
      const context = this.context;
      const level = LEVELS[index];
      const x = index === 0 ? 190 : 500;
      const y = 188;
      const width = 270;
      const height = 220;
      const locked = index > state.unlockedLevel;
      const hovered = !locked && pointer &&
        pointer.x >= x && pointer.x <= x + width &&
        pointer.y >= y && pointer.y <= y + height;
      this.addHitRegion(`level-${index}`, x, y, width, height, locked);
      context.save();
      context.fillStyle = locked ? "rgba(56, 64, 56, 0.78)" : hovered ? "rgba(87, 116, 79, 0.84)" : "rgba(51, 79, 62, 0.82)";
      context.strokeStyle = selected ? "#e5d79d" : "rgba(218, 210, 165, 0.4)";
      context.lineWidth = selected ? 2 : 1;
      context.beginPath();
      context.roundRect(x, y, width, height, 14);
      context.fill();
      context.stroke();
      context.textAlign = "center";
      context.fillStyle = locked ? "#a1a48e" : "#f0eed9";
      context.font = "600 17px Trebuchet MS, sans-serif";
      context.fillText(`0${index + 1}  ${level.name}`, x + width / 2, y + 42, width - 24);
      context.fillStyle = locked ? "#929885" : "#c9d4bb";
      context.font = "12px Trebuchet MS, sans-serif";
      context.fillText(level.subtitle, x + width / 2, y + 76, width - 30);
      context.fillText(
        locked
          ? "Complete Level 1 to unlock"
          : `Best  ${this.formatBestTime(state.bestTimes[index])}`,
        x + width / 2,
        y + 112,
      );
      if (!locked) {
        const objectiveCount = state.completedObjectives[index].length;
        context.fillText(
          `Score  ${String(state.bestScores[index]).padStart(4, "0")}  ·  Objectives ${objectiveCount}/${level.receivers.length}`,
          x + width / 2,
          y + 140,
        );
      }
      context.fillStyle = locked ? "#807f6f" : level.accent;
      context.font = "600 11px Trebuchet MS, sans-serif";
      context.fillText(locked ? "LOCKED" : "CLICK TO BEGIN", x + width / 2, y + 174);
      context.restore();
    }

    drawInstructionLines(lines, x, y) {
      const context = this.context;
      lines.forEach((line, index) => {
        const lineY = y + index * 30;
        context.fillStyle = "#e4d7a4";
        context.textAlign = "left";
        context.font = "600 12px Trebuchet MS, sans-serif";
        context.fillText(line[0], x, lineY);
        context.fillStyle = "#c4d0b9";
        context.font = "12px Trebuchet MS, sans-serif";
        context.fillText(line[1], x + 170, lineY);
      });
    }

    drawCompletionSummary() {
      const context = this.context;
      const index = state.currentLevel;
      context.save();
      context.fillStyle = "#e1d9b3";
      context.textAlign = "center";
      context.font = "13px Trebuchet MS, sans-serif";
      context.fillText(
        `Best time  ${this.formatBestTime(state.bestTimes[index])}    ·    All objectives charged`,
        WIDTH / 2,
        282,
      );
      context.fillStyle = "#c8d8ba";
      context.fillText(`Score  ${String(state.score).padStart(4, "0")}    ·    Terrace complete`, WIDTH / 2, 306);
      context.restore();
    }

    formatBestTime(seconds) {
      return seconds === null ? "—" : this.formatTime(seconds);
    }
  }

  const GAME_STATE_TRANSITIONS = {
    MENU: ["LEVEL_SELECT", "PLAYING"],
    LEVEL_SELECT: ["MENU", "PLAYING"],
    PLAYING: ["PAUSED", "LEVEL_COMPLETE", "GAME_OVER", "GAME_COMPLETE", "MENU"],
    PAUSED: ["PLAYING", "MENU"],
    LEVEL_COMPLETE: ["PLAYING", "LEVEL_SELECT", "MENU"],
    GAME_OVER: ["PLAYING", "LEVEL_SELECT", "MENU"],
    GAME_COMPLETE: ["PLAYING", "LEVEL_SELECT", "MENU"],
  };

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.statusElement = document.getElementById("game-status");
      if (!this.statusElement) {
        throw new Error('Required accessibility status region "#game-status" was not found.');
      }
      this.lastAccessibleStatus = "";
      this.context = canvas.getContext("2d");
      this.input = new Input(canvas);
      this.player = new Player(state.player);
      this.vehicle = new Vehicle(state.vehicle);
      this.collision = new Collision();
      this.physics = new Physics(this.collision);
      this.optics = new Optics(this.collision);
      this.levelManager = new LevelManager();
      this.receiverManager = new ReceiverManager();
      this.hazardManager = new HazardManager(LEVELS);
      this.hazards = this.hazardManager.update(0, 0);
      this.collisionList = SOLID_COLLIDERS.slice();
      this.hazardColliderPool = LEVELS.map((level) =>
        level.hazards.map((hazard) => ({
          type: "circle",
          x: hazard.x,
          y: hazard.y,
          radius: hazard.radius,
          category: "hazard",
          id: hazard.id,
        })),
      );
      this.audio = new AudioSystem();
      this.audio.muted = state.muted;
      this.audio.volume = state.audioVolume;
      this.audio.setMusicEnabled(state.musicEnabled);
      this.opticalScene = this.optics.getScene(LEVELS[0], this.vehicle);
      this.undoActions = [];
      this.redoActions = [];
      this.pendingAimAction = null;
      this.pendingAimChangedAt = 0;
      this.previousBumperSignature = "";
      this.previousHazardStates = [];
      this.reflectorSoundCooldown = 0;
      this.chargeSoundCooldown = 0;
      this.engineSoundActive = false;
      this.lastReflectorTarget = state.vehicle.targetReflectorRotation;
      this.renderer = new Renderer(this.context);
      this.hud = new HUD(this.context);
      this.lastFrameTime = 0;
      this.animationFrameId = 0;
      this.loopStarted = false;
      this.resizeCanvas = this.resizeCanvas.bind(this);
      this.onVisibilityChange = this.onVisibilityChange.bind(this);
      this.frame = this.frame.bind(this);
      window.addEventListener("resize", this.resizeCanvas);
      document.addEventListener("visibilitychange", this.onVisibilityChange);
      this.canvas.addEventListener("pointerdown", (event) => {
        if (state.gameState === "MENU" || state.gameState === "LEVEL_SELECT") {
          const context = this.audio.ensureContext();
          if (context && context.state === "suspended") {
            context.resume();
          }
        }
        if (state.gameState !== "PLAYING" && state.gameState !== "PAUSED") {
          return;
        }
        const bounds = this.canvas.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width) * WIDTH;
        const y = ((event.clientY - bounds.top) / bounds.height) * HEIGHT;
        if (x >= 858 && x <= 920 && y >= 27 && y <= 51) {
          this.toggleMute();
        }
      });
      this.resizeCanvas();
    }

    start() {
      if (this.loopStarted) {
        return;
      }
      this.loopStarted = true;
      state.running = true;
      this.lastFrameTime = 0;
      this.animationFrameId = requestAnimationFrame(this.frame);
    }

    resizeCanvas() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
      const backingWidth = Math.round(WIDTH * pixelRatio);
      const backingHeight = Math.round(HEIGHT * pixelRatio);
      if (this.canvas.width !== backingWidth || this.canvas.height !== backingHeight) {
        this.canvas.width = backingWidth;
        this.canvas.height = backingHeight;
      }
      this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    onVisibilityChange() {
      this.lastFrameTime = 0;
      if (document.hidden && state.gameState === "PLAYING") {
        state.pausedByVisibility = true;
        this.transitionTo("PAUSED");
        this.audio.setEngine(false, 0);
        this.engineSoundActive = false;
        this.input.pressed.clear();
        this.input.held.clear();
      }
    }

    frame(timestamp) {
      if (!this.loopStarted) {
        return;
      }
      this.animationFrameId = 0;
      state.deltaTime = this.lastFrameTime
        ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05)
        : 0;
      state.elapsedTime += state.deltaTime;
      this.lastFrameTime = timestamp;

      this.update(state.deltaTime);
      this.render();
      if (this.loopStarted && !this.animationFrameId) {
        this.animationFrameId = requestAnimationFrame(this.frame);
      }
    }

    update(deltaTime) {
      state.transitionAlpha = Math.min(1, state.transitionAlpha + deltaTime * 3);
      const pressed = this.input.consumePressed();
      const click = this.input.consumeClick();
      const wasPlaying = state.gameState === "PLAYING";
      if (click) {
        const hit = this.hud.getHitAt(click);
        if (hit) {
          this.handleMenuAction(hit.id, click, hit);
        }
        if (wasPlaying && !hit) {
          this.interactAt(click);
        }
      }
      if (pressed.has("KeyM")) {
        this.toggleMute();
      }
      if (this.handleKeyboard(pressed)) {
        return;
      }
      if (state.gameState !== "PLAYING") {
        return;
      }

      if (pressed.has("KeyZ")) {
        this.undoAction();
      }
      if (pressed.has("KeyY")) {
        this.redoAction();
      }
      if (pressed.has("KeyH")) {
        state.showHint = !state.showHint;
      }
      if (pressed.has("F3")) {
        state.debugCollisions = !state.debugCollisions;
      }
      if (pressed.has("KeyR")) {
        this.restart();
        return;
      }
      if (pressed.has("Space")) {
        this.flushPendingAimAction();
        const beforeAction = this.captureActionState();
        state.vehicle.reflectorLocked = !state.vehicle.reflectorLocked;
        if (state.vehicle.reflectorLocked) {
          state.vehicle.targetReflectorRotation = state.vehicle.reflectorRotation;
        }
        this.recordAction(beforeAction);
      }
      if (pressed.has("Digit1")) {
        this.flushPendingAimAction();
        const beforeAction = this.captureActionState();
        state.activeTool = "reflector";
        state.toolFeedback = "Reflector selected — move the mouse to aim";
        state.toolFeedbackTime = 2.4;
        this.recordAction(beforeAction);
      }
      if (pressed.has("Digit2")) {
        this.flushPendingAimAction();
        const beforeAction = this.captureActionState();
        state.activeTool = "pruner";
        state.toolFeedback = "Pruning shears selected — click a warning knot";
        state.toolFeedbackTime = 2.4;
        this.recordAction(beforeAction);
      }
      this.updateGameplay(deltaTime);
    }

    handleKeyboard(pressed) {
      const pauseKey = pressed.has("Escape") || pressed.has("KeyP");
      if (state.gameState === "PLAYING" && pauseKey) {
        this.flushPendingAimAction();
        state.pausedByVisibility = false;
        this.transitionTo("PAUSED");
        this.stopEngineSound();
        return true;
      }
      if (state.gameState === "PAUSED") {
        if (pauseKey || pressed.has("Enter") || pressed.has("Space")) {
          state.pausedByVisibility = false;
          this.transitionTo("PLAYING");
          return true;
        }
        return false;
      }
      if (state.gameState === "MENU") {
        if (pressed.has("Escape")) {
          if (state.menuPanel !== "main") {
            state.menuPanel = "main";
            state.transitionAlpha = 0;
          }
          return true;
        }
        if ((pressed.has("Enter") || pressed.has("Space")) && state.menuPanel === "main") {
          this.startLevel(state.unlockedLevel);
          return true;
        }
        return false;
      }
      if (state.gameState === "LEVEL_SELECT") {
        if (pressed.has("Escape")) {
          this.returnToMenu();
          return true;
        }
        if (pressed.has("ArrowLeft") || pressed.has("ArrowRight")) {
          const direction = pressed.has("ArrowRight") ? 1 : -1;
          state.selectedLevel = Math.max(
            0,
            Math.min(state.unlockedLevel, state.selectedLevel + direction),
          );
          return true;
        }
        if (pressed.has("Enter") || pressed.has("Space")) {
          this.startLevel(state.selectedLevel);
          return true;
        }
        return false;
      }
      if (state.gameState === "LEVEL_COMPLETE") {
        if (pressed.has("Enter") || pressed.has("Space")) {
          this.startLevel(state.currentLevel + 1);
          return true;
        }
        if (pressed.has("Escape")) {
          this.returnToMenu();
          return true;
        }
      }
      if (state.gameState === "GAME_OVER") {
        if (pressed.has("Enter") || pressed.has("KeyR")) {
          this.restart();
          return true;
        }
        if (pressed.has("Escape")) {
          this.returnToMenu();
          return true;
        }
      }
      if (state.gameState === "GAME_COMPLETE") {
        if (pressed.has("Enter") || pressed.has("Escape")) {
          this.returnToMenu();
          return true;
        }
      }
      return false;
    }

    handleMenuAction(action, position, region) {
      if (action === "play") {
        this.startLevel(state.unlockedLevel);
      } else if (action === "levels") {
        state.selectedLevel = Math.min(state.currentLevel, state.unlockedLevel);
        this.transitionTo("LEVEL_SELECT");
      } else if (action === "instructions" || action === "audio") {
        state.menuPanel = action;
        state.transitionAlpha = 0;
      } else if (action === "exit") {
        state.menuPanel = "exit";
        state.transitionAlpha = 0;
      } else if (action === "back") {
        if (state.gameState === "MENU") {
          state.menuPanel = "main";
          state.transitionAlpha = 0;
        } else {
          this.returnToMenu();
        }
      } else if (action.indexOf("level-") === 0) {
        this.startLevel(Number(action.slice(6)));
      } else if (action === "volume") {
        this.setAudioVolume((position.x - region.x) / region.width);
      } else if (action === "toggle-mute") {
        this.toggleMute();
      } else if (action === "toggle-music") {
        this.toggleMusic();
      } else if (action === "resume") {
        state.pausedByVisibility = false;
        this.transitionTo("PLAYING");
      } else if (action === "restart" || action === "retry") {
        this.restart();
      } else if (action === "next-level") {
        this.startLevel(state.currentLevel + 1);
      } else if (action === "return-menu") {
        this.returnToMenu();
      } else if (action === "confirm-exit") {
        window.close();
      }
    }

    captureActionState() {
      const levelIndex = state.currentLevel;
      return {
        levelIndex,
        activeTool: state.activeTool,
        reflectorRotation: state.vehicle.reflectorRotation,
        targetReflectorRotation: state.vehicle.targetReflectorRotation,
        reflectorLocked: state.vehicle.reflectorLocked,
        prunedCanopies: Array.from(state.prunedCanopies[levelIndex]),
      };
    }

    recordAction(beforeAction, metadata = {}) {
      const afterAction = this.captureActionState();
      const scoreDelta = metadata.scoreDelta || 0;
      const hazardTime = metadata.hazardTime || null;
      if (
        JSON.stringify(beforeAction) === JSON.stringify(afterAction) &&
        scoreDelta === 0 &&
        !hazardTime
      ) {
        return;
      }
      this.undoActions.push({ before: beforeAction, after: afterAction, scoreDelta, hazardTime });
      if (this.undoActions.length > 50) {
        this.undoActions.shift();
      }
      this.redoActions.length = 0;
    }

    flushPendingAimAction() {
      if (!this.pendingAimAction) {
        return;
      }
      this.recordAction(this.pendingAimAction);
      this.pendingAimAction = null;
      this.pendingAimChangedAt = 0;
    }

    applyActionState(action, feedback, hazardTime = null) {
      if (action.levelIndex !== state.currentLevel) {
        return false;
      }
      const targetChanged =
        action.targetReflectorRotation !== state.vehicle.targetReflectorRotation;
      state.activeTool = action.activeTool;
      state.vehicle.reflectorRotation = action.reflectorRotation;
      state.vehicle.targetReflectorRotation = action.targetReflectorRotation;
      state.vehicle.reflectorLocked = action.reflectorLocked;
      if (targetChanged) {
        this.input.pointerPosition = null;
      }
      const pruned = state.prunedCanopies[state.currentLevel];
      pruned.clear();
      action.prunedCanopies.forEach((id) => pruned.add(id));
      state.pruneBursts.length = 0;
      if (hazardTime !== null) {
        this.hazardManager.levelTimes[state.currentLevel] = hazardTime;
      }
      this.hazards = this.hazardManager.update(state.currentLevel, 0);
      this.previousHazardStates.length = this.hazards.length;
      for (let index = 0; index < this.hazards.length; index += 1) {
        this.previousHazardStates[index] = this.hazards[index].state;
      }
      this.updateCollisionList();
      this.opticalScene = this.optics.getScene(this.levelManager.currentLevel, this.vehicle);
      this.lastReflectorTarget = state.vehicle.targetReflectorRotation;
      this.previousBumperSignature = "";
      state.toolFeedback = feedback;
      state.toolFeedbackTime = 1.8;
      return true;
    }

    undoAction() {
      this.flushPendingAimAction();
      const action = this.undoActions.pop();
      if (!action) {
        state.toolFeedback = "Nothing to undo";
        state.toolFeedbackTime = 1.4;
        return;
      }
      if (this.applyActionState(
        action.before,
        "Action undone",
        action.hazardTime ? action.hazardTime.before : null,
      )) {
        state.score -= action.scoreDelta;
        this.redoActions.push(action);
      }
    }

    redoAction() {
      this.flushPendingAimAction();
      const action = this.redoActions.pop();
      if (!action) {
        state.toolFeedback = "Nothing to redo";
        state.toolFeedbackTime = 1.4;
        return;
      }
      if (this.applyActionState(
        action.after,
        "Action redone",
        action.hazardTime ? action.hazardTime.after : null,
      )) {
        state.score += action.scoreDelta;
        this.undoActions.push(action);
      }
    }

    updateGameplay(deltaTime) {
      state.toolFeedbackTime = Math.max(0, state.toolFeedbackTime - deltaTime);
      state.collisionFlash = Math.max(0, state.collisionFlash - deltaTime * 2.8);
      const targetBeforeAim = state.vehicle.targetReflectorRotation;
      this.vehicle.aimAt(this.input.pointerPosition);
      if (Math.abs(state.vehicle.targetReflectorRotation - targetBeforeAim) > 0.0001) {
        if (!this.pendingAimAction) {
          this.pendingAimAction = this.captureActionState();
        }
        this.pendingAimChangedAt = state.elapsedTime;
      } else if (
        this.pendingAimAction &&
        state.elapsedTime - this.pendingAimChangedAt >= 0.3
      ) {
        this.flushPendingAimAction();
      }
      if (state.currentLevel === 0) {
        const tutorial = state.tutorialProgress;
        if (
          this.input.isDown("KeyW") ||
          this.input.isDown("KeyS") ||
          this.input.isDown("ArrowUp") ||
          this.input.isDown("ArrowDown")
        ) {
          tutorial[0] = true;
        }
        if (this.input.pointerPosition) {
          tutorial[1] = true;
        }
      }
      this.physics.update(state.player, deltaTime);
      state.levelTime += deltaTime;
      this.reflectorSoundCooldown = Math.max(0, this.reflectorSoundCooldown - deltaTime);
      this.chargeSoundCooldown = Math.max(0, this.chargeSoundCooldown - deltaTime);

      const targetAngleDelta = Math.abs(
        Math.atan2(
          Math.sin(state.vehicle.targetReflectorRotation - this.lastReflectorTarget),
          Math.cos(state.vehicle.targetReflectorRotation - this.lastReflectorTarget),
        ),
      );
      if (targetAngleDelta > 0.075 && this.reflectorSoundCooldown === 0) {
        this.audio.play("reflector", this.audio.panForX(state.vehicle.position.x));
        this.reflectorSoundCooldown = 0.16;
      }
      this.lastReflectorTarget = state.vehicle.targetReflectorRotation;

      this.hazards = this.hazardManager.update(state.currentLevel, deltaTime);
      for (let index = 0; index < this.hazards.length; index += 1) {
        const hazard = this.hazards[index];
        if (hazard.state === "warning" && this.previousHazardStates[index] !== "warning") {
          this.audio.play("warning", this.audio.panForX(hazard.x));
        }
        this.previousHazardStates[index] = hazard.state;
      }

      this.updateCollisionList();
      const impact = this.physics.updateVehicle(
        this.vehicle,
        this.input,
        deltaTime,
        this.collisionList,
      );
      if (impact) {
        state.collisionFlash = Math.min(1, 0.3 + impact.impactSpeed / 90);
        state.collisionFlashX = impact.positionX;
      }
      const isMoving = Math.abs(state.vehicle.velocity.x) > 8;
      if (isMoving !== this.engineSoundActive) {
        this.audio.setEngine(isMoving, state.vehicle.velocity.x);
        this.engineSoundActive = isMoving;
      } else if (isMoving) {
        this.audio.setEngine(true, state.vehicle.velocity.x);
      }
      if (impact && impact.category === "hazard") {
        this.finish("failure");
        return;
      }

      const level = this.levelManager.currentLevel;
      if (level.timeLimit && state.levelTime >= level.timeLimit) {
        this.finish("timeout");
        return;
      }

      this.opticalScene = this.optics.getScene(level, this.vehicle);
      let bumperSignature = "";
      for (let index = 0; index < this.opticalScene.reflections.length; index += 1) {
        const reflection = this.opticalScene.reflections[index];
        if (reflection.type === "bumper") {
          bumperSignature += `${reflection.surfaceIndex},`;
        }
      }
      if (bumperSignature && bumperSignature !== this.previousBumperSignature) {
        const reflection = this.opticalScene.reflections.find((entry) => entry.type === "bumper");
        if (reflection) {
          this.audio.play("reflection", this.audio.panForX(reflection.point.x));
        }
      }
      this.previousBumperSignature = bumperSignature;

      this.receiverManager.update(
        state.currentLevel,
        level.receivers,
        this.opticalScene,
        deltaTime,
      );
      if (state.currentLevel === 0 && this.receiverManager.chargeableHit) {
        state.tutorialProgress[2] = true;
      }
      const soundHit = this.opticalScene.receiverHits[0];
      const eventPan = this.audio.panForX(
        soundHit ? soundHit.point.x : state.vehicle.position.x,
      );
      if (this.receiverManager.activatedThisFrame) {
        this.audio.play("activation", eventPan);
      } else if (this.receiverManager.chargeableHit && this.chargeSoundCooldown === 0) {
        this.audio.play("charge", eventPan);
        this.chargeSoundCooldown = 0.55;
      }

      let allCharged = true;
      const progress = state.receiverProgress[state.currentLevel];
      for (let index = 0; index < progress.length; index += 1) {
        if (!progress[index].activated) {
          allCharged = false;
          break;
        }
      }
      if (allCharged) {
        this.finish("victory");
      }
    }

    interactAt(position) {
      this.flushPendingAimAction();
      const beforeAction = this.captureActionState();
      const beforeHazardTime = this.hazardManager.levelTimes[state.currentLevel];
      if (state.activeTool === "reflector") {
        const pivot = this.vehicle.getPivotPosition();
        if (Math.hypot(position.x - pivot.x, position.y - pivot.y) < 48) {
          state.vehicle.reflectorLocked = !state.vehicle.reflectorLocked;
          state.vehicle.targetReflectorRotation = state.vehicle.reflectorRotation;
          state.toolFeedback = state.vehicle.reflectorLocked
            ? "Reflector angle locked"
            : "Reflector angle unlocked";
          state.toolFeedbackTime = 1.8;
          this.recordAction(beforeAction);
        }
        return;
      }

      const canopySurfaces = LEVELS[state.currentLevel].canopySurfaces || [];
      const pruned = state.prunedCanopies[state.currentLevel];
      const maxPrunes = LEVELS[state.currentLevel].maxPrunes ?? canopySurfaces.length;
      if (pruned.size >= maxPrunes) {
        state.toolFeedback = "No pruning actions remain on this terrace";
        state.toolFeedbackTime = 1.6;
        return;
      }
      for (let index = 0; index < canopySurfaces.length; index += 1) {
        const surface = canopySurfaces[index];
        if (pruned.has(surface.id) || !surface.prunable) {
          continue;
        }
        const dx = surface.end.x - surface.start.x;
        const dy = surface.end.y - surface.start.y;
        const lengthSquared = dx * dx + dy * dy || 1;
        const projection = Math.max(
          0,
          Math.min(1, ((position.x - surface.start.x) * dx + (position.y - surface.start.y) * dy) / lengthSquared),
        );
        const closestX = surface.start.x + projection * dx;
        const closestY = surface.start.y + projection * dy;
        if (Math.hypot(position.x - closestX, position.y - closestY) <= 22) {
          pruned.add(surface.id);
          state.pruneBursts.push({
            x: closestX,
            y: closestY,
            seed: index * 0.83,
            startedAt: state.elapsedTime,
          });
          state.score += 100;
          this.opticalScene = this.optics.getScene(LEVELS[state.currentLevel], this.vehicle);
          this.audio.play("prune", this.audio.panForX(position.x));
          state.toolFeedback = `${surface.type === "bumper" ? "Reflective" : "Blocking"} branch pruned`;
          state.toolFeedbackTime = 2;
          this.recordAction(beforeAction, { scoreDelta: 100 });
          return;
        }
      }

      const hazards = this.hazards || [];
      for (let index = 0; index < hazards.length; index += 1) {
        const hazard = hazards[index];
        if (hazard.state !== "warning") {
          continue;
        }
        if (Math.hypot(position.x - hazard.x, position.y - hazard.y) <= hazard.radius + 24) {
          const source = LEVELS[state.currentLevel].hazards[index];
          this.hazardManager.levelTimes[state.currentLevel] =
            (1 - source.phaseOffset + source.period) % source.period;
          this.hazards = this.hazardManager.update(state.currentLevel, 0);
          this.updateCollisionList();
          this.audio.play("prune", this.audio.panForX(position.x));
          state.toolFeedback = "Knot pruned — path is clear";
          state.toolFeedbackTime = 2;
          this.recordAction(beforeAction, {
            hazardTime: {
              before: beforeHazardTime,
              after: this.hazardManager.levelTimes[state.currentLevel],
            },
          });
          return;
        }
      }
      state.toolFeedback = "Aim at a glowing warning knot to prune it";
      state.toolFeedbackTime = 1.6;
    }

    updateCollisionList() {
      this.collisionList.length = SOLID_COLLIDERS.length;
      const hazardColliders = this.hazardColliderPool[state.currentLevel];
      for (let index = 0; index < this.hazards.length; index += 1) {
        const hazard = this.hazards[index];
        if (hazard.state !== "active") {
          continue;
        }
        const collider = hazardColliders[index];
        collider.x = hazard.x;
        collider.y = hazard.y;
        collider.radius = hazard.currentRadius;
        this.collisionList.push(collider);
      }
    }

    transitionTo(nextState) {
      if (state.gameState !== nextState &&
          !GAME_STATE_TRANSITIONS[state.gameState].includes(nextState)) {
        throw new Error(`Invalid game state transition: ${state.gameState} -> ${nextState}.`);
      }
      state.gameState = nextState;
      state.gameOver = nextState === "GAME_OVER";
      state.transitionAlpha = 0;
      if (nextState !== "PAUSED") {
        state.pausedByVisibility = false;
      }
    }

    startLevel(index) {
      if (index < 0 || index >= LEVELS.length || index > state.unlockedLevel) {
        return;
      }
      state.currentLevel = index;
      state.selectedLevel = index;
      state.showHint = false;
      state.tutorialProgress = LEVELS[index].tutorial.map(() => index !== 0);
      this.undoActions.length = 0;
      this.redoActions.length = 0;
      this.pendingAimAction = null;
      this.pendingAimChangedAt = 0;
      state.outcome = "playing";
      state.levelTime = 0;
      state.score = 0;
      state.prunedCanopies[index].clear();
      state.pruneBursts.length = 0;
      state.routeFeedback = "";
      state.routeFeedbackTime = 0;
      this.receiverManager.previousRoutes.clear();
      state.debugCollisions = false;
      const progress = state.receiverProgress[index];
      for (let receiverIndex = 0; receiverIndex < progress.length; receiverIndex += 1) {
        progress[receiverIndex].charge = 0;
        progress[receiverIndex].activated = false;
        progress[receiverIndex].activatedAt = null;
      }
      this.stopEngineSound();
      this.resetVehicle(LEVELS[index]);
      Object.assign(state.player, {
        x: 220,
        y: 438,
        velocityX: 0,
        velocityY: 0,
      });
      this.input.pointerPosition = null;
      this.hazardManager.resetLevel(index);
      this.hazards = this.hazardManager.update(index, 0);
      this.previousHazardStates.length = 0;
      this.previousBumperSignature = "";
      this.opticalScene = this.optics.getScene(LEVELS[index], this.vehicle);
      this.updateCollisionList();
      state.collisionFlash = 0;
      state.collisionFlashX = state.vehicle.position.x;
      this.lastFrameTime = 0;
      this.transitionTo("PLAYING");
      this.audio.play("level-start");
    }

    restart() {
      this.startLevel(state.currentLevel);
    }

    resetVehicle(level = LEVELS[state.currentLevel]) {
      const start = level.vehicleStart || { x: 540, y: 449 };
      Object.assign(state.vehicle, {
        position: { x: start.x, y: start.y },
        velocity: { x: 0, y: 0 },
        acceleration: { x: 0, y: 0 },
        throttleInput: 0,
        steeringInput: 0,
        rotation: 0,
        wheelRotation: 0,
        suspensionOffset: 0,
        suspensionVelocity: 0,
        movementBob: 0,
        reflectorRotation: 0,
        targetReflectorRotation: 0,
        reflectorLocked: false,
        reflectorPivot: { x: 13, y: -31 },
      });
      this.lastReflectorTarget = state.vehicle.targetReflectorRotation;
    }

    returnToMenu() {
      state.menuPanel = "main";
      state.outcome = "playing";
      this.stopEngineSound();
      this.transitionTo("MENU");
      this.hazards = [];
      this.previousHazardStates.length = 0;
    }

    finish(outcome) {
      if (state.gameState !== "PLAYING") {
        return;
      }
      state.outcome = outcome;
      this.stopEngineSound();
      if (outcome === "victory") {
        const previousBest = state.bestTimes[state.currentLevel];
        const previousBestScore = state.bestScores[state.currentLevel];
        if (previousBest === null || state.levelTime < previousBest) {
          state.bestTimes[state.currentLevel] = state.levelTime;
        }
        state.bestScores[state.currentLevel] = Math.max(previousBestScore, state.score);
        if (state.currentLevel < LEVELS.length - 1) {
          state.unlockedLevel = Math.max(state.unlockedLevel, state.currentLevel + 1);
        }
        saveProgress();
        this.transitionTo(
          state.currentLevel === LEVELS.length - 1 ? "GAME_COMPLETE" : "LEVEL_COMPLETE",
        );
        this.audio.play("victory");
      } else {
        this.transitionTo("GAME_OVER");
        this.audio.play("failure");
      }
    }

    toggleMute() {
      state.muted = !state.muted;
      this.audio.setMuted(state.muted);
      saveProgress();
    }

    toggleMusic() {
      state.musicEnabled = !state.musicEnabled;
      this.audio.setMusicEnabled(state.musicEnabled);
      saveProgress();
    }

    setAudioVolume(volume) {
      state.audioVolume = Math.max(0, Math.min(1, volume));
      this.audio.setVolume(state.audioVolume);
      saveProgress();
    }

    stopEngineSound() {
      if (this.engineSoundActive) {
        this.audio.setEngine(false, 0);
        this.engineSoundActive = false;
      }
    }

    getHint() {
      const level = this.levelManager.currentLevel;
      const warning = this.hazards.find((hazard) => hazard.state === "warning");
      if (warning) {
        return "A knot is about to erupt. Press 2, then click its glowing ring to prune it.";
      }
      if (this.hazards.some((hazard) => hazard.state === "active")) {
        return "An active knot can stop the cart. Drive away until its glow fades.";
      }

      if (state.activeTool === "pruner") {
        const pruned = state.prunedCanopies[state.currentLevel];
        const available = (level.canopySurfaces || []).filter(
          (surface) => surface.prunable && !pruned.has(surface.id),
        ).length;
        return available > 0
          ? "Click a branch highlighted in gold to remove an obstruction or reflector."
          : "No pruning actions remain. Press 1 to aim the reflector and route the beam.";
      }

      const nextReceiverIndex = state.receiverProgress[state.currentLevel].findIndex(
        (receiver) => !receiver.activated,
      );
      if (nextReceiverIndex < 0) {
        return "All light targets are charged. Keep clear of the active knots.";
      }
      const receiver = level.receivers[nextReceiverIndex];
      const route = this.opticalScene.routes.find((entry) => entry.id === receiver.id);
      if (route && route.reached) {
        return `Keep the reflected beam on ${receiver.label}; hold it there until the charge fills.`;
      }
      if (this.opticalScene.mirrorReflection) {
        return `Adjust the reflector and follow the beam toward ${receiver.label}. A gold bumper can redirect it.`;
      }
      return `Aim the reflector toward incoming light, then guide its reflection to ${receiver.label}.`;
    }

    updateAccessibleStatus() {
      let message;
      if (state.gameState === "MENU") {
        message = state.menuPanel === "main"
          ? "Main menu. Press Enter to play, or use the pointer to choose a level, read the controls, or change audio settings."
          : state.menuPanel === "instructions"
            ? "Controls and instructions. Press Escape or select Back to return to the menu."
            : state.menuPanel === "audio"
              ? `Audio settings. Sound is ${state.muted ? "muted" : "on"}; background music is ${state.musicEnabled ? "on" : "off"}; volume is ${Math.round(state.audioVolume * 100)} percent.`
              : "Exit confirmation. Close this tab when ready, or return to the menu.";
      } else if (state.gameState === "LEVEL_SELECT") {
        message = `Level selection. Terrace ${state.selectedLevel + 1} is selected. Use Left and Right to choose an unlocked terrace, Enter to begin, or Escape to return.`;
      } else if (state.gameState === "PLAYING") {
        const progress = state.receiverProgress[state.currentLevel];
        const activated = progress.filter((receiver) => receiver.activated).length;
        const tool = state.activeTool === "reflector" ? "reflector" : "pruning";
        message = `${this.levelManager.currentLevel.name}. ${activated} of ${progress.length} light targets activated. ${tool} tool selected. Press P or Escape to pause.`;
        if (state.currentLevel === 0) {
          const step = state.tutorialProgress.findIndex((completed) => !completed);
          if (step >= 0) {
            const instruction = LEVELS[0].tutorial[step].replace(/^\d+\s+/, "");
            message += ` Tutorial ${step + 1} of ${state.tutorialProgress.length}: ${instruction}`;
          } else {
            message += " Tutorial complete.";
          }
        }
        message += " Press H to toggle a hint.";
        if (state.showHint) {
          message += ` Hint: ${this.getHint()}`;
        }
      } else if (state.gameState === "PAUSED") {
        message = state.pausedByVisibility
          ? "Game paused because this tab was hidden. Press Enter or select Resume to continue."
          : "Game paused. Press P, Escape, Enter, or select Resume to continue.";
      } else if (state.gameState === "LEVEL_COMPLETE") {
        message = `${this.levelManager.currentLevel.name} restored. Press Enter or select Continue to start the next terrace.`;
      } else if (state.gameState === "GAME_COMPLETE") {
        message = "Garden restored. All light targets are active. Select Return to Menu to play again.";
      } else {
        message = state.outcome === "timeout"
          ? "Time ran out. Select Try Again to restart this terrace, or Return to Menu."
          : "An active branch knot stopped the cart. Select Try Again to restart this terrace, or Return to Menu.";
      }

      if (message !== this.lastAccessibleStatus) {
        this.statusElement.textContent = message;
        this.lastAccessibleStatus = message;
      }
    }

    render() {
      const level = this.levelManager.currentLevel;
      const receiverProgress = state.receiverProgress[state.currentLevel];
      let debugData = null;
      if (state.debugCollisions) {
        debugData = {
          vehicleBounds: this.collision.getVehicleBounds(this.vehicle),
          colliders: this.collisionList,
          hazards: this.hazards,
        };
      }
      this.renderer.render(
        level,
        state.player,
        this.vehicle,
        this.opticalScene,
        state.elapsedTime,
        receiverProgress,
        this.hazards,
        state.collisionFlash,
        state.collisionFlashX,
        debugData,
      );
      this.renderer.drawInteractionOverlay(
        level,
        this.input.pointerPosition,
        state.activeTool,
        this.vehicle,
        this.hazards,
        state.elapsedTime,
      );

      if (state.gameState === "PLAYING" || state.gameState === "PAUSED") {
        this.hud.renderGameplay(
          level,
          state.currentLevel,
          this.vehicle,
          receiverProgress,
          this.hazards,
          state.levelTime,
          state.muted,
          state.activeTool,
          state.toolFeedback,
          state.toolFeedbackTime,
          state.routeFeedback,
          state.routeFeedbackTime,
          state.showHint ? this.getHint() : "",
        );
      }
      this.hud.renderMenu(this.input.pointerPosition);
      this.updateAccessibleStatus();

      if (state.transitionAlpha < 1) {
        this.context.save();
        const progress = state.transitionAlpha;
        const easedProgress = progress * progress * (3 - 2 * progress);
        this.context.globalAlpha = 1 - easedProgress;
        this.context.fillStyle = "#0b1518";
        this.context.fillRect(0, 0, WIDTH, HEIGHT);
        this.context.restore();
      }
    }
  }

  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error('Required game canvas "#game-canvas" was not found.');
  }

  new Game(canvas).start();
})();
