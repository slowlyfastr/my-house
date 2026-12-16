/* =========================================================
   js/app.js — Główna logika gry (Etap 3 — v0.3)
   Web Audio API, dymki nad postaciami, mini-karty zadań
   wspierające naukę czytania, dwie bohaterki (Zosia i Maja)
   oraz interaktywne łączenie przedmiotów.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const { Audio, Assets, Characters, TouchPhysicsManager } = ns;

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
    isEating: false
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
    isEating: false
  };

  // Mini-karty zabaw wspierające naukę czytania mimochodem
  const QUEST_LIST = [
    {
      id: "feed_zosia_apple",
      text: "Zosia chce zjeść jabłko",
      hintType: "apple"
    },
    {
      id: "water_flower",
      text: "Podlej kwiatek konewką",
      hintType: "watering_can"
    },
    {
      id: "cat_on_rug",
      text: "Połóż kotka na dywanie",
      hintType: "cat"
    },
    {
      id: "open_gift",
      text: "Otwórz pudełko prezent",
      hintType: "gift"
    },
    {
      id: "put_glasses",
      text: "Załóż Zosi lub Mai okulary",
      hintType: "glasses"
    },
    {
      id: "sleep_bed",
      text: "Połóż Zosię spać na łóżku",
      hintType: "bed"
    },
    {
      id: "turn_lamp",
      text: "Zapal lampkę nocną",
      hintType: "lamp"
    }
  ];

  const state = {
    wallId: "blush",
    floorId: "oak",
    isDim: false,
    activeTab: "wardrobe",
    drawerCollapsed: false,
    selectedCharType: "zosia", // "zosia" lub "maja"
    items: [],
    nextId: 1,
    questIndex: 0,
    looks: {
      zosia: { ...DEFAULT_ZOSIA_LOOK },
      maja: { ...DEFAULT_MAJA_LOOK }
    }
  };

  // Referencje DOM
  const roomStage = document.getElementById("roomStage");
  const roomBackdrop = document.getElementById("roomBackdrop");
  const itemsLayer = document.getElementById("itemsLayer");
  const bubblesLayer = document.getElementById("bubblesLayer");
  const fxLayer = document.getElementById("fxLayer");
  const speechBanner = document.getElementById("speechBanner");
  const speechText = document.getElementById("speechText");
  const drawer = document.getElementById("drawer");
  const drawerScroll = document.getElementById("drawerScroll");
  const drawerToggleBtn = document.getElementById("drawerToggleBtn");
  const drawerToggleLabel = document.getElementById("drawerToggleLabel");
  const resetRoomBtn = document.getElementById("resetRoomBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundIcon = document.getElementById("soundIcon");
  const soundLabel = document.getElementById("soundLabel");
  const trashDropzone = document.getElementById("trashDropzone");
  const wardrobeDragGhost = document.getElementById("wardrobeDragGhost");
  const questCard = document.getElementById("questCard");
  const questHintIcon = document.getElementById("questHintIcon");
  const questText = document.getElementById("questText");
  const questSkipBtn = document.getElementById("questSkipBtn");

  let touchManager = null;
  let zzzTimer = null;
  const activeBubbles = new Map();

  function showSpeech(text) {
    speechText.textContent = text;
    speechBanner.classList.remove("pop");
    void speechBanner.offsetWidth;
    speechBanner.classList.add("pop");
  }

  // Dymek dialogowy bezpośrednio nad postacią lub kotkiem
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
    bubble.style.top = `${Math.max(8, Math.round(item.y - 36))}px`;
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
      el.style.top = `${Math.max(8, Math.round(item.y - 36))}px`;
    });
  }

  function spawnParticles(x, y, symbol = "♥", extraClass = "", count = 3) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "fx-particle" + (extraClass ? " " + extraClass : "");
      p.textContent = symbol;
      const offsetX = (Math.random() - 0.5) * 56;
      const offsetY = (Math.random() - 0.5) * 20;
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

    if (q.hintType === "cat") {
      questHintIcon.innerHTML = Characters.renderCatSVG({});
    } else if (q.hintType === "glasses") {
      const wGlasses = Characters.WARDROBE_ITEMS.find((w) => w.id === "round_gold");
      questHintIcon.innerHTML = wGlasses ? wGlasses.renderIcon() : "";
    } else {
      const spec = Assets.ITEM_CATALOG.find((c) => c.type === q.hintType);
      questHintIcon.innerHTML = spec ? spec.renderSVG({ isOn: true }) : "";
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
    }, 1500);
  }

  // ---------------- SCENA I OBIEKTY ----------------
  function renderBackdrop() {
    roomBackdrop.innerHTML = Assets.renderRoomBackdrop(state.wallId, state.floorId, state.isDim);
    roomStage.classList.toggle("is-dim", state.isDim);
    updateLampGlowPosition();
  }

  function updateLampGlowPosition() {
    const lamp = state.items.find((it) => it.type === "lamp");
    if (!lamp) return;
    const rect = roomStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const cx = ((lamp.x + lamp.width * 0.5) / rect.width) * 100;
    const cy = ((lamp.y + lamp.height * 0.35) / rect.height) * 100;
    roomStage.style.setProperty("--lamp-x", `${cx.toFixed(1)}%`);
    roomStage.style.setProperty("--lamp-y", `${cy.toFixed(1)}%`);
  }

  function updateDepthSorting() {
    const sorted = [...state.items].sort((a, b) => {
      if (a.isGround && !b.isGround) return -1;
      if (!a.isGround && b.isGround) return 1;
      return (a.y + a.height) - (b.y + b.height);
    });

    sorted.forEach((item, idx) => {
      if (item.el && !item.el.classList.contains("is-dragging")) {
        item.el.style.zIndex = item.isGround ? String(2 + idx) : String(10 + idx);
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

  function renderItemVisual(itemRecord) {
    if (!itemRecord || !itemRecord.visualEl) return;
    if (itemRecord.type === "zosia" || itemRecord.type === "maja") {
      itemRecord.visualEl.innerHTML = Characters.renderCharacterSVG(state.looks[itemRecord.type]);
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

    const tag = document.createElement("div");
    tag.className = "item-floating-tag";
    tag.textContent = itemRecord.label;

    const visual = document.createElement("div");
    visual.style.width = "100%";
    visual.style.height = "100%";

    el.appendChild(tag);
    el.appendChild(visual);

    itemRecord.el = el;
    itemRecord.visualEl = visual;
    renderItemVisual(itemRecord);

    touchManager.attachItem(el, itemRecord);
    touchManager.applyTransform(el, itemRecord.x, itemRecord.y, 1);
    itemsLayer.appendChild(el);
    return itemRecord;
  }

  function spawnItem(type, relX, relY, meta = {}) {
    const bounds = roomStage.getBoundingClientRect();
    const stageW = bounds.width || 1024;
    const stageH = bounds.height || 520;

    let spec = null;
    if (type === "zosia") {
      spec = { type: "zosia", label: "ZOSIA", width: 142, height: 204, unique: true, removable: false, isCharacter: true };
    } else if (type === "maja") {
      spec = { type: "maja", label: "MAJA", width: 142, height: 204, unique: true, removable: false, isCharacter: true };
    } else if (type === "cat") {
      spec = { type: "cat", label: "KOTEK", width: 94, height: 98, unique: true, removable: false };
    } else {
      spec = Assets.ITEM_CATALOG.find((c) => c.type === type);
    }
    if (!spec) return null;

    if (spec.unique) {
      const existing = state.items.find((it) => it.type === type);
      if (existing) {
        existing.x = Math.max(10, Math.min(stageW - existing.width - 10, relX * stageW - existing.width * 0.5));
        existing.y = Math.max(24, Math.min(stageH - existing.height - 6, relY * stageH - existing.height * 0.5));
        touchManager.applyTransform(existing.el, existing.x, existing.y, 1);
        void existing.el.offsetWidth;
        existing.el.classList.add("boing");
        updateDepthSorting();
        updateLampGlowPosition();
        return existing;
      }
    }

    const x = Math.max(10, Math.min(stageW - spec.width - 10, relX * stageW - spec.width * 0.5));
    const y = Math.max(24, Math.min(stageH - spec.height - 6, relY * stageH - spec.height * 0.5));

    const record = {
      id: state.nextId++,
      type: spec.type,
      label: spec.label,
      width: spec.width,
      height: spec.height,
      isGround: Boolean(spec.isGround),
      removable: Boolean(spec.removable),
      isFood: Boolean(spec.isFood),
      isCharacter: Boolean(spec.isCharacter),
      x,
      y,
      meta: { ...meta },
      el: null,
      visualEl: null
    };

    state.items.push(record);
    createItemElement(record);
    updateDepthSorting();
    updateSelectedCharacterHighlight();
    return record;
  }

  function removeItem(item) {
    const idx = state.items.indexOf(item);
    if (idx === -1) return;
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

  function isPointerOverDrawer(clientY) {
    const drawerRect = drawer.getBoundingClientRect();
    return clientY >= drawerRect.top - 10;
  }

  function getCharacters() {
    return state.items.filter((it) => it.isCharacter);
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
      if (state.looks[item.type].isSleeping) {
        state.looks[item.type].isSleeping = false;
        renderItemVisual(item);
      }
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
    updateBubblesPosition();

    if (item.type === "lamp") {
      updateLampGlowPosition();
    }

    if (item.removable && pointerEvent) {
      const overTrash = isPointerOverDrawer(pointerEvent.clientY);
      trashDropzone.classList.toggle("is-hover", overTrash);
    }

    const c = getCenter(item);

    // Podświetlenie Zosi, Mai i Kotka przy zbliżaniu jedzenia
    if (item.isFood) {
      getCharacters().forEach((ch) => {
        if (ch.el) ch.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, ch, 24));
      });
      const cat = state.items.find((it) => it.type === "cat");
      if (cat && cat.el) {
        cat.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, cat, 24));
      }
    }

    // Podświetlenie kwiatka przy zbliżaniu konewki
    if (item.type === "watering_can") {
      state.items
        .filter((it) => it.type === "plant")
        .forEach((pl) => {
          if (pl.el) pl.el.classList.toggle("is-magnet-target", isPointInsideBox(c.x, c.y, pl, 22));
        });
    }
  }

  function handleTapItem(item) {
    trashDropzone.classList.remove("is-visible", "is-hover");

    if (item.type === "lamp") {
      Audio.playClick();
      state.isDim = !state.isDim;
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

    // Pudełko PREZENT — otwiera się i losuje zabawkę!
    if (item.type === "gift") {
      Audio.playSparkle();
      const surprises = ["bear", "camera_toy", "ball", "backpack_pink"];
      const chosen = surprises[Math.floor(Math.random() * surprises.length)];
      const bounds = roomStage.getBoundingClientRect();
      const relX = (item.x + item.width * 0.5) / (bounds.width || 1024);
      const relY = (item.y + item.height * 0.5) / (bounds.height || 520);

      spawnParticles(item.x + item.width * 0.5, item.y + 10, "★", "", 5);
      removeItem(item);
      const toy = spawnItem(chosen, relX, relY);
      if (toy && toy.el) {
        void toy.el.offsetWidth;
        toy.el.classList.add("boing");
        showCharacterBubble(toy, `Niespodzianka: ${toy.label}!`);
      }
      showSpeech(`W prezencie była zabawka: ${toy ? toy.label : "NIESPODZIANKA"}!`);
      completeQuestIfMatches("open_gift");
      return;
    }

    if (item.isCharacter) {
      Audio.playPop();
      state.selectedCharType = item.type;
      updateSelectedCharacterHighlight();
      if (state.activeTab === "wardrobe" || state.activeTab === "look") {
        renderDrawer();
      }
      const lines =
        item.type === "zosia"
          ? ["Cześć! Jestem Zosia!", "Przebierz mnie w szafie!", "Ale fajny dzień!"]
          : ["Hej! Tu Maja!", "Super razem się bawimy!", "Lubię nasz domek!"];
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
      showCharacterBubble(item, "Miau! Mrrr...");
      showSpeech("Kotek: Miau! Mrrr...");
      spawnParticles(item.x + item.width * 0.5, item.y + 10, "♥", "", 3);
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
    trashDropzone.classList.remove("is-visible", "is-hover");

    state.items.forEach((it) => {
      if (it.el) it.el.classList.remove("is-magnet-target");
    });

    // 1. Usunięcie dodanego elementu w strefie SCHOWAJ
    if (item.removable && pointerEvent && isPointerOverDrawer(pointerEvent.clientY)) {
      Audio.playClick();
      const removedLabel = item.label;
      removeItem(item);
      showSpeech(`Schowano: ${removedLabel}`);
      return;
    }

    Audio.playBoing();
    updateDepthSorting();
    if (item.type === "lamp") {
      updateLampGlowPosition();
    }

    const c = getCenter(item);
    const bed = state.items.find((it) => it.type === "bed");
    const rug = state.items.find((it) => it.type === "rug");

    // 2. Konewka + Kwiatek -> rozkwitanie!
    if (item.type === "watering_can") {
      const targetPlant = state.items.find((it) => it.type === "plant" && isPointInsideBox(c.x, c.y, it, 24));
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

    // 3. Karmienie i pojenie Zosi, Mai lub Kotka
    if (item.isFood) {
      const targetChar = getCharacters().find((ch) => isPointInsideBox(c.x, c.y, ch, 24));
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
      if (cat && isPointInsideBox(c.x, c.y, cat, 24)) {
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
    }

    // 4. Spanie Zosi lub Mai na łóżku + rozmowa przyjaciółek
    if (item.isCharacter) {
      const feetX = item.x + item.width * 0.5;
      const feetY = item.y + item.height * 0.72;
      if (bed && isPointInsideBox(feetX, feetY, bed, 12)) {
        state.looks[item.type].isSleeping = true;
        renderItemVisual(item);
        spawnParticles(item.x + item.width * 0.7, item.y + 16, "Zzz", "zzz", 3);
        showCharacterBubble(item, "Pora spać... Zzz");
        showSpeech(`${item.label} śpi na łóżku... Zzz...`);
        if (item.type === "zosia") {
          completeQuestIfMatches("sleep_bed");
        }
        return;
      }

      // Jeśli Zosia i Maja stoją obok siebie, witają się!
      const otherChar = getCharacters().find((ch) => ch.type !== item.type);
      if (otherChar && Math.abs(getCenter(item).x - getCenter(otherChar).x) < 115) {
        showCharacterBubble(item, item.type === "zosia" ? "Hej Maja!" : "Cześć Zosia!");
        showSpeech("Zosia i Maja rozmawiają razem!");
        return;
      }
    }

    // 5. Kotek na łóżku lub dywanie
    if (item.type === "cat") {
      if (bed && isPointInsideBox(c.x, c.y, bed, 10)) {
        item.meta.isSleeping = true;
        renderItemVisual(item);
        spawnParticles(item.x + item.width * 0.65, item.y + 8, "Zzz", "zzz", 2);
        showCharacterBubble(item, "Zzz... Mrrr...");
        showSpeech("Kotek śpi na łóżku... Zzz...");
        return;
      }
      if (rug && isPointInsideBox(c.x, c.y, rug, 10)) {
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

  // ---------------- SZAFA I MAGNES ----------------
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
    }

    if (wItem.slot === "glasses" && wItem.id !== "none") {
      completeQuestIfMatches("put_glasses");
    }

    updateSelectedCharacterHighlight();
    renderDrawer();
    showSpeech(`${charKey === "zosia" ? "Zosia" : "Maja"} ma teraz: ${wItem.label}`);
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
        wardrobeDragGhost.style.transform = `translate3d(${Math.round(e.clientX - 42)}px, ${Math.round(e.clientY - 42)}px, 0)`;

        const stageRect = roomStage.getBoundingClientRect();
        const relX = e.clientX - stageRect.left;
        const relY = e.clientY - stageRect.top;

        getCharacters().forEach((ch) => {
          if (ch.el) {
            ch.el.classList.toggle("is-magnet-target", isPointInsideBox(relX, relY, ch, 45));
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
          if (isPointInsideBox(relX, relY, ch, 55)) {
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
      // Kafelki wyboru aktywnej dziewczynki (Zosia / Maja)
      ["zosia", "maja"].forEach((charKey) => {
        const label = charKey === "zosia" ? "ZOSIA" : "MAJA";
        const previewCfg = { ...state.looks[charKey], hat: "none", glasses: "none" };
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
        });
        drawerScroll.appendChild(card);
      });

      // Fryzury
      Characters.HAIR_STYLES.forEach((hs) => {
        const previewCfg = { ...activeLook, hairStyle: hs.id, hat: "none", glasses: "none" };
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

      // Kolory włosów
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

      // Odcienie skóry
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

      // Miny
      Characters.EXPRESSIONS.forEach((ex) => {
        const previewCfg = { ...activeLook, expression: ex.id, isSleeping: false };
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
      Assets.ITEM_CATALOG.filter((spec) => spec.category === state.activeTab).forEach((spec) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "catalog-card";
        card.innerHTML = `
          <div class="catalog-card-preview">${spec.renderSVG({ isOn: state.isDim })}</div>
          <div class="catalog-card-label">${spec.label}</div>
        `;
        card.addEventListener("click", () => {
          Audio.playPop();
          const jitterX = 0.48 + (Math.random() - 0.5) * 0.16;
          const jitterY = 0.68 + (Math.random() - 0.5) * 0.12;
          const spawned = spawnItem(spec.type, jitterX, jitterY, { isOn: state.isDim });
          if (spawned && spawned.el) {
            void spawned.el.offsetWidth;
            spawned.el.classList.add("boing");
          }
          showSpeech(`Dodano: ${spec.label}`);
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
          state.wallId = wall.id;
          renderBackdrop();
          renderDrawer();
          showSpeech(`Ściana: ${wall.label}`);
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
          state.floorId = floor.id;
          renderBackdrop();
          renderDrawer();
          showSpeech(`Podłoga: ${floor.label}`);
        });
        drawerScroll.appendChild(card);
      });
    }
  }

  function refreshCharacterAndDrawer(message) {
    Audio.playClick();
    const ch = state.items.find((it) => it.type === state.selectedCharType);
    if (ch) {
      renderItemVisual(ch);
      void ch.el.offsetWidth;
      ch.el.classList.add("boing");
    }
    renderDrawer();
    showSpeech(message);
  }

  function setupDefaultRoom() {
    itemsLayer.innerHTML = "";
    bubblesLayer.innerHTML = "";
    fxLayer.innerHTML = "";
    activeBubbles.clear();

    state.items = [];
    state.nextId = 1;
    state.isDim = false;
    state.selectedCharType = "zosia";
    state.looks = {
      zosia: { ...DEFAULT_ZOSIA_LOOK },
      maja: { ...DEFAULT_MAJA_LOOK }
    };

    renderBackdrop();
    renderQuestCard();

    // Przytulny układ startowy z Zosią, Mają, Kotkiem i interaktywnymi przedmiotami
    spawnItem("rug", 0.56, 0.85);
    spawnItem("bed", 0.20, 0.67);
    spawnItem("lamp", 0.82, 0.60, { isOn: false });
    spawnItem("zosia", 0.42, 0.72);
    spawnItem("maja", 0.55, 0.73);
    spawnItem("cat", 0.67, 0.85, { isSleeping: false, isHappy: false });
    spawnItem("gift", 0.30, 0.86);
    spawnItem("apple", 0.75, 0.86);
    spawnItem("plant", 0.91, 0.73, { isBlooming: false });

    updateDepthSorting();
    updateLampGlowPosition();
    updateSelectedCharacterHighlight();
  }

  function updateSoundButtonUI() {
    soundIcon.innerHTML = Audio.muted ? Assets.UI_ICONS.soundOff : Assets.UI_ICONS.soundOn;
    soundLabel.textContent = Audio.muted ? "CISZA" : "DŹWIĘK";
    soundToggleBtn.classList.toggle("is-muted", Audio.muted);
    soundToggleBtn.setAttribute("aria-pressed", String(!Audio.muted));
  }

  function initUI() {
    document.getElementById("roomBadgeIcon").innerHTML = Assets.UI_ICONS.bedroom;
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

    soundToggleBtn.addEventListener("click", () => {
      Audio.toggleMute();
      updateSoundButtonUI();
      if (!Audio.muted) Audio.playClick();
    });

    questSkipBtn.addEventListener("click", () => {
      Audio.playClick();
      state.questIndex = (state.questIndex + 1) % QUEST_LIST.length;
      renderQuestCard();
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playClick();
        document.querySelectorAll(".tab-btn").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        state.activeTab = btn.dataset.tab;

        if (state.drawerCollapsed) {
          state.drawerCollapsed = false;
          drawer.classList.remove("is-collapsed");
          drawerToggleLabel.textContent = "SCHOWAJ";
        }
        renderDrawer();
      });
    });

    drawerToggleBtn.addEventListener("click", () => {
      Audio.playClick();
      state.drawerCollapsed = !state.drawerCollapsed;
      drawer.classList.toggle("is-collapsed", state.drawerCollapsed);
      drawerToggleLabel.textContent = state.drawerCollapsed ? "KATALOG" : "SCHOWAJ";
      drawerToggleBtn.setAttribute("aria-expanded", String(!state.drawerCollapsed));
    });

    resetRoomBtn.addEventListener("click", () => {
      Audio.playClick();
      setupDefaultRoom();
      renderDrawer();
      showSpeech("Pokój ułożony od nowa!");
    });

    // Odblokowanie Web Audio przy pierwszym dotyku ekranu na tablecie/telefonie
    window.addEventListener("pointerdown", () => Audio.unlock(), { once: true });

    if (zzzTimer) clearInterval(zzzTimer);
    zzzTimer = setInterval(() => {
      getCharacters().forEach((ch) => {
        if (state.looks[ch.type].isSleeping) {
          spawnParticles(ch.x + ch.width * 0.72, ch.y + 18, "Zzz", "zzz", 1);
        }
      });
      const cat = state.items.find((it) => it.type === "cat");
      if (cat && cat.meta.isSleeping) {
        spawnParticles(cat.x + cat.width * 0.68, cat.y + 10, "Zzz", "zzz", 1);
      }
    }, 2400);

    window.addEventListener("resize", () => {
      const bounds = roomStage.getBoundingClientRect();
      state.items.forEach((item) => {
        item.x = Math.min(Math.max(0, bounds.width - item.width), item.x);
        item.y = Math.min(Math.max(24, bounds.height - item.height + 6), item.y);
        touchManager.applyTransform(item.el, item.x, item.y, 1);
      });
      updateDepthSorting();
      updateLampGlowPosition();
      updateBubblesPosition();
    });

    window.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function bootstrap() {
    touchManager = new TouchPhysicsManager(roomStage, {
      onStartDrag: handleStartDrag,
      onTapItem: handleTapItem,
      onDropItem: handleDropItem,
      onMoveItem: handleMoveItem
    });

    initUI();
    renderDrawer();
    setupDefaultRoom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window.TocaDomek);
