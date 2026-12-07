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
  };
})();
