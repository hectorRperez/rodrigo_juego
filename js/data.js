/* =========================================================
   EVOLUTION OF A WARRIOR — datos del juego
   Proyecto WebJam | JavaScript vanilla
   ---------------------------------------------------------
   Todo el balance vive aqui para poder ajustarlo sin tocar
   la logica ni la interfaz.
   ========================================================= */
window.EOW_DATA = (function () {
  "use strict";

  const STAGES = [
    {
      id: 1,
      name: "TILACINO",
      tag: "CAZADOR TERRESTRE",
      asset: "stage1",
      bg: "land",
      battleTime: 20,
      xpToNext: 5,
      size: "med",
      desc: "Tu instinto despierta. Eres un tilacino: rapido, curioso y hecho para cazar en tierra firme.",
    },
    {
      id: 2,
      name: "ESPINOSAURIO",
      tag: "REY DE LAS ORILLAS",
      asset: "stage2",
      bg: "land",
      battleTime: 25,
      xpToNext: 8,
      size: "wide",
      desc: "Las aguas te llaman. Tu cuerpo se alarga y tu mordida se vuelve legendaria. Ahora eres un espinosaurio.",
    },
    {
      id: 3,
      name: "MOSASAURIO",
      tag: "DEPREDADOR DEFINITIVO",
      asset: "stage3",
      bg: "water",
      battleTime: 30,
      xpToNext: null,
      size: "tall",
      desc: "La evolucion culmina. El oceano te reconoce como su amo: eres un mosasaurio, el guerrero definitivo.",
    },
  ];

  const FISH = [
    {
      id: 1,
      name: "PEJERREY",
      icon: "assets/fish/fish-1.png",
      enemy: "assets/fish/enemy-1.png",
      food: 1,
      xp: 1,
      weight: 30,
      speed: 18,
      rarity: "comun",
    },
    {
      id: 2,
      name: "SARDINA",
      icon: "assets/fish/fish-2.png",
      enemy: "assets/fish/enemy-2.png",
      food: 1,
      xp: 1,
      weight: 27,
      speed: 24,
      rarity: "comun",
    },
    {
      id: 3,
      name: "TRUCHA",
      icon: "assets/fish/fish-3.png",
      enemy: "assets/fish/enemy-3.png",
      food: 1,
      xp: 2,
      weight: 16,
      speed: 15,
      rarity: "rara",
    },
    {
      id: 4,
      name: "PEZ GATO",
      icon: "assets/fish/fish-4.png",
      enemy: "assets/fish/enemy-4.png",
      food: 2,
      xp: 1,
      weight: 17,
      speed: 20,
      rarity: "comun",
    },
    {
      id: 5,
      name: "PEZ LUNA",
      icon: "assets/fish/fish-5.png",
      enemy: "assets/fish/enemy-5.png",
      food: 2,
      xp: 2,
      weight: 10,
      speed: 13,
      rarity: "rara",
    },
  ];


  // Frames de caminata: 3 poses por direccion para cada evolucion.
  // w/h son los tamanos nativos del PNG (se escalan en el juego).
  const WALK = [
    { // Evolucion 1
      front: [{ w: 224, h: 317 }, { w: 212, h: 317 }, { w: 211, h: 315 }],
      back: [{ w: 159, h: 325 }, { w: 164, h: 326 }, { w: 161, h: 325 }],
      left: [{ w: 370, h: 229 }, { w: 370, h: 229 }, { w: 371, h: 230 }],
      right: [{ w: 372, h: 229 }, { w: 371, h: 229 }, { w: 371, h: 229 }],
    },
    { // Evolucion 2
      front: [{ w: 280, h: 265 }, { w: 278, h: 261 }, { w: 277, h: 261 }],
      back: [{ w: 299, h: 252 }, { w: 295, h: 251 }, { w: 296, h: 249 }],
      left: [{ w: 464, h: 177 }, { w: 463, h: 178 }, { w: 472, h: 170 }],
      right: [{ w: 459, h: 177 }, { w: 450, h: 177 }, { w: 454, h: 171 }],
    },
    { // Evolucion 3
      front: [{ w: 265, h: 195 }, { w: 320, h: 174 }, { w: 293, h: 177 }],
      back: [{ w: 253, h: 277 }, { w: 259, h: 279 }, { w: 250, h: 282 }],
      left: [{ w: 434, h: 153 }, { w: 433, h: 153 }, { w: 433, h: 153 }],
      right: [{ w: 433, h: 154 }, { w: 433, h: 154 }, { w: 433, h: 154 }],
    },
  ];

  const PET = {
    directions: ["front", "back", "left", "right"],
    defaultDir: ["front", "right", "right"],
    walkScale: {
      mobile: [0.70, 0.60, 0.72],
      desktop: [0.90, 0.72, 0.90],
    },
    sleepWidth: {
      mobile: [200, 200, 178], // en unidades de diseno (--u)
      desktop: [210, 210, 200],
    },
    sleepNative: [[581, 454], [590, 452], [677, 745]],
    hurtWidth: [172, 300, 206], // en unidades de diseno (--u)
    hurtNative: [[454, 496], [938, 359], [738, 817]],
    zones: {
      mobile: { xMin: 0.06, xMax: 0.94, yMin: 0.55, yMax: 0.735, defaultY: 0.71, speed: 210 },
      desktop: { xMin: 0.05, xMax: 0.95, yMin: 0.66, yMax: 0.74, defaultY: 0.74, speed: 300 },
    },
  };

  const DESKTOP_BG = {
    land: "assets/bg/land-desktop.png",
    water: "assets/bg/water-desktop.png",
  };

  const CONFIG = {
    saveKey: "eow_save_v1",
    bestKey: "eow_best_v1",
    soundKey: "eow_sound_v1",
    maxHp: 8, // medio corazon = 1 punto (4 corazones = 8)
    maxFood: 4,
    maxInventory: 10,
    foodInterval: 45, // segundos de juego para bajar 1 punto de saciedad
    starveInterval: 24, // segundos sin comida para perder medio corazon
    healCost: 1, // peces que cuesta recuperar un corazon
    healAmount: 2, // medios corazones que recupera
    fightCooldown: 6, // segundos de espera tras una pelea
    battleDamage: 2, // medios corazones que quita el depredador
    autoSaveEvery: 12, // segundos
    maxFishOnField: 5,
    dayRecovery: 9, // segundos maximos de descanso con recompensa
  };

  // Puntos para el aviso de evolucion segun la etapa (indice 0-2)
  const XP_THRESHOLDS = STAGES.map((s) => s.xpToNext);

  return {
    STAGES,
    FISH,
    CONFIG,
    XP_THRESHOLDS,
    hearts: (n) => `assets/hearts/hearts-${n}.png`,
    xpBar: (n) => `assets/xp/xp-${n}.png`,
    stageAsset: (stageIndex, pose) =>
      `assets/player/${STAGES[stageIndex].asset}-${pose}.png`,
    WALK,
    PET,
    DESKTOP_BG,
    walkAsset: (stageIndex, dir, frame) =>
      `assets/player/walk/evo${stageIndex + 1}-${dir}-${frame}.png`,
    healAsset: (stageIndex, phase, desktop) =>
      `assets/heal/${phase}-${stageIndex >= 2 ? "evo3" : "evo12"}-${desktop ? "pc" : "phone"}.png`,
    walkFrame: (stageIndex, dir, frame) => WALK[stageIndex][dir][frame - 1],
  };
})();
