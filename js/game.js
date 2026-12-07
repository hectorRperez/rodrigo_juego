/* =========================================================
   EVOLUTION OF A WARRIOR — logica principal
   JavaScript vanilla | sin dependencias
   ========================================================= */
(function () {
  "use strict";

  const D = window.EOW_DATA;
  const C = D.CONFIG;
  const STAGES = D.STAGES;
  const FISH = D.FISH;
  const Audio = window.EOWAudio;

  /* -------------------------------------------------------
     Helpers
     ------------------------------------------------------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const nowMs = () => (window.performance && performance.now ? performance.now() : Date.now());

  function formatHearts(halfHearts) {
    const hearts = halfHearts / 2;
    return Number.isInteger(hearts) ? String(hearts) : hearts.toFixed(1).replace(".0", "");
  }

  function damageText(halfHearts) {
    if (!halfHearts || halfHearts <= 0) return "SIN GOLPES";
    if (halfHearts === 1) return "MEDIO CORAZON";
    if (halfHearts === 2) return "1 CORAZON";
    return formatHearts(halfHearts) + " CORAZONES";
  }

  function weightedFish() {
    const total = FISH.reduce((sum, f) => sum + f.weight, 0);
    let roll = Math.random() * total;
    for (const fish of FISH) {
      roll -= fish.weight;
      if (roll <= 0) return fish;
    }
    return FISH[0];
  }

  /* -------------------------------------------------------
     Referencias del DOM
     ------------------------------------------------------- */
  const app = $("#app");
  const ui = {
    title: $("#screen-title"),
    game: $("#screen-game"),
    bgLand: $("#bg-land"),
    bgWater: $("#bg-water"),
    nightLayer: $("#night-layer"),
    dayChip: $("#day-chip"),
    stageChip: $("#stage-chip"),
    hearts: $("#hearts"),
    xpBar: $("#xp-bar"),
    xpLabel: $(".xp-label"),
    pet: $("#pet"),
    petImg: $("#pet-img"),
    zzz: $("#zzz"),
    foodSegs: $all(".food-seg"),
    hotbarSlots: $("#hotbar-slots"),
    hint: $("#hint"),
    toasts: $("#toasts"),
    sleepBtn: $("#btn-sleep"),
    sleepImg: $("#btn-sleep-img"),
    healBtn: $("#btn-heal"),
    fightBtn: $("#btn-fight"),
    fightCooldown: $("#fight-cooldown"),
    helpBtn: $("#btn-help"),
    inventoryBtn: $("#btn-inventory"),
    titleBest: $("#title-best"),
    titleSaveLabel: $("#title-save-label"),
    newGameBtn: $("#btn-new"),
    startBtn: $("#btn-start"),
    gameParticles: $("#game-particles"),
    titleParticles: $("#title-particles"),

    overlayInventory: $("#overlay-inventory"),
    overlayBattle: $("#overlay-battle"),
    overlayResult: $("#overlay-result"),
    overlayEvolve: $("#overlay-evolve"),
    overlayIntro: $("#overlay-intro"),
    overlayGameover: $("#overlay-gameover"),
    inventoryGrid: $("#inventory-grid"),
    inventoryCount: $("#inventory-count"),
    inventoryEmpty: $("#inventory-empty"),
    battleField: $("#battle-field"),
    battlePlayer: $("#battle-player"),
    battleHearts: $("#battle-hearts"),
    battleTimer: $("#battle-timer"),
    battleHint: $("#battle-hint"),
    battleFloaters: $("#battle-floaters"),
    battleFlash: $("#battle-flash"),
    battleExit: $("#btn-battle-exit"),
    resultEyebrow: $("#result-eyebrow"),
    resultTitle: $("#result-title"),
    resultFish: $("#result-fish"),
    resultXp: $("#result-xp"),
    resultDamage: $("#result-damage"),
    resultNote: $("#result-note"),
    evolveEyebrow: $("#evolve-eyebrow"),
    evolveTitle: $(".evolve-title"),
    evolveStage: $(".evolve-stage"),
    evolveImg: $("#evolve-img"),
    evolveName: $("#evolve-name"),
    evolveTag: $("#evolve-tag"),
    evolveDesc: $("#evolve-desc"),
    evolveBtn: $("#btn-evolve"),
    gameoverEyebrow: $("#gameover-eyebrow"),
    goDays: $("#go-days"),
    goStage: $("#go-stage"),
    goFish: $("#go-fish"),
    gameoverRecord: $("#gameover-record"),
  };

  ui.overlays = {
    inventory: ui.overlayInventory,
    battle: ui.overlayBattle,
    result: ui.overlayResult,
    evolve: ui.overlayEvolve,
    intro: ui.overlayIntro,
    gameover: ui.overlayGameover,
  };

  /* -------------------------------------------------------
     Variables de sesion
     ------------------------------------------------------- */
  let state = null;
  let started = false;
  let paused = true;
  let activeOverlay = null;
  let gameOverActive = false;
  let evolutionPending = false;
  let eatingLock = false;
  let hintTimer = 0;
  let saveTick = 0;
  let newGameArmed = false;
  let newGameArmTimer = 0;
  let introShownEver = false;

  let soundEnabled = true;
  try {
    const storedSound = localStorage.getItem(C.soundKey);
    if (storedSound !== null) soundEnabled = storedSound === "1";
    introShownEver = localStorage.getItem("eow_intro_seen") === "1";
  } catch (err) {
    /* localStorage puede estar bloqueado; el juego sigue funcionando */
  }
  Audio.setEnabled(soundEnabled);

  /* -------------------------------------------------------
     Estado y guardado
     ------------------------------------------------------- */
  function freshState() {
    return {
      v: 1,
      stage: 0,
      hp: C.maxHp,
      food: 3,
      xp: 0,
      day: 1,
      phase: "day",
      inventory: [1, 3],
      fightCd: 0,
      hungerClock: 0,
      starveClock: 0,
      sleepClock: 0,
      sleepXp: 0,
      totals: {
        fishCaught: 0,
        fishEaten: 0,
        battles: 0,
        evolutions: 0,
        damage: 0,
      },
      flags: { introSeen: false },
      startedAt: Date.now(),
      savedAt: Date.now(),
    };
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== "object") return null;
    const clean = freshState();
    clean.stage = clamp(Number(raw.stage) || 0, 0, 2);
    clean.hp = Number(raw.hp);
    if (!Number.isFinite(clean.hp) || clean.hp <= 0) clean.hp = C.maxHp;
    clean.hp = clamp(Math.round(clean.hp), 1, C.maxHp);
    clean.food = clamp(Math.round(Number(raw.food)), 0, C.maxFood) || 0;
    clean.xp = Math.max(0, Number(raw.xp) || 0);
    clean.day = Math.max(1, Math.round(Number(raw.day)) || 1);
    clean.phase = "day";
    clean.fightCd = clamp(Number(raw.fightCd) || 0, 0, 99);
    clean.hungerClock = clamp(Number(raw.hungerClock) || 0, 0, C.foodInterval);
    clean.starveClock = clamp(Number(raw.starveClock) || 0, 0, C.starveInterval);
    clean.sleepClock = 0;
    clean.sleepXp = 0;
    clean.inventory = Array.isArray(raw.inventory)
      ? raw.inventory
          .map((id) => Number(id))
          .filter((id) => FISH.some((f) => f.id === id))
          .slice(0, C.maxInventory)
      : [];
    if (raw.totals && typeof raw.totals === "object") {
      Object.keys(clean.totals).forEach((key) => {
        clean.totals[key] = Math.max(0, Number(raw.totals[key]) || 0);
      });
    }
    if (raw.flags && typeof raw.flags === "object") {
      clean.flags.introSeen = !!raw.flags.introSeen;
    }
    clean.startedAt = Number(raw.startedAt) || Date.now();
    return clean;
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(C.saveKey);
      if (!raw) return null;
      return sanitizeState(JSON.parse(raw));
    } catch (err) {
      return null;
    }
  }

  function persist() {
    if (!state) return;
    state.savedAt = Date.now();
    try {
      localStorage.setItem(C.saveKey, JSON.stringify(state));
    } catch (err) {
      /* sin persistencia: la partida sigue en memoria */
    }
  }

  function readBest() {
    try {
      const raw = localStorage.getItem(C.bestKey);
      if (!raw) return null;
      const best = JSON.parse(raw);
      if (!best || typeof best !== "object") return null;
      return {
        days: Math.max(1, Number(best.days) || 1),
        stage: clamp(Number(best.stage) || 0, 0, 2),
        fish: Math.max(0, Number(best.fish) || 0),
      };
    } catch (err) {
      return null;
    }
  }

  function pushBest() {
    if (!state) return readBest();
    const current = readBest() || { days: 1, stage: 0, fish: 0 };
    const next = {
      days: Math.max(current.days, state.day),
      stage: Math.max(current.stage, state.stage),
      fish: Math.max(current.fish, state.totals.fishCaught),
    };
    try {
      localStorage.setItem(C.bestKey, JSON.stringify(next));
    } catch (err) {
      /* ignorar */
    }
    return next;
  }

  function refreshTitle() {
    const save = loadSave();
    const best = readBest();
    const hasSave = !!save;
    ui.startBtn.setAttribute("aria-label", hasSave ? "Continuar partida" : "Iniciar partida");
    ui.titleSaveLabel.classList.toggle("is-hidden", !hasSave);
    ui.newGameBtn.classList.toggle("is-hidden", !hasSave);

    if (best && (best.stage > 0 || best.days > 1 || best.fish > 0)) {
      ui.titleBest.classList.remove("is-hidden");
      ui.titleBest.innerHTML =
        "RECORD: DIA " + best.days + " | ETAPA " + (best.stage + 1) +
        "<br>PECES ATRAPADOS: " + best.fish;
    } else {
      ui.titleBest.classList.add("is-hidden");
    }
  }

  /* -------------------------------------------------------
     Utilidades de interfaz
     ------------------------------------------------------- */
  function setScreen(name) {
    const isTitle = name === "title";
    ui.title.classList.toggle("is-active", isTitle);
    ui.game.classList.toggle("is-active", !isTitle);
  }

  function openOverlay(name) {
    const el = ui.overlays[name];
    if (!el) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    activeOverlay = name;
    paused = true;
    document.body.classList.add("has-overlay");
    const focusTarget = el.querySelector(".primary-button, .back-button, .inv-slot, button:not([disabled])");
    if (focusTarget && typeof focusTarget.focus === "function") {
      window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 80);
    }
  }

  function closeOverlay(name) {
    const el = ui.overlays[name];
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    if (activeOverlay === name) activeOverlay = null;
    if (!anyOverlayOpen() && started && !battle.active && !gameOverActive) {
      paused = false;
      document.body.classList.remove("has-overlay");
    }
  }

  function closeAllOverlays() {
    Object.keys(ui.overlays).forEach((key) => {
      ui.overlays[key].classList.remove("is-open");
      ui.overlays[key].setAttribute("aria-hidden", "true");
    });
    activeOverlay = null;
    document.body.classList.remove("has-overlay");
    if (started && !battle.active && !gameOverActive) paused = false;
  }

  function anyOverlayOpen() {
    return Object.keys(ui.overlays).some((key) => ui.overlays[key].classList.contains("is-open"));
  }

  function toast(message, type) {
    const node = document.createElement("div");
    node.className = "toast" + (type ? " toast--" + type : "");
    node.textContent = message;
    ui.toasts.appendChild(node);
    while (ui.toasts.children.length > 3) {
      ui.toasts.removeChild(ui.toasts.firstElementChild);
    }
    window.setTimeout(() => {
      node.classList.add("is-out");
      window.setTimeout(() => node.remove(), 320);
    }, 2700);
  }

  function setHint(message, duration) {
    ui.hint.textContent = message;
    ui.hint.classList.remove("is-hidden");
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      ui.hint.classList.add("is-hidden");
    }, duration || 6500);
  }

  function updateSoundUI() {
    $all(".sound-toggle").forEach((btn) => {
      btn.classList.toggle("is-muted", !soundEnabled);
      btn.setAttribute("aria-label", soundEnabled ? "Silenciar sonido" : "Activar sonido");
      btn.setAttribute("aria-pressed", String(!soundEnabled));
      btn.title = soundEnabled ? "Sonido activado" : "Sonido desactivado";
    });
  }

  function play(soundName) {
    if (!soundEnabled) return;
    Audio.init();
    if (Audio.sfx[soundName]) Audio.sfx[soundName]();
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    Audio.setEnabled(soundEnabled);
    updateSoundUI();
    try {
      localStorage.setItem(C.soundKey, soundEnabled ? "1" : "0");
    } catch (err) {
      /* ignorar */
    }
    if (state) {
      state.sound = soundEnabled;
      persist();
    }
    if (soundEnabled) {
      Audio.init();
      Audio.sfx.click();
    }
  }

  /* -------------------------------------------------------
     Render
     ------------------------------------------------------- */
  function stageData() {
    return STAGES[state.stage];
  }

  function currentPetPose() {
    if (!state) return "base";
    if (state.phase === "night") return "sleep";
    if (state.hp <= 4) return "hurt";
    return "base";
  }

  function heartsIndex() {
    return clamp(9 - state.hp, 1, 9);
  }

  function xpFilledSegments() {
    if (!state) return 0;
    if (state.stage >= 2) return 5;
    const need = STAGES[state.stage].xpToNext || 1;
    return clamp(Math.floor((state.xp / need) * 5), 0, 5);
  }

  function xpBarIndex() {
    return 6 - xpFilledSegments();
  }

  function renderHearts(target) {
    if (!state) return;
    const src = D.hearts(heartsIndex());
    const alt = "Vida: " + formatHearts(state.hp) + " de 4 corazones";
    if (target === "battle") {
      ui.battleHearts.src = src;
      ui.battleHearts.alt = alt;
    } else {
      ui.hearts.src = src;
      ui.hearts.alt = alt;
    }
  }

  function pulseHearts() {
    ui.hearts.classList.remove("is-hurt");
    void ui.hearts.offsetWidth;
    ui.hearts.classList.add("is-hurt");
  }

  function renderFood() {
    if (!state) return;
    ui.foodSegs.forEach((seg, index) => {
      const on = index < state.food;
      seg.classList.toggle("is-on", on);
      seg.classList.toggle("is-low", state.food <= 1);
    });
  }

  function renderFightCooldown() {
    if (!state) return;
    const cooling = state.fightCd > 0;
    ui.fightCooldown.classList.toggle("is-hidden", !cooling);
    ui.fightCooldown.textContent = cooling ? String(state.fightCd) : "0";
    ui.fightBtn.classList.toggle("is-disabled", cooling || state.phase === "night");
  }

  function renderHotbar() {
    if (!state) return;
    ui.hotbarSlots.innerHTML = "";
    for (let index = 0; index < 3; index++) {
      const fishId = state.inventory[index];
      const fish = FISH.find((f) => f.id === fishId);
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "hotbar-slot" + (fish ? "" : " is-empty");
      if (fish) {
        slot.dataset.invIndex = String(index);
        slot.setAttribute("aria-label", "Comerte " + fish.name.toLowerCase());
        const img = document.createElement("img");
        img.src = fish.icon;
        img.alt = "";
        img.draggable = false;
        slot.appendChild(img);
      } else {
        slot.dataset.empty = "1";
        slot.setAttribute("aria-label", "Espacio vacio. Abre el inventario.");
      }
      ui.hotbarSlots.appendChild(slot);
    }
  }

  function renderInventory() {
    if (!state) return;
    ui.inventoryGrid.innerHTML = "";
    for (let index = 0; index < C.maxInventory; index++) {
      const fishId = state.inventory[index];
      const fish = FISH.find((f) => f.id === fishId);
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "inv-slot" + (fish ? "" : " inv-slot--empty");
      slot.dataset.index = String(index);
      if (fish) {
        slot.setAttribute("aria-label", "Comerte " + fish.name.toLowerCase());
        const img = document.createElement("img");
        img.className = "fish-icon";
        img.src = fish.icon;
        img.alt = "";
        img.draggable = false;
        slot.appendChild(img);
      } else {
        slot.disabled = true;
        slot.tabIndex = -1;
        slot.setAttribute("aria-hidden", "true");
      }
      ui.inventoryGrid.appendChild(slot);
    }
    ui.inventoryCount.textContent = String(state.inventory.length);
    ui.inventoryEmpty.classList.toggle("is-hidden", state.inventory.length > 0);
  }

  function render() {
    if (!state) return;
    const stage = stageData();
    const pose = currentPetPose();
    const stageClass = "stage-" + (state.stage + 1);

    ui.game.classList.remove("stage-1", "stage-2", "stage-3");
    ui.game.classList.add(stageClass);
    ui.game.classList.toggle("is-night", state.phase === "night");
    ui.game.classList.toggle("is-sleeping", state.phase === "night");

    const newSrc = D.stageAsset(state.stage, pose);
    if (ui.petImg.getAttribute("src") !== newSrc) {
      ui.petImg.src = newSrc;
      ui.pet.classList.remove("is-swapping");
      void ui.pet.offsetWidth;
      ui.pet.classList.add("is-swapping");
      window.setTimeout(() => ui.pet.classList.remove("is-swapping"), 500);
    }
    ui.petImg.alt = "Tu " + stage.name.toLowerCase();
    ui.pet.classList.toggle("is-hurt", pose === "hurt");

    renderHearts();
    renderFood();
    renderHotbar();
    renderFightCooldown();

    ui.hearts.classList.remove("is-hurt");
    ui.xpBar.src = D.xpBar(xpBarIndex());
    ui.xpLabel.textContent = state.stage >= 2 ? "MAX" : "EVO";
    ui.dayChip.textContent = "DIA " + state.day;
    ui.stageChip.textContent = "ETAPA " + (state.stage + 1);

    ui.sleepImg.src = state.phase === "night" ? "assets/ui/btn-wake.png" : "assets/ui/btn-sleep.png";
    ui.sleepBtn.setAttribute("aria-label", state.phase === "night" ? "Despertar" : "Dormir");
    ui.sleepBtn.title = state.phase === "night" ? "Despertar" : "Dormir";

    const healDisabled = state.hp >= C.maxHp || state.inventory.length === 0 || state.phase === "night";
    ui.healBtn.classList.toggle("is-disabled", healDisabled);
    const fightDisabled = state.fightCd > 0 || state.phase === "night";
    ui.fightBtn.classList.toggle("is-disabled", fightDisabled);

    ui.gameParticles.classList.toggle("particles--land", stage.bg === "land");

    if (ui.overlayInventory.classList.contains("is-open")) renderInventory();
    if (battle.active) renderHearts("battle");
  }

  /* -------------------------------------------------------
     Particulas ambientales
     ------------------------------------------------------- */
  function fillParticles(container, count) {
    if (!container) return;
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("i");
      dot.style.setProperty("--x", Math.round(Math.random() * 100) + "%");
      dot.style.setProperty("--size", (2 + Math.random() * 3).toFixed(1) + "px");
      dot.style.setProperty("--dur", (9 + Math.random() * 12).toFixed(1) + "s");
      dot.style.setProperty("--delay", (-Math.random() * 20).toFixed(1) + "s");
      dot.style.setProperty("--drift", Math.round(Math.random() * 70 - 35) + "px");
      container.appendChild(dot);
    }
  }

  /* -------------------------------------------------------
     Entrar / salir de la partida
     ------------------------------------------------------- */
  function enterGame() {
    setScreen("game");
    started = true;
    paused = false;
    document.body.classList.remove("has-overlay");
    setHint(
      state.flags.introSeen
        ? "TOCA UN PEZ DE LA BARRA PARA COMER."
        : "TOCA LOS PECES DE LA BARRA PARA COMER.",
      7000
    );
    render();
  }

  function newGame(skipIntro) {
    state = freshState();
    gameOverActive = false;
    evolutionPending = false;
    eatingLock = false;
    battle.abort();
    closeAllOverlays();
    persist();
    enterGame();
    if (!skipIntro && !introShownEver) {
      paused = true;
      window.setTimeout(() => openOverlay("intro"), 360);
    }
    pushBest();
  }

  function continueGame(saved) {
    state = saved;
    gameOverActive = false;
    evolutionPending = false;
    eatingLock = false;
    state.phase = "day";
    state.sleepClock = 0;
    closeAllOverlays();
    enterGame();
    toast("DIA " + state.day + " | ETAPA " + (state.stage + 1) + ". TU CRIATURA TE ESPERABA.", "good");
    setHint("BIENVENIDO DE NUEVO. SIGUE CAZANDO Y EVOLUCIONANDO.", 6000);
    persist();
    refreshTitle();
    if (state.stage < 2 && state.xp >= STAGES[state.stage].xpToNext) {
      scheduleEvolution();
    }
  }

  function showTitle() {
    started = false;
    paused = true;
    battle.abort();
    closeAllOverlays();
    state = null;
    gameOverActive = false;
    activeOverlay = null;
    setScreen("title");
    refreshTitle();
    updateSoundUI();
    newGameArmed = false;
    window.clearTimeout(newGameArmTimer);
    ui.newGameBtn.textContent = "NUEVA PARTIDA";
    document.body.classList.remove("has-overlay");
  }

  /* -------------------------------------------------------
     Acciones del jugador
     ------------------------------------------------------- */
  function eatFish(index, sourceElement) {
    if (!state || state.phase === "night") {
      toast("TU CRIATURA ESTA DORMIDA. TOCA LA LUNA PARA DESPERTAR.", "bad");
      return;
    }
    if (eatingLock) return;
    const fishId = state.inventory[index];
    const fish = FISH.find((f) => f.id === fishId);
    if (!fish) {
      render();
      return;
    }
    if (state.food >= C.maxFood) {
      play("click");
      toast("YA ESTAS LLENO. GUARDA ESE PEZ PARA MAS TARDE.", "bad");
      return;
    }

    eatingLock = true;
    if (sourceElement) {
      sourceElement.classList.add("is-eating");
      const inInventory = sourceElement.closest("#inventory-grid");
      if (inInventory && !sourceElement.querySelector(".selector")) {
        const selector = document.createElement("img");
        selector.className = "selector";
        selector.src = "assets/ui/selector.png";
        selector.alt = "";
        selector.draggable = false;
        sourceElement.appendChild(selector);
      }
    }

    state.inventory.splice(index, 1);
    state.food = Math.min(C.maxFood, state.food + fish.food);
    state.totals.fishEaten += 1;
    addXp(fish.xp);
    play("eat");
    toast("+" + fish.food + " SACIEDAD | +" + fish.xp + " EVO", "good");
    setHint("BUEN PROVECHO. COME Y CAZA PARA EVOLUCIONAR.", 3500);
    persist();
    window.setTimeout(() => {
      render();
      eatingLock = false;
    }, 210);
  }

  function collectFish(fishId) {
    if (!state) return { xp: 0, stored: false };
    const fish = FISH.find((f) => f.id === fishId) || FISH[0];
    let xp = fish.xp;
    let stored = false;
    if (state.inventory.length < C.maxInventory) {
      state.inventory.push(fish.id);
      stored = true;
    } else {
      xp += 1;
    }
    state.totals.fishCaught += 1;
    addXp(xp);
    persist();
    return { xp, stored, fish };
  }

  function heal() {
    if (!state || battle.active) return;
    if (state.phase === "night") {
      toast("NO PUEDES CURARTE MIENTRAS DUERMES.", "bad");
      return;
    }
    if (state.hp >= C.maxHp) {
      play("click");
      toast("TU SALUD YA ESTA AL MAXIMO.", "bad");
      return;
    }
    if (state.inventory.length === 0) {
      play("click");
      toast("NECESITAS UN PEZ PARA CURARTE. ¡VE A PELEAR!", "bad");
      return;
    }

    const fishId = state.inventory.shift();
    const fish = FISH.find((f) => f.id === fishId);
    state.hp = clamp(state.hp + C.healAmount, 0, C.maxHp);
    play("heal");
    toast("+1 CORAZON | USaste " + (fish ? fish.name : "UN PEZ"), "good");
    setHint("CURADO. RECUERDA QUE CADA PEZ TAMBIEN ALIMENTA.", 4000);
    ui.pet.classList.remove("is-swapping");
    void ui.pet.offsetWidth;
    ui.pet.classList.add("is-swapping");
    window.setTimeout(() => ui.pet.classList.remove("is-swapping"), 500);
    render();
    persist();
  }

  function beginSleep() {
    if (!state || battle.active) return;
    if (state.phase === "night") {
      wakeUp(false);
      return;
    }
    play("sleep");
    state.phase = "night";
    state.sleepClock = 0;
    state.sleepXp = 0;
    state.starveClock = 0;
    render();
    toast("DESCANSANDO... LA VIDA SE RECUPERA POCO A POCO.", "good");
    setHint("TOCA LA LUNA CUANDO QUIERAS DESPERTAR.", 5000);
    persist();
  }

  function wakeUp(auto) {
    if (!state || state.phase !== "night") return;
    ui.toasts.innerHTML = "";
    const rested = state.sleepClock;
    state.phase = "day";
    state.sleepClock = 0;
    state.sleepXp = 0;
    state.day += 1;
    state.starveClock = 0;
    play("wake");
    render();
    pushBest();
    persist();
    toast("DIA " + state.day + " | " + (auto ? "HAS DESPERTADO SOLO." : "HAS DESPERTADO."), "good");
    setHint("NUEVO DIA. CAZA, COME Y EVOLUCIONA.", 5000);
    if (rested >= 4) {
      toast("EL DESCANSO TE DEVOLVIO VIDA.", "good");
    }
    window.setTimeout(tryEvolve, 300);
  }

  function addXp(amount) {
    if (!state || amount <= 0) return;
    state.xp += amount;
    ui.xpBar.src = D.xpBar(xpBarIndex());
    ui.xpLabel.textContent = state.stage >= 2 ? "MAX" : "EVO";
    if (state.stage < 2 && state.xp >= STAGES[state.stage].xpToNext) {
      scheduleEvolution();
    }
  }

  function scheduleEvolution() {
    if (evolutionPending) return;
    evolutionPending = true;
    window.setTimeout(tryEvolve, 620);
  }

  function tryEvolve() {
    if (!state || state.stage >= 2) {
      evolutionPending = false;
      return;
    }
    if (state.xp < STAGES[state.stage].xpToNext) {
      evolutionPending = false;
      return;
    }
    if (battle.active || state.phase === "night" || gameOverActive) {
      evolutionPending = true;
      return;
    }
    evolutionPending = false;
    evolveNow();
  }

  function evolveNow() {
    if (!state || state.stage >= 2) return;
    state.stage += 1;
    state.xp = 0;
    state.hp = C.maxHp;
    state.food = C.maxFood;
    state.totals.evolutions += 1;
    const stage = stageData();

    closeOverlay("inventory");
    closeOverlay("result");
    play("evolve");

    ui.evolveEyebrow.textContent = stage.id === 3 ? "LA EVOLUCION CULMINA" : "LA EVOLUCION CONTINUA";
    ui.evolveTitle.textContent = stage.id === 3 ? "¡FORMA FINAL!" : "¡EVOLUCION!";
    ui.evolveImg.src = D.stageAsset(state.stage, "base");
    ui.evolveImg.alt = stage.name;
    ui.evolveStage.className = "evolve-stage stage-" + (state.stage + 1);
    ui.evolveName.textContent = stage.name;
    ui.evolveTag.textContent = stage.tag;
    ui.evolveDesc.textContent = stage.desc;
    ui.evolveBtn.textContent = stage.id === 3 ? "SEGUIR JUGANDO" : "CONTINUAR";

    render();
    pushBest();
    persist();
    openOverlay("evolve");
  }

  function closeEvolution() {
    closeOverlay("evolve");
    render();
    const stage = stageData();
    setHint("AHORA ERES " + stage.name + ". LA AVENTURA CONTINUA.", 6000);
    toast("ETAPA " + (state.stage + 1) + " | " + stage.name, "good");
    if (state.stage === 2) {
      window.setTimeout(() => toast("¡HAS ALCANZADO LA FORMA FINAL! SIGUE SOBREVIVIENDO.", "good"), 900);
    }
    persist();
  }

  /* -------------------------------------------------------
     Dano, muerte y game over
     ------------------------------------------------------- */
  function hurt(amount, reason) {
    if (!state || gameOverActive) return;
    state.hp = clamp(state.hp - amount, 0, C.maxHp);
    state.totals.damage += amount;
    play("hurt");
    pulseHearts();
    renderHearts(battle.active ? "battle" : undefined);
    if (state.hp <= 0) {
      if (battle.active) {
        battle.finish(true);
      } else {
        gameOver();
      }
      return;
    }
    if (reason === "starve") {
      toast("EL HAMBRE TE DEBILITA. COME UN PEZ CUANTO ANTES.", "bad");
    }
    persist();
  }

  function gameOver() {
    if (gameOverActive) return;
    gameOverActive = true;
    paused = true;
    battle.abort();
    const best = pushBest();
    state.totals.battles = state.totals.battles || 0;
    ui.goDays.textContent = String(state.day);
    ui.goStage.textContent = String(state.stage + 1);
    ui.goFish.textContent = String(state.totals.fishCaught);
    ui.gameoverEyebrow.textContent =
      state.stage >= 2 ? "EL OCEANO RECUERDA TU NOMBRE" : "TU INSTINTO SE APAGO";
    ui.gameoverRecord.textContent = best
      ? "RECORD PERSONAL: DIA " + best.days + " | ETAPA " + (best.stage + 1) + " | " + best.fish + " PECES"
      : "";
    try {
      localStorage.removeItem(C.saveKey);
    } catch (err) {
      /* ignorar */
    }
    play("fail");
    render();
    openOverlay("gameover");
    refreshTitle();
  }

  /* -------------------------------------------------------
     Reloj de supervivencia
     ------------------------------------------------------- */
  function tick() {
    if (!started || !state || paused || gameOverActive || document.hidden) return;
    if (anyOverlayOpen() || battle.active) return;

    if (state.phase === "night") {
      state.sleepClock += 1;

      if (state.sleepClock % 2 === 0 && state.hp < C.maxHp) {
        state.hp = clamp(state.hp + 1, 0, C.maxHp);
        renderHearts();
      }
      if (state.sleepClock % 4 === 0 && state.food < C.maxFood) {
        state.food = Math.min(C.maxFood, state.food + 1);
        renderFood();
      }
      if (state.sleepClock === 3 || state.sleepClock === 6) {
        if (state.sleepXp < 2) {
          state.sleepXp += 1;
          addXp(1);
        }
      }
      if (state.sleepClock === 4) {
        toast("TOCA LA LUNA PARA DESPERTAR CUANDO QUIERAS.", "good");
      }
      if (state.sleepClock >= 14) {
        wakeUp(true);
        return;
      }
      render();
      return;
    }

    if (state.fightCd > 0) {
      state.fightCd -= 1;
      renderFightCooldown();
    }

    if (state.food > 0) {
      state.starveClock = 0;
      state.hungerClock += 1;
      if (state.hungerClock >= C.foodInterval) {
        state.hungerClock = 0;
        state.food -= 1;
        renderFood();
        if (state.food === 0) {
          toast("TIENES HAMBRE. COME UN PEZ DEL INVENTARIO.", "bad");
          setHint("SIN SACIEDAD PERDERAS VIDA. TOCA UN PEZ PARA COMER.", 6000);
        } else {
          toast("SACIEDAD " + state.food + "/4", "bad");
        }
      }
    } else {
      state.starveClock += 1;
      if (state.starveClock >= C.starveInterval) {
        state.starveClock = 0;
        hurt(1, "starve");
        if (!state || gameOverActive) return;
      }
    }

    saveTick += 1;
    if (saveTick >= C.autoSaveEvery) {
      saveTick = 0;
      persist();
    }
  }

  /* -------------------------------------------------------
     Inventario
     ------------------------------------------------------- */
  function openInventory() {
    if (!state || battle.active) return;
    if (state.phase === "night") {
      toast("TU CRIATURA DUERME. DESPIERTALA PARA ABRIR EL INVENTARIO.", "bad");
      return;
    }
    play("click");
    renderInventory();
    openOverlay("inventory");
  }

  function closeInventory() {
    closeOverlay("inventory");
  }

  /* -------------------------------------------------------
     Pelea (minijuego)
     ------------------------------------------------------- */
  const battle = (function () {
    const B = {
      active: false,
      raf: 0,
      last: 0,
      elapsed: 0,
      timeLeft: 0,
      stageIndex: 0,
      fish: [],
      predator: null,
      W: 0,
      H: 0,
      spawnCd: 0.4,
      predatorCd: 2.6,
      hintTimer: 0,
      stats: null,
      field: null,
    };

    function start() {
      if (!state) return;
      if (battle.active) return;
      B.active = true;
      B.stageIndex = state.stage;
      B.elapsed = 0;
      B.timeLeft = STAGES[state.stage].battleTime;
      B.last = 0;
      B.fish = [];
      B.predator = null;
      B.spawnCd = 0.35;
      B.predatorCd = 2.4;
      B.stats = { caught: 0, xp: 0, damage: 0, fled: false, full: false };

      ui.overlayBattle.className =
        "overlay overlay--battle stage-" + (state.stage + 1);
      ui.overlayBattle.setAttribute("aria-hidden", "false");
      ui.battleField.innerHTML = "";
      ui.battleFloaters.innerHTML = "";
      ui.battleTimer.textContent = B.timeLeft + "s";
      ui.battleTimer.classList.remove("is-low");
      ui.battleHint.classList.remove("is-hidden");
      ui.battleFlash.classList.remove("is-hit");
      ui.battlePlayer.src = D.stageAsset(state.stage, "fight");
      renderHearts("battle");

      openOverlay("battle");
      // El campo necesita un frame para tener medidas reales.
      requestAnimationFrame(() => {
        if (!B.active) return;
        resize();
        spawnFish(true);
        spawnFish(true);
        B.last = nowMs();
        B.raf = requestAnimationFrame(loop);
      });

      window.clearTimeout(B.hintTimer);
      B.hintTimer = window.setTimeout(() => {
        ui.battleHint.classList.add("is-hidden");
      }, 4200);

      play("start");
      setHint("TOCA LOS PECES PARA ATRAPARLOS. ¡CUIDADO CON EL DEPREDADOR!", 5000);
    }

    function resize() {
      if (!B.field) B.field = ui.battleField;
      const rect = ui.battleField.getBoundingClientRect();
      B.W = rect.width || 390;
      B.H = rect.height || 844;
    }

    function loop(now) {
      if (!B.active) return;
      if (!B.last) B.last = now;
      const dt = Math.min(0.05, (now - B.last) / 1000);
      B.last = now;
      B.elapsed += dt;
      B.timeLeft = Math.max(0, STAGES[B.stageIndex].battleTime - B.elapsed);

      ui.battleTimer.textContent = Math.ceil(B.timeLeft) + "s";
      ui.battleTimer.classList.toggle("is-low", B.timeLeft <= 5);

      if (B.timeLeft <= 0) {
        finish(false);
        return;
      }

      spawn(dt);
      updateFish(dt);
      updatePredator(dt);
      B.raf = requestAnimationFrame(loop);
    }

    function spawn(dt) {
      B.spawnCd -= dt;
      const maxFish = C.maxFishOnField;
      if (B.spawnCd <= 0 && B.fish.length < maxFish) {
        spawnFish();
        B.spawnCd = 0.52 + Math.random() * 0.5 - B.stageIndex * 0.04;
        if (B.spawnCd < 0.28) B.spawnCd = 0.28;
      }

      B.predatorCd -= dt;
      if (B.predatorCd <= 0 && !B.predator) {
        spawnPredator();
      }
    }

    function spawnFish(initial) {
      const fish = weightedFish();
      const fromLeft = Math.random() > 0.5;
      const speed = B.W * (0.1 + fish.speed / 260);
      const y = B.H * (0.36 + Math.random() * 0.18);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "battle-fish" + (fromLeft ? "" : " is-flipped");
      btn.setAttribute("aria-label", "Atrapar " + fish.name.toLowerCase());
      const img = document.createElement("img");
      img.src = fish.enemy;
      img.alt = "";
      img.draggable = false;
      btn.appendChild(img);

      const entity = {
        el: btn,
        x: initial
          ? B.W * (0.18 + Math.random() * 0.64)
          : fromLeft
          ? -60
          : B.W + 60,
        baseY: y,
        y,
        vx: fromLeft ? speed : -speed,
        phase: Math.random() * Math.PI * 2,
        fish,
        dead: false,
      };
      btn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        catchEntity(entity, ev);
      });
      ui.battleField.appendChild(btn);
      B.fish.push(entity);
      positionFish(entity);
    }

    function positionFish(entity) {
      entity.el.style.left = entity.x + "px";
      entity.el.style.top = entity.y + "px";
    }

    function updateFish(dt) {
      for (let i = B.fish.length - 1; i >= 0; i--) {
        const entity = B.fish[i];
        if (entity.dead) continue;
        entity.x += entity.vx * dt;
        entity.y = entity.baseY + Math.sin(B.elapsed * 2.2 + entity.phase) * (B.H * 0.012);
        positionFish(entity);
        if (entity.x < -90 || entity.x > B.W + 90) {
          removeFish(entity, false);
        }
      }
    }

    function removeFish(entity, caught) {
      entity.dead = true;
      const index = B.fish.indexOf(entity);
      if (index >= 0) B.fish.splice(index, 1);
      if (caught) {
        entity.el.classList.add("is-caught");
        window.setTimeout(() => entity.el.remove(), 300);
      } else {
        entity.el.remove();
      }
    }

    function catchEntity(entity, ev) {
      if (!B.active || entity.dead) return;
      const result = collectFish(entity.fish.id);
      B.stats.caught += 1;
      B.stats.xp += result.xp;
      if (!result.stored) B.stats.full = true;
      play("catchFish");
      floater(
        entity.x,
        entity.y,
        result.stored ? "+1 PEZ" : "¡LLENO! +" + result.xp + " EVO",
        result.stored ? "" : "xp"
      );
      if (ev) {
        const rect = ui.overlayBattle.getBoundingClientRect();
        floater(ev.clientX - rect.left, ev.clientY - rect.top, "+" + result.xp + " EVO", "xp");
      }
      removeFish(entity, true);
      if (result.stored) {
        setHint("¡BUEN TIRO! LOS PECES VAN AL INVENTARIO.", 2400);
      } else {
        setHint("INVENTARIO LLENO: LOS PECES EXTRA DAN EXPERIENCIA.", 3000);
      }
    }

    function spawnPredator() {
      const fromLeft = Math.random() > 0.5;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "battle-predator";
      btn.setAttribute("aria-label", "¡Toca al depredador antes de que te alcance!");
      const img = document.createElement("img");
      img.src = "assets/enemies/predator.png";
      img.alt = "";
      img.draggable = false;
      btn.appendChild(img);

      const startY = B.H * 0.34;
      const targetY = B.H * 0.605;
      const entity = {
        el: btn,
        x: B.W * (0.24 + Math.random() * 0.52),
        y: startY,
        targetY,
        vy: (targetY - startY) / 3.1,
        phase: Math.random() * Math.PI * 2,
        dead: false,
      };
      btn.style.left = entity.x + "px";
      btn.style.top = entity.y + "px";
      btn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        hitPredator(entity);
      });
      ui.battleField.appendChild(btn);
      B.predator = entity;
      play("predator");
      floater(entity.x, startY + B.H * 0.065, "¡DEPREDADOR!", "bad");
    }

    function updatePredator(dt) {
      const entity = B.predator;
      if (!entity || entity.dead) return;
      entity.y += entity.vy * dt;
      entity.x += Math.sin(B.elapsed * 3.1 + entity.phase) * B.W * 0.06 * dt;
      entity.el.style.left = entity.x + "px";
      entity.el.style.top = entity.y + "px";

      if (entity.y >= entity.targetY) {
        entity.dead = true;
        entity.el.remove();
        B.predator = null;
        B.predatorCd = 5.5 + Math.random() * 3;
        B.stats.damage += C.battleDamage;
        hurt(C.battleDamage, "battle");
        if (!B.active) return;
        ui.battleFlash.classList.remove("is-hit");
        void ui.battleFlash.offsetWidth;
        ui.battleFlash.classList.add("is-hit");
        ui.overlayBattle.classList.remove("is-shaking");
        void ui.overlayBattle.offsetWidth;
        ui.overlayBattle.classList.add("is-shaking");
        floater(B.W / 2, B.H * 0.62, "¡TE ALCANZO! -1", "bad");
        if (state && state.hp > 0) {
          setHint("TOCA AL DEPREDADOR ANTES DE QUE TE ALCANCE.", 3500);
        }
      }
    }

    function hitPredator(entity) {
      if (!B.active || entity.dead) return;
      entity.dead = true;
      B.predator = null;
      B.predatorCd = 4.5 + Math.random() * 3;
      entity.el.classList.add("is-hit");
      B.stats.xp += 1;
      addXp(1);
      play("levelPoint");
      floater(entity.x, entity.y, "¡DEFENDIDO! +1 EVO", "xp");
      window.setTimeout(() => entity.el.remove(), 340);
    }

    function floater(x, y, text, type) {
      const node = document.createElement("div");
      node.className = "floater" + (type ? " floater--" + type : "");
      node.textContent = text;
      node.style.left = x + "px";
      node.style.top = y + "px";
      ui.battleFloaters.appendChild(node);
      window.setTimeout(() => node.remove(), 950);
    }

    function finish(dead) {
      if (!B.active) return;
      B.active = false;
      window.cancelAnimationFrame(B.raf);
      window.clearTimeout(B.hintTimer);
      B.fish.forEach((entity) => entity.el.remove());
      B.fish = [];
      if (B.predator) {
        B.predator.el.remove();
        B.predator = null;
      }
      ui.battleField.innerHTML = "";
      ui.battleFloaters.innerHTML = "";
      closeOverlay("battle");

      state.totals.battles += 1;
      state.fightCd = C.fightCooldown;
      persist();
      render();

      if (dead || !state || state.hp <= 0) {
        gameOver();
        return;
      }

      const stats = B.stats || { caught: 0, xp: 0, damage: 0, fled: false, full: false };
      ui.resultEyebrow.textContent = stats.fled
        ? "TE RETIRASTE A TIEMPO"
        : "LA CACERIA TERMINO";
      ui.resultTitle.textContent =
        stats.fled
          ? "VOLVISTE A CASA"
          : stats.caught > 0
          ? "¡BUENA CACERIA!"
          : "SE TE ESCAPARON";
      ui.resultTitle.classList.toggle("is-bad", stats.caught === 0 && !stats.fled);
      ui.resultFish.textContent = String(stats.caught);
      ui.resultXp.textContent = "+" + stats.xp;
      ui.resultDamage.textContent = damageText(stats.damage);
      ui.resultNote.textContent = stats.full
        ? "INVENTARIO LLENO: LOS PECES EXTRA DIERON EXPERIENCIA. COME O CURATE PARA HACER SITIO."
        : stats.caught > 0
        ? "LOS PECES ESTAN EN TU INVENTARIO. TOCALOS PARA COMERTELOS."
        : "SIGUE INTENTANDOLO. EL DEPREDADOR NO PERDONA.";
      openOverlay("result");
    }

    function flee() {
      if (!B.active) return;
      B.stats.fled = true;
      finish(false);
    }

    function abort() {
      if (!B.active) return;
      B.active = false;
      window.cancelAnimationFrame(B.raf);
      window.clearTimeout(B.hintTimer);
      B.fish.forEach((entity) => entity.el.remove());
      B.fish = [];
      if (B.predator) {
        B.predator.el.remove();
        B.predator = null;
      }
      ui.battleField.innerHTML = "";
      ui.battleFloaters.innerHTML = "";
      closeOverlay("battle");
    }

    return {
      get active() {
        return B.active;
      },
      start,
      finish,
      flee,
      abort,
      resize,
      stats: () => B.stats,
    };
  })();

  function startFight() {
    if (!state) return;
    if (state.phase === "night") {
      toast("TU CRIATURA DUERME. DESPIERTALA PRIMERO.", "bad");
      return;
    }
    if (battle.active) return;
    if (state.fightCd > 0) {
      toast("DESCANSANDO... PUEDES PELEAR EN " + state.fightCd + "S.", "bad");
      play("click");
      return;
    }
    Audio.init();
    closeOverlay("inventory");
    battle.start();
  }

  function closeResult() {
    closeOverlay("result");
    render();
    setHint("TOCA UN PEZ PARA COMER O PELEA PARA CONSEGUIR MAS.", 5000);
    window.setTimeout(tryEvolve, 200);
    persist();
  }

  function closeIntro() {
    if (!state) return;
    state.flags.introSeen = true;
    introShownEver = true;
    try {
      localStorage.setItem("eow_intro_seen", "1");
    } catch (err) {
      /* ignorar */
    }
    closeOverlay("intro");
    setHint("TOCA LOS PECES DE LA BARRA PARA COMER. ¡BUENA SUERTE!", 7000);
    play("click");
    persist();
  }

  /* -------------------------------------------------------
     Eventos
     ------------------------------------------------------- */
  function bindEvents() {
    // Iniciar / continuar
    ui.startBtn.addEventListener("click", () => {
      Audio.init();
      play("click");
      if (newGameArmed) {
        newGameArmed = false;
        window.clearTimeout(newGameArmTimer);
        ui.newGameBtn.textContent = "NUEVA PARTIDA";
      }
      const saved = loadSave();
      if (saved) {
        continueGame(saved);
      } else {
        newGame(false);
        play("start");
      }
    });

    ui.newGameBtn.addEventListener("click", () => {
      Audio.init();
      if (!newGameArmed) {
        newGameArmed = true;
        ui.newGameBtn.textContent = "SEGURO? TOCA OTRA VEZ";
        play("click");
        window.clearTimeout(newGameArmTimer);
        newGameArmTimer = window.setTimeout(() => {
          newGameArmed = false;
          ui.newGameBtn.textContent = "NUEVA PARTIDA";
        }, 4000);
        return;
      }
      newGameArmed = false;
      window.clearTimeout(newGameArmTimer);
      ui.newGameBtn.textContent = "NUEVA PARTIDA";
      newGame(false);
      play("start");
    });

    // Sonido (hay dos botones: titulo y juego)
    $all(".sound-toggle").forEach((btn) => {
      btn.addEventListener("click", toggleSound);
    });

    // Ayuda: reabre el tutorial
    ui.helpBtn.addEventListener("click", () => {
      if (!state || battle.active || anyOverlayOpen()) return;
      Audio.init();
      play("click");
      openOverlay("intro");
    });

    // Acciones del hogar
    ui.sleepBtn.addEventListener("click", () => {
      Audio.init();
      play("click");
      if (state && state.phase === "night") {
        wakeUp(false);
      } else {
        beginSleep();
      }
    });

    ui.healBtn.addEventListener("click", () => {
      Audio.init();
      heal();
    });

    ui.fightBtn.addEventListener("click", () => {
      Audio.init();
      play("click");
      startFight();
    });

    ui.inventoryBtn.addEventListener("click", () => {
      Audio.init();
      openInventory();
    });

    // Hotbar: comer o abrir inventario
    ui.hotbarSlots.addEventListener("click", (ev) => {
      const slot = ev.target.closest(".hotbar-slot");
      if (!slot || !state) return;
      Audio.init();
      if (state.phase === "night") {
        toast("ESTAS DURMIENDO. DESPIERTA PARA COMER.", "bad");
        return;
      }
      if (slot.dataset.invIndex != null) {
        eatFish(Number(slot.dataset.invIndex), slot);
      } else {
        openInventory();
      }
    });

    // Inventario
    ui.inventoryGrid.addEventListener("click", (ev) => {
      const slot = ev.target.closest(".inv-slot");
      if (!slot || slot.disabled || !state) return;
      Audio.init();
      eatFish(Number(slot.dataset.index), slot);
    });

    // Cierres por backdrop / botones
    app.addEventListener("click", (ev) => {
      const closer = ev.target.closest("[data-close]");
      if (!closer) return;
      const name = closer.dataset.close;
      if (name === "inventory") {
        closeInventory();
        play("click");
      } else if (name === "result") {
        closeResult();
        play("click");
      }
    });

    // Pelea
    ui.battleExit.addEventListener("click", () => {
      if (!battle.active) return;
      play("click");
      battle.flee();
    });

    // Resultado
    $("#btn-result-back").addEventListener("click", () => {
      closeResult();
      play("click");
    });

    // Evolucion
    ui.evolveBtn.addEventListener("click", () => {
      closeEvolution();
      play("click");
    });

    // Intro
    $("#btn-intro-start").addEventListener("click", closeIntro);

    // Game over
    $("#btn-restart").addEventListener("click", () => {
      gameOverActive = false;
      closeOverlay("gameover");
      newGame(true);
      play("start");
    });

    $("#btn-menu").addEventListener("click", () => {
      gameOverActive = false;
      closeOverlay("gameover");
      showTitle();
    });

    // Teclado
    document.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape") return;
      if (battle.active) {
        battle.flee();
        return;
      }
      if (activeOverlay === "inventory") {
        closeInventory();
      } else if (activeOverlay === "result") {
        closeResult();
      } else if (activeOverlay === "intro") {
        closeIntro();
      } else if (activeOverlay === "evolve") {
        closeEvolution();
      }
    });

    // Persistencia al salir / ocultar
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) persist();
    });
    window.addEventListener("beforeunload", persist);

    // Recalcular la unidad de escala
    const updateUnit = () => {
      const width = app.getBoundingClientRect().width || 390;
      app.style.setProperty("--u", width / 390 + "px");
      if (battle.active) battle.resize();
    };
    window.addEventListener("resize", updateUnit);
    if (window.ResizeObserver) {
      new ResizeObserver(updateUnit).observe(app);
    }
    updateUnit();

    // Primer gesto: desbloquear audio
    document.addEventListener(
      "pointerdown",
      () => {
        Audio.init();
      },
      { once: true }
    );
  }

  /* -------------------------------------------------------
     Precarga
     ------------------------------------------------------- */
  function preloadAssets() {
    const sources = [
      "assets/bg/underwater.png",
      "assets/bg/land.png",
      "assets/bg/battle.png",
      "assets/ui/title.png",
      "assets/ui/btn-start.png",
      "assets/ui/btn-heal.png",
      "assets/ui/btn-fight.png",
      "assets/ui/btn-sleep.png",
      "assets/ui/btn-wake.png",
      "assets/ui/btn-back.png",
      "assets/ui/backpack.png",
      "assets/ui/inventory-open.png",
      "assets/ui/inventory-hotbar.png",
      "assets/ui/selector.png",
      "assets/enemies/predator.png",
    ];
    for (let i = 1; i <= 9; i++) sources.push(D.hearts(i));
    for (let i = 1; i <= 6; i++) sources.push(D.xpBar(i));
    STAGES.forEach((stage, index) => {
      ["base", "sleep", "hurt", "fight"].forEach((pose) => {
        sources.push(D.stageAsset(index, pose));
      });
    });
    FISH.forEach((fish) => {
      sources.push(fish.icon);
      sources.push(fish.enemy);
    });
    sources.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }

  /* -------------------------------------------------------
     Arranque
     ------------------------------------------------------- */
  function boot() {
    updateSoundUI();
    fillParticles(ui.titleParticles, 20);
    fillParticles(ui.gameParticles, 16);
    preloadAssets();
    bindEvents();
    refreshTitle();
    setScreen("title");
    window.setInterval(tick, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
