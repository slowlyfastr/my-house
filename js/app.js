/* =========================================================
   js/app.js — Główna logika gry (Etap 6.1 — v0.6.1)
   - Lokalny automatyczny zapis i odczyt stanu domku (js/storage.js):
     wszystkie 3 pokoje, stylizacje Zosi i Mai, rzeczy w rączce,
     stacja w radiu, kanał TV, świeczki na torcie i postęp zadań
   - Przytrzymanie przycisku OD NOWA (~1 s) resetuje cały domek
   - Pełne wyposażenie Sypialni, Kuchni oraz Salonu
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const { Audio, Assets, Rooms, KitchenAssets, LivingAssets, Characters, TouchPhysicsManager, Storage } = ns;

  // Wymiary referencyjne przestronnej sceny (zapewniają dużo oddechu na każdym tablecie)
  const REF_STAGE_W = 1420;
  const REF_STAGE_H = 760;

  const DEFAULT_ZOSIA_LOOK = {
    skin: "porcelain",
    hairColor: "honey_blonde",
    hairStyle: "wavy_long",
    expression: "sweet",
    outfit: "pastel_dress",
    hat: "none",
    glasses: "none",
    shoes: "hightops",
    eyeColor: "#7C3AED",
    eyeDark: "#2E1065",
    isSleeping: false,
    isEating: false,
    isSitting: false,
    hasHeldItem: false
  };

  const DEFAULT_MAJA_LOOK = {
    skin: "peach",
    hairColor: "chestnut",
    hairStyle: "twin_buns",
    expression: "wink",
    outfit: "hoodie_skirt",
    hat: "none",
    glasses: "none",
    shoes: "boots",
    eyeColor: "#0EA5E9",
    eyeDark: "#0C4A6E",
    isSleeping: false,
    isEating: false,
    isSitting: false,
    hasHeldItem: false
  };

  const QUEST_LIST = [
    { id: "visit_kitchen", text: "Idź z Zosią do kuchni", hintType: "room_kitchen" },
    { id: "open_fridge", text: "Otwórz lodówkę w kuchni", hintType: "fridge" },
    { id: "make_toast", text: "Zrób grzankę w tosterze", hintType: "toaster" },
    { id: "blow_candles", text: "Zdmuchnij świeczki na torcie", hintType: "cake" },
    { id: "visit_living", text: "Odwiedźcie razem salon", hintType: "room_living" },
    { id: "sit_sofa_both", text: "Posadź Zosię i Maję na kanapie", hintType: "sofa" },
    { id: "watch_tv_cartoon", text: "Włącz bajkę w telewizorze", hintType: "tv" },
    { id: "turn_radio", text: "Zmień muzykę w radiu", hintType: "radio" },
    { id: "sit_chair", text: "Posadź postać na krześle", hintType: "chair" },
    { id: "hold_book", text: "Daj książkę do rączki", hintType: "book" },
    { id: "open_wardrobe_cabinet", text: "Otwórz dużą szafę", hintType: "wardrobe_cabinet" },
    { id: "feed_zosia_apple", text: "Zosia chce zjeść jabłko", hintType: "apple" },
    { id: "water_flower", text: "Podlej kwiatek konewką", hintType: "watering_can" },
    { id: "cat_on_rug", text: "Połóż kotka na dywanie", hintType: "cat" },
    { id: "open_gift", text: "Otwórz pudełko prezent", hintType: "gift" },
    { id: "put_glasses", text: "Załóż Zosi lub Mai okulary", hintType: "glasses" },
    { id: "sleep_bed", text: "Połóż Zosię spać na łóżku", hintType: "bed" },
    { id: "turn_lamp", text: "Zapal lampkę nocną", hintType: "lamp" }
  ];

  const state = {
    currentRoomId: "bedroom",
    rooms: {
      bedroom: { wallId: "blush", floorId: "oak", isDim: false, items: [] },
      kitchen: { wallId: "sage", floorId: "birch", isDim: false, items: [] },
      living: { wallId: "cream", floorId: "walnut", isDim: false, items: [] }
    },
    wallId: "blush",
    floorId: "oak",
    isDim: false,
    activeTab: "wardrobe",
    drawerCollapsed: false,
    questCollapsed: false,
    selectedCharType: "zosia",
    sceneScale: 1,
    items: [],
    nextId: 1,
    questIndex: 0,
    looks: {
      zosia: { ...DEFAULT_ZOSIA_LOOK },
      maja: { ...DEFAULT_MAJA_LOOK }
    },
    heldItems: {
      zosia: null,
      maja: null
    }
  };

  // Referencje DOM
  const roomStage = document.getElementById("roomStage");
  const roomBackdrop = document.getElementById("roomBackdrop");
  const roomSwitcher = document.getElementById("roomSwitcher");
  const itemsLayer = document.getElementById("itemsLayer");
  const bubblesLayer = document.getElementById("bubblesLayer");
  const fxLayer = document.getElementById("fxLayer");
  const speechBanner = document.getElementById("speechBanner");
  const speechText = document.getElementById("speechText");
  const drawer = document.getElementById("drawer");
  const drawerScroll = document.getElementById("drawerScroll");
  const drawerToggleBtn = document.getElementById("drawerToggleBtn");
  const drawerToggleLabel = document.getElementById("drawerToggleLabel");
  const floatingCatalogBtn = document.getElementById("floatingCatalogBtn");
  const resetRoomBtn = document.getElementById("resetRoomBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundIcon = document.getElementById("soundIcon");
  const soundLabel = document.getElementById("soundLabel");
  const trashDropzone = document.getElementById("trashDropzone");
  const wardrobeDragGhost = document.getElementById("wardrobeDragGhost");
  const questCard = document.getElementById("questCard");
  const questCollapseBtn = document.getElementById("questCollapseBtn");
  const questHintIcon = document.getElementById("questHintIcon");
  const questText = document.getElementById("questText");
  const questSkipBtn = document.getElementById("questSkipBtn");

  let touchManager = null;
  let ambientFxTimer = null;
  let lastRoomDropTimestamp = 0;
  const activeBubbles = new Map();

  function getRoomTabButtons() {
    return Array.from(roomSwitcher.querySelectorAll(".room-tab-btn"));
  }

  function syncActiveRoomPropsToState() {
    const activeRoom = state.rooms[state.currentRoomId];
    state.items = activeRoom.items;
    state.wallId = activeRoom.wallId;
    state.floorId = activeRoom.floorId;
    state.isDim = activeRoom.isDim;
  }

  function persistHouseSoon() {
    if (Storage && typeof Storage.scheduleSave === "function") {
      Storage.scheduleSave(state, Audio);
    }
  }

  function persistHouseNow() {
    if (Storage && typeof Storage.saveNow === "function") {
      Storage.saveNow(state, Audio);
    }
  }

  // Obliczanie jednolitej skali sceny na podstawie wymiarów ekranu tabletu
  function computeSceneMetrics() {
    const rect = roomStage.getBoundingClientRect();
    const stageW = rect.width || window.innerWidth || 1024;
    const stageH = rect.height || (window.innerHeight - 48) || 640;
    const rawScale = Math.min(stageW / REF_STAGE_W, stageH / REF_STAGE_H);
    const sceneScale = Math.max(0.42, Math.min(1.3, rawScale));
    state.sceneScale = sceneScale;
    document.documentElement.style.setProperty("--scene-scale", sceneScale.toFixed(3));
    return { stageW, stageH, sceneScale };
  }

  function syncItemRelFromPixels(item) {
    const rect = roomStage.getBoundingClientRect();
    const stageW = rect.width || 1024;
    const stageH = rect.height || 640;
    item.relX = Math.max(0.02, Math.min(0.98, (item.x + item.width * 0.5) / stageW));
    item.relY = Math.max(0.05, Math.min(0.98, (item.y + item.height * 0.5) / stageH));
  }

  function showSpeech(text) {
    speechText.textContent = text;
    speechBanner.classList.remove("pop");
    void speechBanner.offsetWidth;
    speechBanner.classList.add("pop");
  }

  function clearAllBubbles() {
    activeBubbles.forEach(({ timer, el }) => {
      clearTimeout(timer);
      if (el) el.remove();
    });
    activeBubbles.clear();
    bubblesLayer.innerHTML = "";
  }

  function showCharacterBubble(item, text, duration = 2200) {
    if (!item) return;
    const existing = activeBubbles.get(item.id);
    if (existing) {
      clearTimeout(existing.timer);
      existing.el.remove();
    }

    const bubble = document.createElement("div");
    bubble.className = "character-bubble";
    bubble.textContent = text;
    bubble.style.left = `${Math.round(item.x + item.width * 0.5)}px`;
    bubble.style.top = `${Math.max(6, Math.round(item.y - 32))}px`;
    bubblesLayer.appendChild(bubble);

    const timer = setTimeout(() => {
      bubble.remove();
      activeBubbles.delete(item.id);
    }, duration);

    activeBubbles.set(item.id, { el: bubble, item, timer });
  }

  function updateBubblesPosition() {
    activeBubbles.forEach(({ el, item }) => {
      el.style.left = `${Math.round(item.x + item.width * 0.5)}px`;
      el.style.top = `${Math.max(6, Math.round(item.y - 32))}px`;
    });
  }

  function spawnParticles(x, y, symbol = "♥", extraClass = "", count = 3) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "fx-particle" + (extraClass ? " " + extraClass : "");
      p.textContent = symbol;
      const spread = 52 * state.sceneScale;
      const offsetX = (Math.random() - 0.5) * spread;
      const offsetY = (Math.random() - 0.5) * (18 * state.sceneScale);
      p.style.left = `${Math.round(x + offsetX)}px`;
      p.style.top = `${Math.round(y + offsetY)}px`;
      p.style.animationDelay = `${i * 0.14}s`;
      fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 1600);
    }
  }

  // ---------------- MINI-KARTY ZABAW (CZYTANIE) ----------------
  function renderQuestCard() {
    const q = QUEST_LIST[state.questIndex % QUEST_LIST.length];
    questText.textContent = q.text;
    questCard.classList.toggle("is-collapsed", state.questCollapsed);

    if (q.hintType === "room_kitchen") {
      questHintIcon.innerHTML = Rooms.ROOM_ICONS.kitchen;
    } else if (q.hintType === "room_living") {
      questHintIcon.innerHTML = Rooms.ROOM_ICONS.living;
    } else if (q.hintType === "cat") {
      questHintIcon.innerHTML = Characters.renderCatSVG({});
    } else if (q.hintType === "glasses") {
      const wGlasses = Characters.WARDROBE_ITEMS.find((w) => w.id === "round_gold");
      questHintIcon.innerHTML = wGlasses ? wGlasses.renderIcon() : "";
    } else {
      const spec = Assets.ITEM_CATALOG.find((c) => c.type === q.hintType);
      questHintIcon.innerHTML = spec ? spec.renderSVG({ isOn: true, trackId: "dance", channel: 1 }) : "";
    }
  }

  function completeQuestIfMatches(questId) {
    const current = QUEST_LIST[state.questIndex % QUEST_LIST.length];
    if (!current || current.id !== questId) return;

    Audio.playSparkle();
    questCard.classList.add("is-complete");
    const rect = questCard.getBoundingClientRect();
    const stageRect = roomStage.getBoundingClientRect();
    spawnParticles(rect.left - stageRect.left + rect.width * 0.5, rect.bottom - stageRect.top + 8, "♥", "", 5);
    showSpeech(`BRAWO! WYKONANO ZADANIE: ${current.text.toUpperCase()}!`);

    setTimeout(() => {
      questCard.classList.remove("is-complete");
      state.questIndex = (state.questIndex + 1) % QUEST_LIST.length;
      renderQuestCard();
      persistHouseSoon();
    }, 1500);
  }

  function checkRoomVisitQuests() {
    if (state.currentRoomId === "kitchen" && state.items.some((it) => it.type === "zosia")) {
      completeQuestIfMatches("visit_kitchen");
    }
    if (state.currentRoomId === "living" && state.items.some((it) => it.isCharacter)) {
      completeQuestIfMatches("visit_living");
    }
  }

  // ---------------- SCENA, TŁO 1:1 I WARSTWY GŁĘBI ----------------
  function renderBackdrop() {
    const { stageW, stageH, sceneScale } = computeSceneMetrics();
    roomBackdrop.innerHTML = Rooms.renderRoomBackdropById(
      state.currentRoomId,
      state.wallId,
      state.floorId,
      state.isDim,
      stageW,
      stageH,
      sceneScale
    );
    roomStage.classList.toggle("is-dim", state.isDim);
    updateLampGlowPosition();
  }

  function updateLampGlowPosition() {
    const lamp = state.items.find((it) => it.type === "lamp");
    if (!lamp) {
      roomStage.style.setProperty("--lamp-x", "50%");
      roomStage.style.setProperty("--lamp-y", "45%");
      return;
    }
    const rect = roomStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const cx = ((lamp.x + lamp.width * 0.5) / rect.width) * 100;
    const cy = ((lamp.y + lamp.height * 0.35) / rect.height) * 100;
    roomStage.style.setProperty("--lamp-x", `${cx.toFixed(1)}%`);
    roomStage.style.setProperty("--lamp-y", `${cy.toFixed(1)}%`);
  }

  const VIBE_CLASSES = ["vibe-kalimba", "vibe-musicbox", "vibe-dance", "vibe-disco", "vibe-rock", "vibe-space"];
  const CAT_VIBE_CLASSES = ["cat-vibe-kalimba", "cat-vibe-musicbox", "cat-vibe-dance", "cat-vibe-disco", "cat-vibe-rock", "cat-vibe-space"];
  const ROOM_VIBE_CLASSES = ["room-vibe-disco", "room-vibe-rock", "room-vibe-space"];
  const FLOATING_TOY_TYPES = new Set(["ball", "bear", "camera_toy"]);

  function syncMusicAnimations() {
    const isPlaying = Audio.isPlayingMusic();
    const trackId = isPlaying ? Audio.currentTrackId : "off";

    ROOM_VIBE_CLASSES.forEach((cls) => roomStage.classList.remove(cls));
    if (trackId === "disco" || trackId === "rock" || trackId === "space") {
      roomStage.classList.add(`room-vibe-${trackId}`);
    }

    state.items.forEach((item) => {
      if (!item.el) return;

      if (item.type === "radio") {
        item.meta.trackId = Audio.currentTrackId;
        renderItemVisual(item);
        item.el.classList.toggle("is-playing-radio", isPlaying);
        item.el.classList.toggle("radio-vibe-rock", trackId === "rock");
      }

      if (item.isCharacter) {
        const look = state.looks[item.type];
        const sleeping = Boolean(look && look.isSleeping);
        const sitting = Boolean(look && look.isSitting);
        item.el.classList.remove("is-dancing", ...VIBE_CLASSES);
        item.el.classList.toggle("is-sitting", sitting);
        if (isPlaying && !sleeping) {
          item.el.classList.add(`vibe-${trackId}`);
        }
      }

      if (item.type === "cat") {
        const catSleeping = Boolean(item.meta && item.meta.isSleeping);
        item.el.classList.remove(...CAT_VIBE_CLASSES);
        if (isPlaying && !catSleeping && trackId !== "off") {
          item.el.classList.add(`cat-vibe-${trackId}`);
        }
      }

      if (FLOATING_TOY_TYPES.has(item.type)) {
        item.el.classList.toggle("toy-vibe-space", trackId === "space");
      }
    });
  }

  function updateDepthSorting() {
    const getTier = (it) => {
      if (it.isGround) return 0;
      if (it.isFurniture) return 1;
      return 2;
    };

    const sorted = [...state.items].sort((a, b) => {
      const tierDiff = getTier(a) - getTier(b);
      if (tierDiff !== 0) return tierDiff;
      return (a.y + a.height) - (b.y + b.height);
    });

    sorted.forEach((item, idx) => {
      if (item.el && !item.el.classList.contains("is-dragging")) {
        const base = item.isGround ? 2 : item.isFurniture ? 10 : 40;
        item.el.style.zIndex = String(base + idx);
      }
    });
  }

  function updateSelectedCharacterHighlight() {
    state.items.forEach((item) => {
      if (item.isCharacter && item.el) {
        item.el.classList.toggle("is-selected-character", item.type === state.selectedCharType);
      }
    });
  }

  // ---------------- TRZYMANIE PRZEDMIOTU W RĄCZCE ----------------
  function renderHeldSlot(charRecord) {
    if (!charRecord || !charRecord.heldSlotEl) return;
    const held = state.heldItems[charRecord.type];
    state.looks[charRecord.type].hasHeldItem = Boolean(held);
    if (charRecord.el) {
      charRecord.el.classList.toggle("is-holding-item", Boolean(held));
    }

    if (!held) {
      charRecord.heldSlotEl.innerHTML = "";
      charRecord.heldSlotEl.classList.remove("is-visible");
      return;
    }

    const spec = Assets.ITEM_CATALOG.find((c) => c.type === held.type);
    if (!spec) return;
    charRecord.heldSlotEl.innerHTML = spec.renderSVG(held.meta || {});
    charRecord.heldSlotEl.classList.add("is-visible");
  }

  function giveItemToCharacter(charRecord, itemRecord) {
    const charKey = charRecord.type;
    const prevHeld = state.heldItems[charKey];

    if (prevHeld) {
      const bounds = roomStage.getBoundingClientRect();
      const stageW = bounds.width || 1024;
      const stageH = bounds.height || 640;
      const dropRelX = Math.min(0.92, (charRecord.x + charRecord.width + 16 * state.sceneScale) / stageW);
      const dropRelY = Math.min(0.76, (charRecord.y + charRecord.height * 0.8) / stageH);
      const droppedOld = spawnItem(prevHeld.type, dropRelX, dropRelY, prevHeld.meta || {});
      if (droppedOld && droppedOld.el) {
        void droppedOld.el.offsetWidth;
        droppedOld.el.classList.add("boing");
      }
    }

    state.heldItems[charKey] = {
      type: itemRecord.type,
      label: itemRecord.label,
      meta: { ...itemRecord.meta }
    };

    const heldType = itemRecord.type;
    const heldLabel = itemRecord.label;
    removeItem(itemRecord);

    Audio.playPop();
    renderHeldSlot(charRecord);
    renderItemVisual(charRecord);
    void charRecord.el.offsetWidth;
    charRecord.el.classList.add("boing");

    showCharacterBubble(charRecord, `Mam: ${heldLabel}!`);
    showSpeech(`${charRecord.label} trzyma w rączce: ${heldLabel}`);

    if (heldType === "book") {
      completeQuestIfMatches("hold_book");
    }
  }

  function bindHeldSlotInteraction(charRecord, slotEl) {
    slotEl.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const held = state.heldItems[charRecord.type];
      if (!held) return;

      e.preventDefault();
      e.stopPropagation();

      state.heldItems[charRecord.type] = null;
      renderHeldSlot(charRecord);
      renderItemVisual(charRecord);

      const stageRect = roomStage.getBoundingClientRect();
      const stageW = stageRect.width || 1024;
      const stageH = stageRect.height || 640;
      const relX = (e.clientX - stageRect.left) / stageW;
      const relY = (e.clientY - stageRect.top) / stageH;

      const spawned = spawnItem(held.type, relX, relY, held.meta || {});
      persistHouseSoon();
      if (spawned && spawned.el) {
        touchManager.beginDrag(spawned.el, spawned, e, false);
      }
    });
  }

  function renderItemVisual(itemRecord) {
    if (!itemRecord || !itemRecord.visualEl) return;
    if (itemRecord.type === "zosia" || itemRecord.type === "maja") {
      state.looks[itemRecord.type].hasHeldItem = Boolean(state.heldItems[itemRecord.type]);
      itemRecord.visualEl.innerHTML = Characters.renderCharacterSVG(state.looks[itemRecord.type]);
      renderHeldSlot(itemRecord);
    } else if (itemRecord.type === "cat") {
      itemRecord.visualEl.innerHTML = Characters.renderCatSVG(itemRecord.meta);
    } else {
      const spec = Assets.ITEM_CATALOG.find((c) => c.type === itemRecord.type);
      if (spec) {
        itemRecord.visualEl.innerHTML = spec.renderSVG(itemRecord.meta);
      }
    }
  }

  function createItemElement(itemRecord) {
    const el = document.createElement("div");
    el.className = "draggable-item";
    el.style.width = `${itemRecord.width}px`;
    el.style.height = `${itemRecord.height}px`;
    el.dataset.id = String(itemRecord.id);
    el.dataset.type = itemRecord.type;

    const tag = document.createElement("div");
    tag.className = "item-floating-tag";
    tag.textContent = itemRecord.label;

    const visual = document.createElement("div");
    visual.className = itemRecord.isCharacter ? "character-visual-wrap" : "item-visual-wrap";
    visual.style.width = "100%";
    visual.style.height = "100%";

    el.appendChild(tag);
    el.appendChild(visual);

    if (itemRecord.isCharacter) {
      const heldSlot = document.createElement("div");
      heldSlot.className = "held-item-slot";
      heldSlot.title = "Wyjmij z rączki";
      el.appendChild(heldSlot);
      itemRecord.heldSlotEl = heldSlot;
      bindHeldSlotInteraction(itemRecord, heldSlot);
    }

    itemRecord.el = el;
    itemRecord.visualEl = visual;
    renderItemVisual(itemRecord);

    touchManager.attachItem(el, itemRecord);
    touchManager.applyTransform(el, itemRecord.x, itemRecord.y, 1);
    itemsLayer.appendChild(el);
    return itemRecord;
  }

  function getSpecForType(type) {
    if (type === "zosia") {
      return { type: "zosia", label: "ZOSIA", width: 132, height: 190, unique: true, removable: false, isCharacter: true };
    }
    if (type === "maja") {
      return { type: "maja", label: "MAJA", width: 132, height: 190, unique: true, removable: false, isCharacter: true };
    }
    if (type === "cat") {
      return { type: "cat", label: "KOTEK", width: 86, height: 90, unique: true, removable: false };
    }
    return Assets.ITEM_CATALOG.find((c) => c.type === type) || null;
  }

  function createItemRecord(type, relX, relY, meta = {}, forcedId = null) {
    const spec = getSpecForType(type);
    if (!spec) return null;

    const safeRelX = Math.max(0.02, Math.min(0.98, Number.isFinite(Number(relX)) ? Number(relX) : 0.5));
    const safeRelY = Math.max(0.05, Math.min(0.98, Number.isFinite(Number(relY)) ? Number(relY) : 0.65));

    const { stageW, stageH, sceneScale } = computeSceneMetrics();
    const scaledW = Math.round(spec.width * sceneScale);
    const scaledH = Math.round(spec.height * sceneScale);
    const x = Math.max(8, Math.min(stageW - scaledW - 8, safeRelX * stageW - scaledW * 0.5));
    const y = Math.max(12, Math.min(stageH - scaledH - 4, safeRelY * stageH - scaledH * 0.5));

    const hasForcedId = typeof forcedId === "number" && Number.isFinite(forcedId) && forcedId > 0;
    const assignedId = hasForcedId ? Math.floor(forcedId) : state.nextId++;
    if (assignedId >= state.nextId) {
      state.nextId = assignedId + 1;
    }

    const record = {
      id: assignedId,
      type: spec.type,
      label: spec.label,
      baseWidth: spec.width,
      baseHeight: spec.height,
      width: scaledW,
      height: scaledH,
      relX: safeRelX,
      relY: safeRelY,
      isGround: Boolean(spec.isGround),
      isFurniture: Boolean(spec.isFurniture),
      isSeat: Boolean(spec.isSeat),
      seatCapacity: spec.seatCapacity || (spec.isSeat ? 1 : 0),
      seatAnchorY: spec.seatAnchorY || 0.72,
      seatSlotsX: spec.seatSlotsX || null,
      holdable: Boolean(spec.holdable),
      isMusicDisc: Boolean(spec.isMusicDisc),
      trackId: spec.trackId || null,
      removable: Boolean(spec.removable),
      isFood: Boolean(spec.isFood),
      isCharacter: Boolean(spec.isCharacter),
      x,
      y,
      meta: { ...meta },
      el: null,
      visualEl: null,
      heldSlotEl: null
    };

    return record;
  }

  function spawnItem(type, relX, relY, meta = {}) {
    const spec = getSpecForType(type);
    if (!spec) return null;

    const { stageW, stageH, sceneScale } = computeSceneMetrics();
    const scaledW = Math.round(spec.width * sceneScale);
    const scaledH = Math.round(spec.height * sceneScale);

    if (spec.unique) {
      const existing = state.items.find((it) => it.type === type);
      if (existing) {
        existing.width = scaledW;
        existing.height = scaledH;
        if (existing.el) {
          existing.el.style.width = `${scaledW}px`;
          existing.el.style.height = `${scaledH}px`;
        }
        existing.x = Math.max(8, Math.min(stageW - existing.width - 8, relX * stageW - existing.width * 0.5));
        existing.y = Math.max(12, Math.min(stageH - existing.height - 4, relY * stageH - existing.height * 0.5));
        syncItemRelFromPixels(existing);
        if (existing.el) {
          touchManager.applyTransform(existing.el, existing.x, existing.y, 1);
          void existing.el.offsetWidth;
          existing.el.classList.add("boing");
        }
        updateDepthSorting();
        updateLampGlowPosition();
        return existing;
      }
    }

    const record = createItemRecord(type, relX, relY, meta);
    if (!record) return null;

    state.items.push(record);
    createItemElement(record);
    updateDepthSorting();
    updateSelectedCharacterHighlight();
    syncMusicAnimations();
    return record;
  }

  function hasFreeSeatCapacity(seat, draggingChar) {
    if (!seat || !seat.isSeat) return false;
    const cap = seat.seatCapacity || 1;
    const occupants = getCharacters().filter(
      (other) => other !== draggingChar && other.meta.sittingOnId === seat.id
    );
    return occupants.length < cap;
  }

  function chooseSeatSlotIndex(seat, charItem) {
    const cap = seat.seatCapacity || 1;
    if (cap < 2) return 0;
    const occupants = getCharacters().filter(
      (other) => other !== charItem && other.meta.sittingOnId === seat.id
    );
    const takenSlots = new Set(occupants.map((o) => Number(o.meta.sittingSlot) || 0));
    const charCenterX = charItem.x + charItem.width * 0.5;
    const preferred = charCenterX < seat.x + seat.width * 0.5 ? 0 : 1;
    if (!takenSlots.has(preferred)) return preferred;
    return preferred === 0 ? 1 : 0;
  }

  function getSeatSlotPosition(seat, charItem, slotIndex = 0) {
    const cap = seat.seatCapacity || 1;
    const anchorY = seat.seatAnchorY || 0.72;
    let anchorX = 0.5;
    if (cap >= 2) {
      const slots = seat.seatSlotsX || [0.32, 0.68];
      anchorX = slots[slotIndex === 1 ? 1 : 0];
    }
    return {
      x: Math.round(seat.x + seat.width * anchorX - charItem.width * 0.5),
      y: Math.round(seat.y + seat.height * anchorY - charItem.height * 0.86)
    };
  }

  function rescaleAllItemsToViewport() {
    const { stageW, stageH, sceneScale } = computeSceneMetrics();
    renderBackdrop();

    state.items.forEach((item) => {
      item.width = Math.round(item.baseWidth * sceneScale);
      item.height = Math.round(item.baseHeight * sceneScale);
      if (item.el) {
        item.el.style.width = `${item.width}px`;
        item.el.style.height = `${item.height}px`;
      }
      item.x = Math.max(6, Math.min(stageW - item.width - 6, item.relX * stageW - item.width * 0.5));
      item.y = Math.max(10, Math.min(stageH - item.height - 4, item.relY * stageH - item.height * 0.5));
      if (item.el) {
        touchManager.applyTransform(item.el, item.x, item.y, 1);
      }
    });

    getCharacters().forEach((ch) => {
      if (ch.meta.sittingOnId) {
        const seat = state.items.find((it) => it.id === ch.meta.sittingOnId);
        if (seat) {
          const pos = getSeatSlotPosition(seat, ch, ch.meta.sittingSlot || 0);
          ch.x = pos.x;
          ch.y = pos.y;
          syncItemRelFromPixels(ch);
          if (ch.el) touchManager.applyTransform(ch.el, ch.x, ch.y, 1);
        }
      }
    });

    updateDepthSorting();
    updateLampGlowPosition();
    updateBubblesPosition();
  }

  function removeItem(item) {
    const idx = state.items.indexOf(item);
    if (idx === -1) return;

    getCharacters().forEach((ch) => {
      if (ch.meta.sittingOnId === item.id) {
        ch.meta.sittingOnId = null;
        ch.meta.sittingSlot = null;
        state.looks[ch.type].isSitting = false;
        renderItemVisual(ch);
      }
    });

    state.items.splice(idx, 1);
    const bubble = activeBubbles.get(item.id);
    if (bubble) {
      clearTimeout(bubble.timer);
      bubble.el.remove();
      activeBubbles.delete(item.id);
    }
    if (item.el) {
      item.el.remove();
    }
    updateDepthSorting();
  }

  // ---------------- WIELOPOKOJOWOŚĆ I PRZENOSZENIE OBIEKTÓW ----------------
  function isPortableItem(item) {
    return Boolean(item && (item.isCharacter || item.type === "cat" || item.removable));
  }

  function clearRoomDropHighlights() {
    getRoomTabButtons().forEach((btn) => {
      btn.classList.remove("is-accepting-drop", "is-drop-target");
    });
  }

  function getHoveredRoomTabId(pointerEvent, item) {
    if (!pointerEvent || pointerEvent.type === "pointercancel" || !isPortableItem(item)) {
      return null;
    }
    const cx = pointerEvent.clientX;
    const cy = pointerEvent.clientY;
    for (const btn of getRoomTabButtons()) {
      const rId = btn.dataset.room;
      if (!rId || rId === state.currentRoomId) continue;
      const rect = btn.getBoundingClientRect();
      if (cx >= rect.left - 6 && cx <= rect.right + 6 && cy >= rect.top - 10 && cy <= rect.bottom + 20) {
        return rId;
      }
    }
    return null;
  }

  function updateRoomTabsUI() {
    getRoomTabButtons().forEach((btn) => {
      const isActive = btn.dataset.room === state.currentRoomId;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function mountActiveRoomItems(animateBackdrop = false) {
    clearAllBubbles();
    fxLayer.innerHTML = "";
    while (itemsLayer.firstChild) {
      itemsLayer.removeChild(itemsLayer.firstChild);
    }

    syncActiveRoomPropsToState();
    updateRoomTabsUI();

    state.items.forEach((item) => {
      if (!item.el) {
        createItemElement(item);
      } else {
        item.el.classList.remove("is-dragging", "is-magnet-target", "boing");
        itemsLayer.appendChild(item.el);
        renderItemVisual(item);
      }
    });

    const charsInRoom = getCharacters();
    if (charsInRoom.length > 0 && !charsInRoom.some((c) => c.type === state.selectedCharType)) {
      state.selectedCharType = charsInRoom[0].type;
    }

    rescaleAllItemsToViewport();
    updateSelectedCharacterHighlight();
    syncMusicAnimations();

    if (animateBackdrop) {
      roomBackdrop.classList.remove("is-entering");
      void roomBackdrop.offsetWidth;
      roomBackdrop.classList.add("is-entering");
    }

    renderDrawer();
  }

  // Znajdź i przenieś nieśpiące towarzyszki (Zosię, Maję) oraz nieśpiącego Kotka do wybranego pokoju
  function getCompanionSlotsForRoom(roomId) {
    if (roomId === "kitchen") {
      return {
        zosia: { relX: 0.25, relY: 0.59 },
        maja: { relX: 0.80, relY: 0.60 },
        cat: { relX: 0.53, relY: 0.74 }
      };
    }
    if (roomId === "living") {
      return {
        zosia: { relX: 0.21, relY: 0.60 },
        maja: { relX: 0.48, relY: 0.60 },
        cat: { relX: 0.41, relY: 0.73 }
      };
    }
    return {
      zosia: { relX: 0.43, relY: 0.59 },
      maja: { relX: 0.57, relY: 0.60 },
      cat: { relX: 0.68, relY: 0.70 }
    };
  }

  function bringAwakeCompanionsToRoom(targetRoomId) {
    const arrivalSlots = getCompanionSlotsForRoom(targetRoomId);
    const moved = [];

    ["zosia", "maja", "cat"].forEach((compType) => {
      let foundRoomId = null;
      let foundRecord = null;

      for (const rId of Rooms.ROOM_ORDER) {
        const rec = state.rooms[rId].items.find((it) => it.type === compType);
        if (rec) {
          foundRoomId = rId;
          foundRecord = rec;
          break;
        }
      }

      if (!foundRecord || foundRoomId === targetRoomId) return;

      // Jeśli postać lub kotek śpi w łóżku, zostaje słodko spać w swoim pokoju
      if (foundRecord.isCharacter && state.looks[compType].isSleeping) return;
      if (compType === "cat" && foundRecord.meta.isSleeping) return;

      // Odczep z krzesła przed podróżą do nowego pokoju
      if (foundRecord.isCharacter) {
        state.looks[compType].isSitting = false;
        foundRecord.meta.sittingOnId = null;
        foundRecord.meta.sittingSlot = null;
      }

      const srcItems = state.rooms[foundRoomId].items;
      const idx = srcItems.indexOf(foundRecord);
      if (idx !== -1) srcItems.splice(idx, 1);

      const slot = arrivalSlots[compType];
      foundRecord.relX = slot.relX;
      foundRecord.relY = slot.relY;

      const destItems = state.rooms[targetRoomId].items;
      if (!destItems.some((it) => it.type === compType)) {
        destItems.push(foundRecord);
        moved.push(foundRecord);
      }
    });

    return moved;
  }

  function switchRoomByTab(targetRoomId) {
    const cfg = Rooms.ROOM_CONFIGS[targetRoomId];
    if (!cfg) return;

    // Jeśli kliknięto już otwarty pokój — zawołaj nieśpiących przyjaciół, jeśli zostali w innym pokoju
    if (targetRoomId === state.currentRoomId) {
      const summoned = bringAwakeCompanionsToRoom(targetRoomId);
      if (summoned.length > 0) {
        Audio.playPop();
        mountActiveRoomItems(false);
        summoned.forEach((rec) => {
          if (rec.el) {
            void rec.el.offsetWidth;
            rec.el.classList.add("boing");
          }
        });
        showCharacterBubble(summoned[0], "Już jesteśmy!");
        showSpeech(`Przyjaciele przyszli do pokoju: ${cfg.label}!`);
        checkRoomVisitQuests();
        persistHouseSoon();
      } else {
        Audio.playClick();
        showSpeech(`Jesteś w pokoju: ${cfg.label}`);
      }
      return;
    }

    const movedCompanions = bringAwakeCompanionsToRoom(targetRoomId);
    state.currentRoomId = targetRoomId;
    Audio.playPop();
    mountActiveRoomItems(true);

    // Sprężyste wejście przyjaciół do nowego pokoju
    const charsHere = getCharacters();
    charsHere.forEach((ch) => {
      if (ch.el) {
        void ch.el.offsetWidth;
        ch.el.classList.add("boing");
      }
    });
    const catHere = state.items.find((it) => it.type === "cat");
    if (catHere && catHere.el && movedCompanions.includes(catHere)) {
      void catHere.el.offsetWidth;
      catHere.el.classList.add("boing");
    }

    if (charsHere.length > 0 && cfg.welcomeLines && cfg.welcomeLines.length) {
      const speaker = charsHere[Math.floor(Math.random() * charsHere.length)];
      const line = cfg.welcomeLines[Math.floor(Math.random() * cfg.welcomeLines.length)];
      showCharacterBubble(speaker, line);
    }

    showSpeech(`Pokój: ${cfg.label}`);
    checkRoomVisitQuests();
    persistHouseSoon();
  }

  function moveDraggedItemToRoom(item, targetRoomId) {
    const cfg = Rooms.ROOM_CONFIGS[targetRoomId];
    if (!cfg || targetRoomId === state.currentRoomId) return;

    // Jeśli przenosimy krzesło, zdejmij z niego siedzącą w starym pokoju postać
    if (item.isSeat) {
      getCharacters().forEach((ch) => {
        if (ch.meta.sittingOnId === item.id) {
          ch.meta.sittingOnId = null;
          ch.meta.sittingSlot = null;
          state.looks[ch.type].isSitting = false;
          renderItemVisual(ch);
        }
      });
    }

    if (item.isCharacter) {
      state.looks[item.type].isSitting = false;
      state.looks[item.type].isSleeping = false;
      item.meta.sittingOnId = null;
      item.meta.sittingSlot = null;
    } else if (item.type === "cat") {
      item.meta.isSleeping = false;
    }

    const srcItems = state.rooms[state.currentRoomId].items;
    const srcIdx = srcItems.indexOf(item);
    if (srcIdx !== -1) {
      srcItems.splice(srcIdx, 1);
    }

    // Bezpieczna, widoczna pozycja lądowania na podłodze docelowego pokoju
    item.relX = Math.max(0.22, Math.min(0.78, item.relX || 0.50));
    item.relY = item.isCharacter ? 0.59 : 0.69;

    const destItems = state.rooms[targetRoomId].items;
    if (item.isCharacter || item.type === "cat") {
      const dupIdx = destItems.findIndex((it) => it.type === item.type);
      if (dupIdx !== -1) destItems.splice(dupIdx, 1);
    }
    destItems.push(item);

    state.currentRoomId = targetRoomId;
    Audio.playSparkle();
    mountActiveRoomItems(true);

    if (item.el) {
      void item.el.offsetWidth;
      item.el.classList.add("boing");
    }
    spawnParticles(item.x + item.width * 0.5, item.y + 18, "★", "", 4);

    if (item.isCharacter) {
      showCharacterBubble(item, `Hej, tu ${cfg.label.toLowerCase()}!`);
    } else if (item.type === "cat") {
      showCharacterBubble(item, "Miau! Nowy pokój!");
    } else {
      showCharacterBubble(item, `W pokoju: ${cfg.label}!`);
    }

    showSpeech(`Przeniesiono ${item.label} do pokoju: ${cfg.label}!`);
    checkRoomVisitQuests();
  }

  function getCenter(item) {
    return {
      x: item.x + item.width * 0.5,
      y: item.y + item.height * 0.5
    };
  }

  function isPointInsideBox(px, py, box, pad = 0) {
    return (
      px >= box.x - pad &&
      px <= box.x + box.width + pad &&
      py >= box.y - pad &&
      py <= box.y + box.height + pad
    );
  }

  function isPointerOverTrashZone(clientY) {
    const rect = trashDropzone.getBoundingClientRect();
    return clientY >= rect.top - 6;
  }

  function getCharacters() {
    return state.items.filter((it) => it.isCharacter);
  }

  // ---------------- ZMIANA MUZYKI PRZEZ RADIO / PŁYTĘ ----------------
  function applyRadioTrack(radioItem, trackInfo) {
    let wokeSomeone = false;
    if (trackInfo.wakesUp) {
      getCharacters().forEach((ch) => {
        if (state.looks[ch.type].isSleeping) {
          state.looks[ch.type].isSleeping = false;
          renderItemVisual(ch);
          showCharacterBubble(ch, "Ojej, impreza!");
          wokeSomeone = true;
        }
      });
      const cat = state.items.find((it) => it.type === "cat");
      if (cat && cat.meta.isSleeping) {
        cat.meta.isSleeping = false;
        renderItemVisual(cat);
        if (!wokeSomeone) showCharacterBubble(cat, "Miau?! Koncert!");
      }
    }

    syncMusicAnimations();

    if (radioItem && radioItem.el) {
      void radioItem.el.offsetWidth;
      radioItem.el.classList.add("boing");
      if (trackInfo.id !== "off") {
        const pSym = trackInfo.particle || "♪";
        const pCls = trackInfo.particleClass || "note";
        spawnParticles(radioItem.x + radioItem.width * 0.5, radioItem.y + 6, pSym, pCls, 4);
        showCharacterBubble(radioItem, `${pSym} ${trackInfo.name}`);
        showSpeech(`Radio gra: ${trackInfo.name} — kliknij tancerzy, aby zrobili popis!`);
        completeQuestIfMatches("turn_radio");

        if (!wokeSomeone && trackInfo.reactions && trackInfo.reactions.length) {
          const awakeChars = getCharacters().filter((ch) => !state.looks[ch.type].isSleeping);
          if (awakeChars.length) {
            const speaker = awakeChars[Math.floor(Math.random() * awakeChars.length)];
            const line = trackInfo.reactions[Math.floor(Math.random() * trackInfo.reactions.length)];
            setTimeout(() => showCharacterBubble(speaker, line), 240);
          }
        }
      } else {
        showCharacterBubble(radioItem, "Cisza w radiu");
        showSpeech("Radio zostało wyłączone.");
      }
    }
  }

  // ---------------- INTERAKCJE DOTYKOWE ----------------
  function handleStartDrag(item) {
    Audio.playPop();

    if (item.isCharacter) {
      state.selectedCharType = item.type;
      updateSelectedCharacterHighlight();
      if (state.activeTab === "wardrobe" || state.activeTab === "look") {
        renderDrawer();
      }
      let needsRedraw = false;
      if (state.looks[item.type].isSleeping) {
        state.looks[item.type].isSleeping = false;
        needsRedraw = true;
      }
      if (state.looks[item.type].isSitting) {
        state.looks[item.type].isSitting = false;
        item.meta.sittingOnId = null;
        item.meta.sittingSlot = null;
        needsRedraw = true;
      }
      if (needsRedraw) {
        renderItemVisual(item);
        syncMusicAnimations();
      }
    }

    if (item.isSeat) {
      item.meta.dragPrevX = item.x;
      item.meta.dragPrevY = item.y;
    }

    if (isPortableItem(item)) {
      getRoomTabButtons().forEach((btn) => {
        if (btn.dataset.room !== state.currentRoomId) {
          btn.classList.add("is-accepting-drop");
        }
      });
    }

    if (item.removable) {
      trashDropzone.classList.add("is-visible");
      trashDropzone.classList.remove("is-hover");
    }

    if (item.type === "cat" && item.meta.isSleeping) {
      item.meta.isSleeping = false;
      renderItemVisual(item);
    }
  }

  function handleMoveItem(item, pointerEvent) {
    syncItemRelFromPixels(item);

    if (item.isSeat && typeof item.meta.dragPrevX === "number") {
      const dx = item.x - item.meta.dragPrevX;
      const dy = item.y - item.meta.dragPrevY;
      item.meta.dragPrevX = item.x;
      item.meta.dragPrevY = item.y;

      getCharacters().forEach((ch) => {
        if (ch.meta.sittingOnId === item.id) {
          ch.x += dx;
          ch.y += dy;
          syncItemRelFromPixels(ch);
          touchManager.applyTransform(ch.el, ch.x, ch.y, 1);
        }
      });
    }

    updateBubblesPosition();

    if (item.type === "lamp") {
      updateLampGlowPosition();
    }

    // Podświetlanie docelowej zakładki innego pokoju przy przeciąganiu u góry ekranu
    const hoveredRoomId = getHoveredRoomTabId(pointerEvent, item);
    getRoomTabButtons().forEach((btn) => {
      btn.classList.toggle("is-drop-target", btn.dataset.room === hoveredRoomId);
    });

    if (item.removable && pointerEvent) {
      const overTrash = !hoveredRoomId && isPointerOverTrashZone(pointerEvent.clientY);
      trashDropzone.classList.toggle("is-hover", overTrash);
    }

    const c = getCenter(item);
    const pad = 24 * state.sceneScale;

    const radio = state.items.find((it) => it.type === "radio");
    if (item.isMusicDisc && radio && radio.el) {
      radio.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, radio, pad));
    }

    if (item.isCharacter) {
      const feetX = item.x + item.width * 0.5;
      const feetY = item.y + item.height * 0.78;
      state.items
        .filter((it) => it.isSeat)
        .forEach((seat) => {
          const canSit = hasFreeSeatCapacity(seat, item);
          if (seat.el) {
            seat.el.classList.toggle(
              "is-magnet-target",
              canSit && isPointInsideBox(feetX, feetY, seat, 18 * state.sceneScale)
            );
          }
        });
    }

    if (item.isFood || item.holdable) {
      getCharacters().forEach((ch) => {
        if (ch.el) ch.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, ch, pad));
      });
      if (item.isFood) {
        const cat = state.items.find((it) => it.type === "cat");
        if (cat && cat.el) {
          cat.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, cat, pad));
        }
        const openFridge = state.items.find((it) => it.type === "fridge" && it.meta.isOpen);
        if (openFridge && openFridge.el && item.type !== "cake") {
          openFridge.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, openFridge, pad * 0.6));
        }
      }
    }

    if (item.type === "watering_can") {
      state.items
        .filter((it) => it.type === "plant")
        .forEach((pl) => {
          if (pl.el) pl.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, pl, pad));
        });
    }
  }

  function handleTapItem(item) {
    clearRoomDropHighlights();
    trashDropzone.classList.remove("is-visible", "is-hover");

    // 1. LODÓWKA — otwiera drzwi i wyjmuje pyszny smakołyk z półki!
    if (item.type === "fridge") {
      item.meta.isOpen = !item.meta.isOpen;
      renderItemVisual(item);

      if (item.meta.isOpen) {
        completeQuestIfMatches("open_fridge");
        const foodCount = state.items.filter((it) => it.isFood).length;
        if (foodCount < 14) {
          const treats =
            (KitchenAssets && KitchenAssets.FRIDGE_TREATS) ||
            ["strawberry", "milk", "juice", "apple", "cupcake_pink"];
          const chosen = treats[Math.floor(Math.random() * treats.length)];
          const dropRelX = Math.min(0.88, Math.max(0.14, item.relX + 0.13 + (Math.random() - 0.5) * 0.05));
          const dropRelY = Math.min(0.75, Math.max(0.46, item.relY + 0.16 + (Math.random() - 0.5) * 0.05));

          Audio.playSparkle();
          const treat = spawnItem(chosen, dropRelX, dropRelY);
          if (treat && treat.el) {
            void treat.el.offsetWidth;
            treat.el.classList.add("boing");
          }
          spawnParticles(item.x + item.width * 0.72, item.y + item.height * 0.45, "★", "", 4);
          showCharacterBubble(item, "Coś pysznego!");
          showSpeech(`Otwarto lodówkę — na przekąskę wyskakuje: ${treat ? treat.label : "SMAKOŁYK"}!`);
        } else {
          Audio.playClick();
          showCharacterBubble(item, "Pełna pyszności!");
          showSpeech("Lodówka otwarta — w pokoju jest już mnóstwo jedzenia!");
        }
      } else {
        Audio.playClick();
        showCharacterBubble(item, "Zamknięta!");
        showSpeech("Zamknięto lodówkę.");
      }
      return;
    }

    // 2. TOSTER — opieka pieczywo i po chwili wyrzuca chrupiącą GRZANKĘ!
    if (item.type === "toaster") {
      if (item.meta.isToasting) {
        Audio.playClick();
        showCharacterBubble(item, "Już się opieka...");
        return;
      }

      Audio.playClick();
      item.meta.isToasting = true;
      renderItemVisual(item);
      if (item.el) {
        void item.el.offsetWidth;
        item.el.classList.add("boing");
      }
      showCharacterBubble(item, "Opiekamy...");
      showSpeech("Toster opieka chrupiącą grzankę...");

      setTimeout(() => {
        item.meta.isToasting = false;
        const ownerRoomId = Rooms.ROOM_ORDER.find((rId) =>
          state.rooms[rId].items.includes(item)
        );
        if (!ownerRoomId) return;

        const offsetDir = Math.random() > 0.5 ? 0.055 : -0.055;
        const toastRelX = Math.min(0.90, Math.max(0.08, (item.relX || 0.5) + offsetDir));
        const toastRelY = Math.min(0.75, Math.max(0.20, (item.relY || 0.56) - 0.015));

        if (ownerRoomId === state.currentRoomId) {
          renderItemVisual(item);
          if (item.el) {
            void item.el.offsetWidth;
            item.el.classList.add("boing");
          }
          Audio.playSparkle();
          const toastItem = spawnItem("toast", toastRelX, toastRelY);
          if (toastItem && toastItem.el) {
            void toastItem.el.offsetWidth;
            toastItem.el.classList.add("boing");
          }
          spawnParticles(item.x + item.width * 0.5, item.y + 4, "★", "note", 4);
          showCharacterBubble(item, "Ding! Gotowe!");
          showSpeech("Ding! Z tostera wyskoczyła ciepła, chrupiąca GRZANKA!");
          completeQuestIfMatches("make_toast");
        } else {
          const silentToast = createItemRecord("toast", toastRelX, toastRelY, {});
          if (silentToast) {
            state.rooms[ownerRoomId].items.push(silentToast);
          }
        }
        persistHouseSoon();
      }, 1350);
      return;
    }

    // 3. TORT URODZINOWY — zdmuchiwanie i zapalanie świeczek z życzeniem!
    if (item.type === "cake") {
      const currentlyLit = item.meta.candlesLit !== false;
      item.meta.candlesLit = !currentlyLit;
      renderItemVisual(item);

      if (!item.meta.candlesLit) {
        Audio.playSparkle();
        spawnParticles(item.x + item.width * 0.5, item.y + 8, "✧", "note-blue", 4);
        showCharacterBubble(item, "Pomyśl życzenie!");
        showSpeech("Fuuu! Świeczki na torcie zdmuchnięte — pomyśl życzenie!");
        completeQuestIfMatches("blow_candles");
      } else {
        Audio.playPop();
        spawnParticles(item.x + item.width * 0.5, item.y + 8, "★", "note", 3);
        showCharacterBubble(item, "Sto lat! ★");
        showSpeech("Zapalono świeczki na torcie urodzinowym!");
      }
      return;
    }

    // 4. TELEWIZOR — przełącza 4 animowane kanały (Wyłączony -> Bajka -> Kosmos -> Koncert)
    if (item.type === "tv") {
      const channels =
        (LivingAssets && LivingAssets.TV_CHANNELS) || [
          { id: 0, name: "TV wyłączony", bubble: "TV wyłączony", speech: "Telewizor wyłączony." },
          { id: 1, name: "Bajka o Kotku", bubble: "Bajka o Kotku!", speech: "W telewizorze leci: Bajka o Kotku!", particle: "♥", particleClass: "note-pink" },
          { id: 2, name: "Kosmiczna Rakieta", bubble: "Kosmiczna Rakieta!", speech: "W telewizorze leci: Kosmiczna Rakieta!", particle: "✦", particleClass: "note-space" },
          { id: 3, name: "Koncert Gwiazd", bubble: "Koncert Gwiazd!", speech: "W telewizorze leci: Koncert Gwiazd!", particle: "♫", particleClass: "note-disco" }
        ];
      const nextIdx = (Number(item.meta.channel || 0) + 1) % channels.length;
      item.meta.channel = nextIdx;
      renderItemVisual(item);
      if (item.el) {
        void item.el.offsetWidth;
        item.el.classList.add("boing");
      }

      const chInfo = channels[nextIdx];
      if (nextIdx === 0) {
        Audio.playClick();
        showCharacterBubble(item, chInfo.bubble);
        showSpeech(chInfo.speech);
      } else {
        Audio.playSparkle();
        spawnParticles(
          item.x + item.width * 0.45,
          item.y + 12,
          chInfo.particle || "★",
          chInfo.particleClass || "note",
          4
        );
        showCharacterBubble(item, chInfo.bubble);
        showSpeech(chInfo.speech);
        completeQuestIfMatches("watch_tv_cartoon");

        // Radosny komentarz widzów w salonie (kotka na bajce o kotku lub dziewczynek)
        const catHere = state.items.find((it) => it.type === "cat" && !it.meta.isSleeping);
        const awakeChars = getCharacters().filter((ch) => !state.looks[ch.type].isSleeping);
        if (nextIdx === 1 && catHere && chInfo.catReaction) {
          setTimeout(() => showCharacterBubble(catHere, chInfo.catReaction), 240);
        } else if (awakeChars.length > 0 && chInfo.charReaction) {
          const seatedViewer = awakeChars.find((ch) => state.looks[ch.type].isSitting) || awakeChars[0];
          setTimeout(() => showCharacterBubble(seatedViewer, chInfo.charReaction), 240);
        }
      }
      return;
    }

    if (item.type === "radio") {
      const trackInfo = Audio.cycleTrack();
      applyRadioTrack(item, trackInfo);
      return;
    }

    if (item.type === "wardrobe_cabinet") {
      Audio.playClick();
      item.meta.isOpen = !item.meta.isOpen;
      renderItemVisual(item);
      showCharacterBubble(item, item.meta.isOpen ? "Otwarta!" : "Zamknięta!");
      showSpeech(item.meta.isOpen ? "Otwarto szafę — w środku wiszą ubranka!" : "Zamknięto szafę.");
      if (item.meta.isOpen) {
        completeQuestIfMatches("open_wardrobe_cabinet");
      }
      return;
    }

    if (item.type === "book") {
      Audio.playClick();
      item.meta.isOpen = !item.meta.isOpen;
      renderItemVisual(item);
      showCharacterBubble(item, item.meta.isOpen ? "Ciekawa bajka!" : "Koniec bajki!");
      showSpeech(item.meta.isOpen ? "Książka otwarta — można czytać!" : "Książka zamknięta.");
      return;
    }

    if (item.type === "lamp") {
      Audio.playClick();
      state.isDim = !state.isDim;
      state.rooms[state.currentRoomId].isDim = state.isDim;
      item.meta.isOn = state.isDim;
      renderItemVisual(item);
      renderBackdrop();
      showCharacterBubble(item, state.isDim ? "Pstryk!" : "Jasno!");
      showSpeech(state.isDim ? "Lampka świeci — przytulny półmrok!" : "W pokoju znów jest jasno!");
      if (state.isDim) {
        completeQuestIfMatches("turn_lamp");
      }
      return;
    }

    if (item.type === "gift") {
      Audio.playSparkle();
      const surprises = ["bear", "camera_toy", "ball", "book", "disc_dance"];
      const chosen = surprises[Math.floor(Math.random() * surprises.length)];
      const bounds = roomStage.getBoundingClientRect();
      const relX = (item.x + item.width * 0.5) / (bounds.width || 1024);
      const relY = (item.y + item.height * 0.5) / (bounds.height || 640);

      spawnParticles(item.x + item.width * 0.5, item.y + 10, "★", "", 5);
      removeItem(item);
      const toy = spawnItem(chosen, relX, relY);
      if (toy && toy.el) {
        void toy.el.offsetWidth;
        toy.el.classList.add("boing");
        showCharacterBubble(toy, `Niespodzianka: ${toy.label}!`);
      }
      showSpeech(`W prezencie była niespodzianka: ${toy ? toy.label : "ZABAWKA"}!`);
      completeQuestIfMatches("open_gift");
      return;
    }

    if (item.isCharacter) {
      state.selectedCharType = item.type;
      updateSelectedCharacterHighlight();
      if (state.activeTab === "wardrobe" || state.activeTab === "look") {
        renderDrawer();
      }

      const track = Audio.getTrackInfo();
      const isAwake = !state.looks[item.type].isSleeping;
      if (Audio.isPlayingMusic() && track.energetic && isAwake) {
        Audio.playDanceTrick();
        item.el.classList.remove("is-doing-trick");
        void item.el.offsetWidth;
        item.el.classList.add("is-doing-trick");
        setTimeout(() => {
          if (item.el) item.el.classList.remove("is-doing-trick");
        }, 650);

        const trickPool = track.trickLines || ["Ekstra obrót!", "Ale czad!"];
        const trickMsg = trickPool[Math.floor(Math.random() * trickPool.length)];
        showCharacterBubble(item, trickMsg);
        showSpeech(`${item.label} robi popis taneczny: ${trickMsg}`);
        spawnParticles(item.x + item.width * 0.5, item.y + 14, track.particle || "★", track.particleClass || "note-disco", 4);
        return;
      }

      Audio.playPop();
      const lines =
        item.type === "zosia"
          ? ["Cześć! Jestem Zosia!", "Chodźmy zwiedzić cały domek!", "Daj mi książkę do rączki!"]
          : ["Hej! Tu Maja!", "Zajrzyjmy do kuchni i salonu!", "Zatańczmy do radia!"];
      const msg = lines[Math.floor(Math.random() * lines.length)];
      showCharacterBubble(item, msg);
      showSpeech(msg);
      spawnParticles(item.x + item.width * 0.5, item.y + 20, "♥", "", 2);
      return;
    }

    if (item.type === "cat") {
      Audio.playMeow();
      item.meta.isHappy = true;
      renderItemVisual(item);

      const track = Audio.getTrackInfo();
      if (Audio.isPlayingMusic() && track.energetic && !item.meta.isSleeping) {
        Audio.playDanceTrick();
        item.el.classList.remove("is-doing-trick");
        void item.el.offsetWidth;
        item.el.classList.add("is-doing-trick");
        setTimeout(() => {
          if (item.el) item.el.classList.remove("is-doing-trick");
        }, 650);
        showCharacterBubble(item, "Miau-breakdance!");
        showSpeech("Kotek kręci taneczne salto!");
        spawnParticles(item.x + item.width * 0.5, item.y + 8, track.particle || "★", track.particleClass || "note-disco", 4);
      } else {
        showCharacterBubble(item, "Miau! Mrrr...");
        showSpeech("Kotek: Miau! Mrrr...");
        spawnParticles(item.x + item.width * 0.5, item.y + 10, "♥", "", 3);
      }

      setTimeout(() => {
        item.meta.isHappy = false;
        renderItemVisual(item);
      }, 1300);
      return;
    }

    Audio.playClick();
    showSpeech(`To jest: ${item.label}`);
  }

  function handleDropItem(item, pointerEvent) {
    const targetRoomId = getHoveredRoomTabId(pointerEvent, item);
    clearRoomDropHighlights();

    const isCancel = pointerEvent && pointerEvent.type === "pointercancel";
    const wasTrashVisible = trashDropzone.classList.contains("is-visible");
    const overTrash = !isCancel && !targetRoomId && wasTrashVisible && pointerEvent && isPointerOverTrashZone(pointerEvent.clientY);
    trashDropzone.classList.remove("is-visible", "is-hover");

    state.items.forEach((it) => {
      if (it.el) it.el.classList.remove("is-magnet-target");
    });

    // 1. Przeniesienie obiektu lub postaci na zakładkę innego pokoju w górnym pasku!
    if (targetRoomId && targetRoomId !== state.currentRoomId) {
      lastRoomDropTimestamp = performance.now();
      moveDraggedItemToRoom(item, targetRoomId);
      return;
    }

    // 2. Schowanie dodanego przedmiotu w dolnej strefie usuwania
    if (item.removable && overTrash) {
      Audio.playClick();
      const removedLabel = item.label;
      removeItem(item);
      showSpeech(`Schowano: ${removedLabel}`);
      return;
    }

    syncItemRelFromPixels(item);
    Audio.playBoing();
    updateDepthSorting();
    if (item.type === "lamp") {
      updateLampGlowPosition();
    }

    const c = getCenter(item);
    const pad = 24 * state.sceneScale;
    const bed = state.items.find((it) => it.type === "bed");
    const rug = state.items.find((it) => it.type === "rug");
    const radio = state.items.find((it) => it.type === "radio");

    if (item.isMusicDisc && item.trackId && radio && isPointInsideBox(c.x, c.y, radio, pad)) {
      const trackInfo =
        item.type === "disc_dance" ? Audio.nextPartyDiscTrack() : Audio.setTrack(item.trackId);
      item.x = Math.max(8, radio.x - item.width - 6);
      item.y = radio.y + radio.height - item.height;
      syncItemRelFromPixels(item);
      touchManager.applyTransform(item.el, item.x, item.y, 1);
      applyRadioTrack(radio, trackInfo);
      return;
    }

    if (item.type === "watering_can") {
      const targetPlant = state.items.find((it) => it.type === "plant" && isPointInsideBox(c.x, c.y, it, pad));
      if (targetPlant) {
        Audio.playSparkle();
        targetPlant.meta.isBlooming = true;
        renderItemVisual(targetPlant);
        void targetPlant.el.offsetWidth;
        targetPlant.el.classList.add("boing");
        spawnParticles(targetPlant.x + targetPlant.width * 0.5, targetPlant.y + 10, "💧", "drop", 4);
        showCharacterBubble(targetPlant, "Pięknie zakwitł!");
        showSpeech("Podlano kwiatek — rozkwitły kolorowe pąki!");
        completeQuestIfMatches("water_flower");
        return;
      }
    }

    if (item.isFood) {
      const targetChar = getCharacters().find((ch) => isPointInsideBox(c.x, c.y, ch, pad));
      if (targetChar) {
        Audio.playMniam();
        const foodType = item.type;
        const foodLabel = item.label;
        removeItem(item);
        state.looks[targetChar.type].isEating = true;
        renderItemVisual(targetChar);
        void targetChar.el.offsetWidth;
        targetChar.el.classList.add("boing");
        spawnParticles(targetChar.x + targetChar.width * 0.5, targetChar.y + 20, "♥", "", 4);
        showCharacterBubble(targetChar, "Mniam, pyszne!");
        showSpeech(`${targetChar.label}: Mniam, pyszne (${foodLabel})!`);
        if (targetChar.type === "zosia" && foodType === "apple") {
          completeQuestIfMatches("feed_zosia_apple");
        }
        setTimeout(() => {
          state.looks[targetChar.type].isEating = false;
          renderItemVisual(targetChar);
        }, 1200);
        return;
      }

      const cat = state.items.find((it) => it.type === "cat");
      if (cat && isPointInsideBox(c.x, c.y, cat, pad)) {
        Audio.playMniam();
        removeItem(item);
        cat.meta.isHappy = true;
        renderItemVisual(cat);
        void cat.el.offsetWidth;
        cat.el.classList.add("boing");
        spawnParticles(cat.x + cat.width * 0.5, cat.y + 10, "♥", "", 3);
        showCharacterBubble(cat, "Mniam! Mrrr...");
        showSpeech("Kotek: Mniam, chrup chrup!");
        setTimeout(() => {
          cat.meta.isHappy = false;
          renderItemVisual(cat);
        }, 1200);
        return;
      }

      const openFridge = state.items.find((it) => it.type === "fridge" && it.meta.isOpen);
      if (openFridge && item.type !== "cake" && isPointInsideBox(c.x, c.y, openFridge, pad * 0.6)) {
        Audio.playPop();
        const storedLabel = item.label;
        removeItem(item);
        if (openFridge.el) {
          void openFridge.el.offsetWidth;
          openFridge.el.classList.add("boing");
        }
        showCharacterBubble(openFridge, `Schowano: ${storedLabel}!`);
        showSpeech(`Włożono z powrotem do lodówki: ${storedLabel}`);
        return;
      }
    }

    if (item.holdable) {
      const targetChar = getCharacters().find((ch) => isPointInsideBox(c.x, c.y, ch, 20 * state.sceneScale));
      if (targetChar) {
        giveItemToCharacter(targetChar, item);
        return;
      }
    }

    if (item.isCharacter) {
      const feetX = item.x + item.width * 0.5;
      const feetY = item.y + item.height * 0.78;

      const targetSeat = state.items.find(
        (it) =>
          it.isSeat &&
          isPointInsideBox(feetX, feetY, it, 18 * state.sceneScale) &&
          hasFreeSeatCapacity(it, item)
      );

      if (targetSeat) {
        const slotIndex = chooseSeatSlotIndex(targetSeat, item);
        const seatPos = getSeatSlotPosition(targetSeat, item, slotIndex);
        state.looks[item.type].isSitting = true;
        state.looks[item.type].isSleeping = false;
        item.meta.sittingOnId = targetSeat.id;
        item.meta.sittingSlot = slotIndex;
        item.x = seatPos.x;
        item.y = seatPos.y;
        syncItemRelFromPixels(item);
        touchManager.applyTransform(item.el, item.x, item.y, 1);
        renderItemVisual(item);
        syncMusicAnimations();
        updateDepthSorting();
        updateBubblesPosition();

        if (targetSeat.type === "sofa") {
          const sofaOccupants = getCharacters().filter(
            (ch) => ch.meta.sittingOnId === targetSeat.id
          );
          if (sofaOccupants.length >= 2) {
            Audio.playSparkle();
            spawnParticles(targetSeat.x + targetSeat.width * 0.5, item.y + 16, "♥", "", 4);
            showCharacterBubble(item, "Super razem na kanapie!");
            showSpeech("Zosia i Maja siedzą obok siebie na kanapie!");
            completeQuestIfMatches("sit_sofa_both");
          } else {
            showCharacterBubble(item, "Ale miękka kanapa!");
            showSpeech(`${item.label} siedzi na kanapie — posadź obok drugą przyjaciółkę!`);
          }
        } else {
          showCharacterBubble(item, "Ale wygodnie!");
          showSpeech(`${item.label} siedzi na krześle!`);
          completeQuestIfMatches("sit_chair");
        }
        return;
      }

      if (bed && isPointInsideBox(feetX, feetY, bed, 12 * state.sceneScale)) {
        state.looks[item.type].isSleeping = true;
        state.looks[item.type].isSitting = false;
        item.meta.sittingOnId = null;
        item.meta.sittingSlot = null;
        renderItemVisual(item);
        syncMusicAnimations();
        spawnParticles(item.x + item.width * 0.7, item.y + 16, "Zzz", "zzz", 3);
        showCharacterBubble(item, "Pora spać... Zzz");
        showSpeech(`${item.label} śpi na łóżku... Zzz...`);
        if (item.type === "zosia") {
          completeQuestIfMatches("sleep_bed");
        }
        return;
      }

      const otherChar = getCharacters().find((ch) => ch.type !== item.type);
      if (otherChar && Math.abs(getCenter(item).x - getCenter(otherChar).x) < 115 * state.sceneScale) {
        showCharacterBubble(item, item.type === "zosia" ? "Hej Maja!" : "Cześć Zosia!");
        showSpeech("Zosia i Maja rozmawiają razem!");
        return;
      }
    }

    if (item.type === "cat") {
      const chair = state.items.find((it) => it.isSeat && isPointInsideBox(c.x, c.y, it, 12 * state.sceneScale));
      if (chair) {
        Audio.playMeow();
        item.meta.isHappy = true;
        item.x = Math.round(chair.x + (chair.width - item.width) * 0.5);
        item.y = Math.round(chair.y + chair.height * 0.65 - item.height * 0.85);
        syncItemRelFromPixels(item);
        touchManager.applyTransform(item.el, item.x, item.y, 1);
        renderItemVisual(item);
        showCharacterBubble(item, chair.type === "sofa" ? "Miękka kanapa! Mrrr" : "Moje krzesełko! Mrrr");
        setTimeout(() => {
          item.meta.isHappy = false;
          renderItemVisual(item);
        }, 1400);
        return;
      }
      if (bed && isPointInsideBox(c.x, c.y, bed, 10 * state.sceneScale)) {
        item.meta.isSleeping = true;
        renderItemVisual(item);
        syncMusicAnimations();
        spawnParticles(item.x + item.width * 0.65, item.y + 8, "Zzz", "zzz", 2);
        showCharacterBubble(item, "Zzz... Mrrr...");
        showSpeech("Kotek śpi na łóżku... Zzz...");
        return;
      }
      if (rug && isPointInsideBox(c.x, c.y, rug, 10 * state.sceneScale)) {
        Audio.playMeow();
        item.meta.isHappy = true;
        renderItemVisual(item);
        showCharacterBubble(item, "Miau! Miękki dywan!");
        showSpeech("Kotek odpoczywa na dywanie!");
        completeQuestIfMatches("cat_on_rug");
        setTimeout(() => {
          item.meta.isHappy = false;
          renderItemVisual(item);
        }, 1400);
        return;
      }
    }

    showSpeech(`Ustawiono: ${item.label}`);
  }

  // ---------------- SZAFA UBRAŃ I MAGNES ----------------
  function equipWardrobeItem(wItem, targetCharType = null) {
    const charKey = targetCharType || state.selectedCharType || "zosia";
    state.selectedCharType = charKey;
    state.looks[charKey][wItem.slot] = wItem.id;

    const charRecord = state.items.find((it) => it.type === charKey);
    if (charRecord) {
      Audio.playSparkle();
      renderItemVisual(charRecord);
      void charRecord.el.offsetWidth;
      charRecord.el.classList.add("boing");
      spawnParticles(charRecord.x + charRecord.width * 0.5, charRecord.y + 30, "★", "", 3);
      showCharacterBubble(charRecord, `Ale fajne: ${wItem.label}!`);
    } else {
      Audio.playSparkle();
    }

    if (wItem.slot === "glasses" && wItem.id !== "none") {
      completeQuestIfMatches("put_glasses");
    }

    updateSelectedCharacterHighlight();
    renderDrawer();
    showSpeech(`${charKey === "zosia" ? "Zosia" : "Maja"} ma teraz: ${wItem.label}`);
    persistHouseSoon();
  }

  function bindWardrobeCardInteraction(card, wItem) {
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let isDraggingGhost = false;

    card.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      Audio.unlock();
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      isDraggingGhost = false;
    });

    card.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isDraggingGhost && dy < -18 && Math.abs(dy) > Math.abs(dx)) {
        isDraggingGhost = true;
        try {
          card.setPointerCapture(e.pointerId);
        } catch (_) {}
        wardrobeDragGhost.innerHTML = wItem.renderIcon();
        wardrobeDragGhost.classList.add("is-active");
      }

      if (isDraggingGhost) {
        e.preventDefault();
        wardrobeDragGhost.style.transform = `translate3d(${Math.round(e.clientX - 40)}px, ${Math.round(e.clientY - 40)}px, 0)`;

        const stageRect = roomStage.getBoundingClientRect();
        const relX = e.clientX - stageRect.left;
        const relY = e.clientY - stageRect.top;

        getCharacters().forEach((ch) => {
          if (ch.el) {
            ch.el.classList.toggle("is-magnet-target", isPointInsideBox(relX, relY, ch, 44 * state.sceneScale));
          }
        });
      }
    });

    const finishGesture = (e) => {
      if (e.pointerId !== pointerId) return;
      const wasGhost = isDraggingGhost;
      pointerId = null;
      isDraggingGhost = false;

      if (wasGhost) {
        wardrobeDragGhost.classList.remove("is-active");
        const stageRect = roomStage.getBoundingClientRect();
        const relX = e.clientX - stageRect.left;
        const relY = e.clientY - stageRect.top;

        let droppedOnChar = null;
        getCharacters().forEach((ch) => {
          if (ch.el) ch.el.classList.remove("is-magnet-target");
          if (isPointInsideBox(relX, relY, ch, 52 * state.sceneScale)) {
            droppedOnChar = ch.type;
          }
        });

        if (droppedOnChar) {
          equipWardrobeItem(wItem, droppedOnChar);
        }
      } else if (Math.hypot(e.clientX - startX, e.clientY - startY) < 12) {
        equipWardrobeItem(wItem, state.selectedCharType);
      }
    };

    card.addEventListener("pointerup", finishGesture);
    card.addEventListener("pointercancel", finishGesture);
  }

  // ---------------- RENDEROWANIE SZUFLADY ----------------
  function syncDrawerTabsUI() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const isAct = b.dataset.tab === state.activeTab;
      b.classList.toggle("active", isAct);
      b.setAttribute("aria-selected", String(isAct));
    });
  }

  function setDrawerCollapsed(collapsed) {
    state.drawerCollapsed = Boolean(collapsed);
    drawer.classList.toggle("is-collapsed", state.drawerCollapsed);
    floatingCatalogBtn.classList.toggle("is-visible", state.drawerCollapsed);
    drawerToggleLabel.textContent = "SCHOWAJ";
    drawerToggleBtn.setAttribute("aria-expanded", String(!state.drawerCollapsed));
  }

  function renderDrawer() {
    drawerScroll.innerHTML = "";
    const activeLook = state.looks[state.selectedCharType] || state.looks.zosia;

    if (state.activeTab === "wardrobe") {
      Characters.WARDROBE_ITEMS.forEach((wItem) => {
        const isEquipped = activeLook[wItem.slot] === wItem.id;
        const card = document.createElement("div");
        card.className = "catalog-card" + (isEquipped ? " is-selected" : "");
        card.setAttribute("role", "button");
        card.innerHTML = `
          <div class="catalog-card-preview">${wItem.renderIcon()}</div>
          <div class="catalog-card-label">${wItem.label}</div>
        `;
        bindWardrobeCardInteraction(card, wItem);
        drawerScroll.appendChild(card);
      });
    } else if (state.activeTab === "look") {
      ["zosia", "maja"].forEach((charKey) => {
        const label = charKey === "zosia" ? "ZOSIA" : "MAJA";
        const previewCfg = { ...state.looks[charKey], hat: "none", glasses: "none", isSitting: false, hasHeldItem: false };
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (state.selectedCharType === charKey ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Characters.renderCharacterSVG(previewCfg)}</div>
          <div class="catalog-card-label">${label}</div>
        `;
        card.addEventListener("click", () => {
          Audio.playClick();
          state.selectedCharType = charKey;
          updateSelectedCharacterHighlight();
          renderDrawer();
          showSpeech(`Wybrano postać: ${label}`);
          persistHouseSoon();
        });
        drawerScroll.appendChild(card);
      });

      Characters.HAIR_STYLES.forEach((hs) => {
        const previewCfg = { ...activeLook, hairStyle: hs.id, hat: "none", glasses: "none", isSitting: false, hasHeldItem: false };
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (activeLook.hairStyle === hs.id ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Characters.renderCharacterSVG(previewCfg)}</div>
          <div class="catalog-card-label">${hs.label}</div>
        `;
        card.addEventListener("click", () => {
          activeLook.hairStyle = hs.id;
          refreshCharacterAndDrawer(`Fryzura: ${hs.label}`);
        });
        drawerScroll.appendChild(card);
      });

      Characters.HAIR_COLORS.forEach((hc) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (activeLook.hairColor === hc.id ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Assets.renderSwatchSVG(hc.light, hc.shade)}</div>
          <div class="catalog-card-label">${hc.label}</div>
        `;
        card.addEventListener("click", () => {
          activeLook.hairColor = hc.id;
          refreshCharacterAndDrawer(`Kolor włosów: ${hc.label}`);
        });
        drawerScroll.appendChild(card);
      });

      Characters.SKIN_TONES.forEach((st) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (activeLook.skin === st.id ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Assets.renderSwatchSVG(st.light, st.shade)}</div>
          <div class="catalog-card-label">${st.label}</div>
        `;
        card.addEventListener("click", () => {
          activeLook.skin = st.id;
          refreshCharacterAndDrawer(`Odcień skóry: ${st.label}`);
        });
        drawerScroll.appendChild(card);
      });

      Characters.EXPRESSIONS.forEach((ex) => {
        const previewCfg = { ...activeLook, expression: ex.id, isSleeping: false, isSitting: false, hasHeldItem: false };
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (activeLook.expression === ex.id ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Characters.renderCharacterSVG(previewCfg)}</div>
          <div class="catalog-card-label">${ex.label}</div>
        `;
        card.addEventListener("click", () => {
          activeLook.expression = ex.id;
          activeLook.isSleeping = false;
          refreshCharacterAndDrawer(`Mina: ${ex.label}`);
        });
        drawerScroll.appendChild(card);
      });
    } else if (state.activeTab === "items" || state.activeTab === "toys" || state.activeTab === "food") {
      const sortedCatalog = Assets.ITEM_CATALOG
        .filter((spec) => spec.category === state.activeTab)
        .sort((a, b) => {
          const aMatch = a.roomHint === state.currentRoomId ? 0 : 1;
          const bMatch = b.roomHint === state.currentRoomId ? 0 : 1;
          return aMatch - bMatch;
        });

      sortedCatalog.forEach((spec) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card";
        card.innerHTML = `
          <div class="catalog-card-preview">${spec.renderSVG({ isOn: state.isDim, trackId: Audio.currentTrackId })}</div>
          <div class="catalog-card-label">${spec.label}</div>
        `;
        card.addEventListener("click", () => {
          Audio.playPop();
          const jitterX = 0.50 + (Math.random() - 0.5) * 0.18;
          const jitterY = 0.64 + (Math.random() - 0.5) * 0.08;
          const spawned = spawnItem(spec.type, jitterX, jitterY, { isOn: state.isDim, trackId: Audio.currentTrackId });
          if (spawned && spawned.el) {
            void spawned.el.offsetWidth;
            spawned.el.classList.add("boing");
          }
          showSpeech(`Dodano: ${spec.label}`);
          persistHouseSoon();
        });
        drawerScroll.appendChild(card);
      });
    } else if (state.activeTab === "walls") {
      Assets.WALL_STYLES.forEach((wall) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (state.wallId === wall.id ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Assets.renderSwatchSVG(wall.top1, wall.wainscot)}</div>
          <div class="catalog-card-label">${wall.label}</div>
        `;
        card.addEventListener("click", () => {
          Audio.playClick();
          state.rooms[state.currentRoomId].wallId = wall.id;
          state.wallId = wall.id;
          renderBackdrop();
          renderDrawer();
          showSpeech(`Ściana (${Rooms.ROOM_CONFIGS[state.currentRoomId].label}): ${wall.label}`);
          persistHouseSoon();
        });
        drawerScroll.appendChild(card);
      });
    } else if (state.activeTab === "floors") {
      Assets.FLOOR_STYLES.forEach((floor) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card" + (state.floorId === floor.id ? " is-selected" : "");
        card.innerHTML = `
          <div class="catalog-card-preview">${Assets.renderSwatchSVG(floor.base1, floor.base2)}</div>
          <div class="catalog-card-label">${floor.label}</div>
        `;
        card.addEventListener("click", () => {
          Audio.playClick();
          state.rooms[state.currentRoomId].floorId = floor.id;
          state.floorId = floor.id;
          renderBackdrop();
          renderDrawer();
          showSpeech(`Podłoga (${Rooms.ROOM_CONFIGS[state.currentRoomId].label}): ${floor.label}`);
          persistHouseSoon();
        });
        drawerScroll.appendChild(card);
      });
    }
  }

  function refreshCharacterAndDrawer(message) {
    Audio.playClick();
    const ch = state.items.find((it) => it.type === state.selectedCharType);
    if (ch && ch.el) {
      renderItemVisual(ch);
      void ch.el.offsetWidth;
      ch.el.classList.add("boing");
    }
    renderDrawer();
    showSpeech(message);
    persistHouseSoon();
  }

  function buildRoomDefaultItems(roomId) {
    const cfg = Rooms.ROOM_CONFIGS[roomId];
    const layout = Rooms.getDefaultLayoutForRoom(roomId);
    const list = [];
    layout.forEach((entry) => {
      const meta = { ...(entry.meta || {}) };
      if (entry.type === "radio") meta.trackId = Audio.currentTrackId;
      if (entry.type === "lamp") meta.isOn = Boolean(cfg && cfg.defaultDim);
      const rec = createItemRecord(entry.type, entry.relX, entry.relY, meta);
      if (rec) list.push(rec);
    });
    return list;
  }

  function setupDefaultHouse() {
    clearAllBubbles();
    itemsLayer.innerHTML = "";
    fxLayer.innerHTML = "";

    state.nextId = 1;
    state.currentRoomId = "bedroom";
    state.selectedCharType = "zosia";
    state.looks = {
      zosia: { ...DEFAULT_ZOSIA_LOOK },
      maja: { ...DEFAULT_MAJA_LOOK }
    };
    state.heldItems = {
      zosia: null,
      maja: null
    };

    Rooms.ROOM_ORDER.forEach((rId) => {
      const cfg = Rooms.ROOM_CONFIGS[rId];
      state.rooms[rId] = {
        wallId: cfg.defaultWall,
        floorId: cfg.defaultFloor,
        isDim: cfg.defaultDim,
        items: buildRoomDefaultItems(rId)
      };
    });

    // Zosia, Maja i Kotek zaczynają zabawę w sypialni
    const zosiaRec = createItemRecord("zosia", 0.44, 0.58);
    const majaRec = createItemRecord("maja", 0.58, 0.59);
    const catRec = createItemRecord("cat", 0.66, 0.69, { isSleeping: false, isHappy: false });
    if (zosiaRec) state.rooms.bedroom.items.push(zosiaRec);
    if (majaRec) state.rooms.bedroom.items.push(majaRec);
    if (catRec) state.rooms.bedroom.items.push(catRec);

    renderQuestCard();
    mountActiveRoomItems(false);
  }

  function resetCurrentRoom() {
    const roomId = state.currentRoomId;
    const cfg = Rooms.ROOM_CONFIGS[roomId];
    const roomObj = state.rooms[roomId];
    if (!cfg || !roomObj) return;

    // Zachowaj bohaterki i kotka znajdujących się obecnie w tym pokoju
    const companionPositions = getCompanionSlotsForRoom(roomId);
    const preservedCompanions = roomObj.items.filter(
      (it) => it.isCharacter || it.type === "cat"
    );

    preservedCompanions.forEach((comp) => {
      const pos = companionPositions[comp.type];
      if (pos) {
        comp.relX = pos.relX;
        comp.relY = pos.relY;
      }
      if (comp.isCharacter) {
        state.looks[comp.type].isSitting = false;
        state.looks[comp.type].isSleeping = false;
        comp.meta.sittingOnId = null;
        comp.meta.sittingSlot = null;
      } else if (comp.type === "cat") {
        comp.meta.isSleeping = false;
        comp.meta.isHappy = false;
      }
    });

    roomObj.wallId = cfg.defaultWall;
    roomObj.floorId = cfg.defaultFloor;
    roomObj.isDim = cfg.defaultDim;
    roomObj.items = [...buildRoomDefaultItems(roomId), ...preservedCompanions];

    mountActiveRoomItems(true);
    renderDrawer();
    persistHouseNow();
    showSpeech(`${cfg.label}: pokój ułożony od nowa!`);
  }

  function resetEntireHouse() {
    if (Storage && typeof Storage.clearSave === "function") {
      Storage.clearSave();
    }
    state.activeTab = "wardrobe";
    state.questCollapsed = false;
    state.questIndex = 0;
    Audio.currentTrackId = "kalimba";
    if (!Audio.muted && Audio.bgmTimer) {
      Audio.setTrack("kalimba");
    }
    setupDefaultHouse();
    syncDrawerTabsUI();
    setDrawerCollapsed(false);
    renderDrawer();
    persistHouseNow();
    showSpeech("Cały domek i szafa zostały ułożone od nowa!");
  }

  function hydrateHouseFromSave(savedData) {
    if (!savedData) return false;

    clearAllBubbles();
    itemsLayer.innerHTML = "";
    fxLayer.innerHTML = "";

    Audio.muted = Boolean(savedData.audio && savedData.audio.muted);
    Audio.currentTrackId = (savedData.audio && savedData.audio.trackId) || "kalimba";

    state.currentRoomId = savedData.currentRoomId || "bedroom";
    state.selectedCharType = savedData.selectedCharType === "maja" ? "maja" : "zosia";
    state.activeTab = savedData.activeTab || "wardrobe";
    state.drawerCollapsed = Boolean(savedData.drawerCollapsed);
    state.questCollapsed = Boolean(savedData.questCollapsed);
    state.questIndex = (savedData.questIndex || 0) % QUEST_LIST.length;
    state.nextId = Math.max(1, savedData.nextId || 1);

    state.looks = {
      zosia: { ...savedData.looks.zosia, isEating: false },
      maja: { ...savedData.looks.maja, isEating: false }
    };
    state.heldItems = {
      zosia: savedData.heldItems.zosia || null,
      maja: savedData.heldItems.maja || null
    };
    state.looks.zosia.hasHeldItem = Boolean(state.heldItems.zosia);
    state.looks.maja.hasHeldItem = Boolean(state.heldItems.maja);

    Rooms.ROOM_ORDER.forEach((rId) => {
      const cfg = Rooms.ROOM_CONFIGS[rId];
      const savedRoom = savedData.rooms && savedData.rooms[rId];
      if (!savedRoom) {
        state.rooms[rId] = {
          wallId: cfg.defaultWall,
          floorId: cfg.defaultFloor,
          isDim: cfg.defaultDim,
          items: buildRoomDefaultItems(rId)
        };
        return;
      }

      const hydratedItems = [];
      savedRoom.items.forEach((entry) => {
        const meta = { ...(entry.meta || {}) };
        if (entry.type === "radio") meta.trackId = Audio.currentTrackId;
        if (entry.type === "lamp") meta.isOn = Boolean(savedRoom.isDim);
        const rec = createItemRecord(entry.type, entry.relX, entry.relY, meta, entry.id);
        if (rec) hydratedItems.push(rec);
      });

      state.rooms[rId] = {
        wallId: savedRoom.wallId,
        floorId: savedRoom.floorId,
        isDim: Boolean(savedRoom.isDim),
        items: hydratedItems
      };
    });

    // Gwarancja obecności Zosi, Mai oraz Kotka w domku
    const fallbackSlots = getCompanionSlotsForRoom(state.currentRoomId);
    ["zosia", "maja", "cat"].forEach((compType) => {
      const existsSomewhere = Rooms.ROOM_ORDER.some((rId) =>
        state.rooms[rId].items.some((it) => it.type === compType)
      );
      if (!existsSomewhere) {
        const slot = fallbackSlots[compType];
        const meta = compType === "cat" ? { isSleeping: false, isHappy: false } : {};
        const rec = createItemRecord(compType, slot.relX, slot.relY, meta);
        if (rec) state.rooms[state.currentRoomId].items.push(rec);
      }
    });

    // Walidacja powiązań siedzenia na krześle/kanapie (z ochroną przed kolizją slotów) oraz spania w łóżku
    const occupiedSeatSlots = new Map();
    ["zosia", "maja"].forEach((charKey) => {
      let ownerRoom = null;
      let charRec = null;
      for (const rId of Rooms.ROOM_ORDER) {
        const found = state.rooms[rId].items.find((it) => it.type === charKey);
        if (found) {
          ownerRoom = state.rooms[rId];
          charRec = found;
          break;
        }
      }
      if (!charRec || !ownerRoom) return;

      const seatId = charRec.meta.sittingOnId;
      const seatItem =
        typeof seatId === "number"
          ? ownerRoom.items.find((it) => it.id === seatId && it.isSeat)
          : null;

      if (seatItem) {
        const cap = seatItem.seatCapacity || 1;
        const usedSlots = occupiedSeatSlots.get(seatItem.id) || new Set();
        if (usedSlots.size < cap) {
          let desiredSlot = cap >= 2 ? (charRec.meta.sittingSlot === 1 ? 1 : 0) : 0;
          if (usedSlots.has(desiredSlot)) {
            desiredSlot = desiredSlot === 0 ? 1 : 0;
          }
          usedSlots.add(desiredSlot);
          occupiedSeatSlots.set(seatItem.id, usedSlots);
          charRec.meta.sittingSlot = desiredSlot;
          state.looks[charKey].isSitting = true;
          state.looks[charKey].isSleeping = false;
        } else {
          charRec.meta.sittingOnId = null;
          charRec.meta.sittingSlot = null;
          state.looks[charKey].isSitting = false;
        }
      } else {
        charRec.meta.sittingOnId = null;
        charRec.meta.sittingSlot = null;
        state.looks[charKey].isSitting = false;
      }

      if (state.looks[charKey].isSleeping && !ownerRoom.items.some((it) => it.type === "bed")) {
        state.looks[charKey].isSleeping = false;
      }
    });

    updateSoundButtonUI();
    syncDrawerTabsUI();
    setDrawerCollapsed(state.drawerCollapsed);
    renderQuestCard();
    mountActiveRoomItems(false);
    return true;
  }

  function updateSoundButtonUI() {
    soundIcon.innerHTML = Audio.muted ? Assets.UI_ICONS.soundOff : Assets.UI_ICONS.soundOn;
    soundLabel.textContent = Audio.muted ? "CISZA" : "DŹWIĘK";
    soundToggleBtn.classList.toggle("is-muted", Audio.muted);
    soundToggleBtn.setAttribute("aria-pressed", String(!Audio.muted));
    syncMusicAnimations();
  }

  function initUI() {
    document.getElementById("roomIconBedroom").innerHTML = Rooms.ROOM_ICONS.bedroom;
    document.getElementById("roomIconKitchen").innerHTML = Rooms.ROOM_ICONS.kitchen;
    document.getElementById("roomIconLiving").innerHTML = Rooms.ROOM_ICONS.living;

    document.getElementById("resetIcon").innerHTML = Assets.UI_ICONS.reset;
    document.getElementById("trashIcon").innerHTML = Assets.UI_ICONS.trash;
    document.getElementById("tabIconWardrobe").innerHTML = Assets.UI_ICONS.wardrobe;
    document.getElementById("tabIconLook").innerHTML = Assets.UI_ICONS.look;
    document.getElementById("tabIconItems").innerHTML = Assets.UI_ICONS.items;
    document.getElementById("tabIconToys").innerHTML = Assets.UI_ICONS.toys;
    document.getElementById("tabIconFood").innerHTML = Assets.UI_ICONS.food;
    document.getElementById("tabIconWalls").innerHTML = Assets.UI_ICONS.walls;
    document.getElementById("tabIconFloors").innerHTML = Assets.UI_ICONS.floors;

    updateSoundButtonUI();

    getRoomTabButtons().forEach((btn) => {
      btn.addEventListener("click", () => {
        if (touchManager && touchManager.activePointers && touchManager.activePointers.size > 0) {
          return;
        }
        if (performance.now() - lastRoomDropTimestamp < 260) {
          return;
        }
        const targetRoomId = btn.dataset.room;
        if (targetRoomId) {
          switchRoomByTab(targetRoomId);
        }
      });
    });

    soundToggleBtn.addEventListener("click", () => {
      Audio.toggleMute();
      updateSoundButtonUI();
      if (!Audio.muted) Audio.playClick();
      persistHouseSoon();
    });

    questCollapseBtn.addEventListener("click", () => {
      Audio.playClick();
      state.questCollapsed = !state.questCollapsed;
      questCard.classList.toggle("is-collapsed", state.questCollapsed);
      persistHouseSoon();
    });

    questSkipBtn.addEventListener("click", () => {
      Audio.playClick();
      if (state.questCollapsed) {
        state.questCollapsed = false;
      }
      state.questIndex = (state.questIndex + 1) % QUEST_LIST.length;
      renderQuestCard();
      persistHouseSoon();
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playClick();
        state.activeTab = btn.dataset.tab;
        syncDrawerTabsUI();
        setDrawerCollapsed(false);
        renderDrawer();
        persistHouseSoon();
      });
    });

    drawerToggleBtn.addEventListener("click", () => {
      Audio.playClick();
      setDrawerCollapsed(!state.drawerCollapsed);
      persistHouseSoon();
    });

    floatingCatalogBtn.addEventListener("click", () => {
      Audio.playClick();
      setDrawerCollapsed(false);
      persistHouseSoon();
    });

    // Krótkie kliknięcie OD NOWA resetuje aktywny pokój; przytrzymanie (~1 s) resetuje cały domek
    let resetHoldTimer = null;
    let resetLongPressFired = false;

    resetRoomBtn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      resetLongPressFired = false;
      clearTimeout(resetHoldTimer);
      resetHoldTimer = setTimeout(() => {
        resetLongPressFired = true;
        Audio.playSparkle();
        resetEntireHouse();
      }, 950);
    });

    const cancelResetHold = () => {
      clearTimeout(resetHoldTimer);
    };
    resetRoomBtn.addEventListener("pointerup", cancelResetHold);
    resetRoomBtn.addEventListener("pointercancel", cancelResetHold);
    resetRoomBtn.addEventListener("pointerleave", cancelResetHold);

    resetRoomBtn.addEventListener("click", () => {
      if (resetLongPressFired) {
        resetLongPressFired = false;
        return;
      }
      Audio.playClick();
      resetCurrentRoom();
    });

    window.addEventListener(
      "pointerdown",
      () => {
        Audio.unlock();
        syncMusicAnimations();
      },
      { once: true }
    );

    // Natychmiastowy zapis przy chowaniu karty / zamykaniu przeglądarki na tablecie
    window.addEventListener("pagehide", persistHouseNow);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        persistHouseNow();
      }
    });

    if (ambientFxTimer) clearInterval(ambientFxTimer);
    ambientFxTimer = setInterval(() => {
      getCharacters().forEach((ch) => {
        if (state.looks[ch.type].isSleeping) {
          spawnParticles(ch.x + ch.width * 0.72, ch.y + 18, "Zzz", "zzz", 1);
        }
      });
      const cat = state.items.find((it) => it.type === "cat");
      if (cat && cat.meta.isSleeping) {
        spawnParticles(cat.x + cat.width * 0.68, cat.y + 10, "Zzz", "zzz", 1);
      }
      const radio = state.items.find((it) => it.type === "radio");
      if (radio && Audio.isPlayingMusic()) {
        const tInfo = Audio.getTrackInfo();
        const noteSym = Math.random() > 0.45 ? (tInfo.particle || "♪") : "♫";
        const noteCls = tInfo.particleClass || "note";
        spawnParticles(radio.x + radio.width * 0.5, radio.y + 4, noteSym, noteCls, 1);
      }
    }, 2000);

    window.addEventListener("resize", () => {
      rescaleAllItemsToViewport();
    });

    window.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function bootstrap() {
    touchManager = new TouchPhysicsManager(roomStage, {
      onStartDrag: handleStartDrag,
      onTapItem: (item, e) => {
        handleTapItem(item, e);
        persistHouseSoon();
      },
      onDropItem: (item, e) => {
        handleDropItem(item, e);
        persistHouseSoon();
      },
      onMoveItem: handleMoveItem
    });

    initUI();

    const savedData =
      Storage && typeof Storage.loadSave === "function"
        ? Storage.loadSave({
            zosiaLook: DEFAULT_ZOSIA_LOOK,
            majaLook: DEFAULT_MAJA_LOOK
          })
        : null;

    if (savedData && hydrateHouseFromSave(savedData)) {
      renderDrawer();
      showSpeech("Witaj z powrotem! Twój domek i stylizacje czekają na zabawę!");
    } else {
      setupDefaultHouse();
      renderDrawer();
      persistHouseNow();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window.TocaDomek);
