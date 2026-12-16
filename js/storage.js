/* =========================================================
   js/storage.js — Lokalny zapis stanu domku (Etap 6.1 — v0.6.1)
   Automatyczny, bezpieczny zapis i odczyt z localStorage:
   - układ wszystkich 3 pokoi (Sypialnia, Kuchnia, Salon), ściany,
     podłogi, półmrok lampek, otwarte szafy/lodówka, kanał TV, świeczki
   - stylizacje i wygląd Zosi oraz Mai, pozy siedzące/śpiące i rzeczy w rączce
   - wybrana stacja radiowa, wyciszenie dźwięku, aktywna zakładka i zadanie
   Odporny na tryb prywatny przeglądarki oraz niekompletne dane.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const STORAGE_KEY = "moj_domek_save_v1";
  const SCHEMA_VERSION = 1;

  const VALID_TABS = new Set(["wardrobe", "look", "items", "toys", "food", "walls", "floors"]);
  const VALID_TRACKS = new Set(["kalimba", "musicbox", "dance", "disco", "rock", "space", "off"]);
  const COMPANION_TYPES = ["zosia", "maja", "cat"];

  let saveTimer = null;
  let storageChecked = false;
  let storageAvailable = false;

  function isStorageAvailable() {
    if (storageChecked) return storageAvailable;
    storageChecked = true;
    try {
      if (!window.localStorage) {
        storageAvailable = false;
        return false;
      }
      const probeKey = "__moj_domek_probe__";
      window.localStorage.setItem(probeKey, "1");
      window.localStorage.removeItem(probeKey);
      storageAvailable = true;
    } catch (_) {
      storageAvailable = false;
    }
    return storageAvailable;
  }

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function roundCoord(val, fallback) {
    const clamped = clampNum(val, 0.01, 0.99, fallback);
    return Number(clamped.toFixed(4));
  }

  function sanitizeItemMeta(type, rawMeta, roomIsDim, audioTrackId) {
    const src = rawMeta && typeof rawMeta === "object" ? rawMeta : {};
    const clean = {};

    if (type === "zosia" || type === "maja") {
      clean.sittingOnId =
        typeof src.sittingOnId === "number" && Number.isFinite(src.sittingOnId)
          ? src.sittingOnId
          : null;
      clean.sittingSlot =
        typeof src.sittingSlot === "number" && (src.sittingSlot === 0 || src.sittingSlot === 1)
          ? src.sittingSlot
          : null;
      return clean;
    }

    if (type === "cat") {
      clean.isSleeping = Boolean(src.isSleeping);
      clean.isHappy = false;
      return clean;
    }

    if (type === "lamp") {
      clean.isOn = Boolean(roomIsDim);
      return clean;
    }

    if (type === "radio") {
      clean.trackId = VALID_TRACKS.has(audioTrackId) ? audioTrackId : "kalimba";
      return clean;
    }

    if (type === "wardrobe_cabinet" || type === "fridge" || type === "book") {
      clean.isOpen = Boolean(src.isOpen);
      return clean;
    }

    if (type === "plant") {
      clean.isBlooming = Boolean(src.isBlooming);
      return clean;
    }

    if (type === "toaster") {
      clean.isToasting = false;
      return clean;
    }

    if (type === "cake") {
      clean.candlesLit = src.candlesLit !== false;
      return clean;
    }

    if (type === "tv") {
      const ch = Number(src.channel);
      clean.channel = Number.isInteger(ch) && ch >= 0 && ch <= 3 ? ch : 0;
      return clean;
    }

    return clean;
  }

  function sanitizeLook(rawLook, defaultLook) {
    const { Characters } = ns;
    const base = { ...defaultLook };
    if (!rawLook || typeof rawLook !== "object") {
      base.isEating = false;
      return base;
    }

    if (Characters) {
      if (Characters.SKIN_TONES.some((s) => s.id === rawLook.skin)) {
        base.skin = rawLook.skin;
      }
      if (Characters.HAIR_COLORS.some((h) => h.id === rawLook.hairColor)) {
        base.hairColor = rawLook.hairColor;
      }
      if (Characters.HAIR_STYLES.some((hs) => hs.id === rawLook.hairStyle)) {
        base.hairStyle = rawLook.hairStyle;
      }
      if (Characters.EXPRESSIONS.some((ex) => ex.id === rawLook.expression)) {
        base.expression = rawLook.expression;
      }
      ["outfit", "hat", "glasses", "shoes"].forEach((slot) => {
        const val = rawLook[slot];
        if (Characters.WARDROBE_ITEMS.some((w) => w.slot === slot && w.id === val)) {
          base[slot] = val;
        }
      });
    }

    if (typeof rawLook.eyeColor === "string" && rawLook.eyeColor.startsWith("#")) {
      base.eyeColor = rawLook.eyeColor;
    }
    if (typeof rawLook.eyeDark === "string" && rawLook.eyeDark.startsWith("#")) {
      base.eyeDark = rawLook.eyeDark;
    }

    base.isSleeping = Boolean(rawLook.isSleeping);
    base.isSitting = Boolean(rawLook.isSitting);
    base.isEating = false;
    base.hasHeldItem = false;
    return base;
  }

  function sanitizeHeldItem(rawHeld) {
    const { Assets } = ns;
    if (!rawHeld || typeof rawHeld !== "object" || typeof rawHeld.type !== "string") {
      return null;
    }
    const spec =
      Assets && Assets.ITEM_CATALOG
        ? Assets.ITEM_CATALOG.find((c) => c.type === rawHeld.type && c.holdable)
        : null;
    if (!spec) return null;

    return {
      type: spec.type,
      label: spec.label,
      meta: sanitizeItemMeta(spec.type, rawHeld.meta, false, "kalimba")
    };
  }

  function serializeState(state, audioEngine) {
    const { Rooms } = ns;
    const roomOrder = (Rooms && Rooms.ROOM_ORDER) || ["bedroom", "kitchen", "living"];
    const trackId =
      audioEngine && VALID_TRACKS.has(audioEngine.currentTrackId)
        ? audioEngine.currentTrackId
        : "kalimba";

    const roomsPayload = {};
    roomOrder.forEach((rId) => {
      const rObj = state.rooms && state.rooms[rId];
      if (!rObj) return;

      const isDim = Boolean(rObj.isDim);
      const serializedItems = [];
      (rObj.items || []).forEach((it) => {
        if (!it || typeof it.type !== "string") return;
        serializedItems.push({
          id: Number(it.id) || 1,
          type: it.type,
          relX: roundCoord(it.relX, 0.5),
          relY: roundCoord(it.relY, 0.65),
          meta: sanitizeItemMeta(it.type, it.meta, isDim, trackId)
        });
      });

      roomsPayload[rId] = {
        wallId: rObj.wallId || "blush",
        floorId: rObj.floorId || "oak",
        isDim,
        items: serializedItems
      };
    });

    return {
      version: SCHEMA_VERSION,
      savedAt: Date.now(),
      currentRoomId: roomOrder.includes(state.currentRoomId) ? state.currentRoomId : "bedroom",
      selectedCharType: state.selectedCharType === "maja" ? "maja" : "zosia",
      activeTab: VALID_TABS.has(state.activeTab) ? state.activeTab : "wardrobe",
      drawerCollapsed: Boolean(state.drawerCollapsed),
      questCollapsed: Boolean(state.questCollapsed),
      questIndex: Math.max(0, Math.floor(Number(state.questIndex) || 0)),
      nextId: Math.max(1, Math.floor(Number(state.nextId) || 1)),
      audio: {
        muted: Boolean(audioEngine && audioEngine.muted),
        trackId
      },
      looks: {
        zosia: { ...state.looks.zosia, isEating: false },
        maja: { ...state.looks.maja, isEating: false }
      },
      heldItems: {
        zosia: sanitizeHeldItem(state.heldItems && state.heldItems.zosia),
        maja: sanitizeHeldItem(state.heldItems && state.heldItems.maja)
      },
      rooms: roomsPayload
    };
  }

  function saveNow(state, audioEngine) {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (!state || !isStorageAvailable()) return false;
    try {
      const payload = serializeState(state, audioEngine);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  function scheduleSave(state, audioEngine, delayMs = 260) {
    if (!state || !isStorageAvailable()) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
    }
    saveTimer = setTimeout(() => {
      saveTimer = null;
      saveNow(state, audioEngine);
    }, delayMs);
  }

  function clearSave() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (!isStorageAvailable()) return false;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  function isKnownItemType(type) {
    const { Assets } = ns;
    if (COMPANION_TYPES.includes(type)) return true;
    return Boolean(
      Assets &&
        Array.isArray(Assets.ITEM_CATALOG) &&
        Assets.ITEM_CATALOG.some((c) => c.type === type)
    );
  }

  function isUniqueCatalogType(type) {
    const { Assets } = ns;
    if (COMPANION_TYPES.includes(type)) return true;
    const spec =
      Assets && Array.isArray(Assets.ITEM_CATALOG)
        ? Assets.ITEM_CATALOG.find((c) => c.type === type)
        : null;
    return Boolean(spec && spec.unique);
  }

  function loadSave(defaults) {
    if (!isStorageAvailable()) return null;
    const { Assets, Rooms } = ns;
    const roomOrder = (Rooms && Rooms.ROOM_ORDER) || ["bedroom", "kitchen", "living"];

    let parsed = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      parsed = JSON.parse(raw);
    } catch (_) {
      return null;
    }

    if (!parsed || parsed.version !== SCHEMA_VERSION || typeof parsed.rooms !== "object") {
      return null;
    }

    const audioTrackId =
      parsed.audio && VALID_TRACKS.has(parsed.audio.trackId)
        ? parsed.audio.trackId
        : "kalimba";
    const audioMuted = Boolean(parsed.audio && parsed.audio.muted);
    const currentRoomId = roomOrder.includes(parsed.currentRoomId)
      ? parsed.currentRoomId
      : "bedroom";

    const looks = {
      zosia: sanitizeLook(parsed.looks && parsed.looks.zosia, defaults.zosiaLook),
      maja: sanitizeLook(parsed.looks && parsed.looks.maja, defaults.majaLook)
    };

    const heldItems = {
      zosia: sanitizeHeldItem(parsed.heldItems && parsed.heldItems.zosia),
      maja: sanitizeHeldItem(parsed.heldItems && parsed.heldItems.maja)
    };
    looks.zosia.hasHeldItem = Boolean(heldItems.zosia);
    looks.maja.hasHeldItem = Boolean(heldItems.maja);

    const usedIds = new Set();
    const seenCompanions = new Set();
    let maxId = 0;

    function allocId(candidate) {
      const n = Math.floor(Number(candidate));
      if (Number.isInteger(n) && n > 0 && !usedIds.has(n)) {
        usedIds.add(n);
        if (n > maxId) maxId = n;
        return n;
      }
      maxId += 1;
      while (usedIds.has(maxId)) maxId += 1;
      usedIds.add(maxId);
      return maxId;
    }

    const cleanRooms = {};
    roomOrder.forEach((rId) => {
      const rCfg = Rooms.ROOM_CONFIGS[rId];
      const rawRoom = parsed.rooms && parsed.rooms[rId];

      if (!rawRoom || typeof rawRoom !== "object" || !Array.isArray(rawRoom.items)) {
        cleanRooms[rId] = null;
        return;
      }

      const wallValid = Assets.WALL_STYLES.some((w) => w.id === rawRoom.wallId);
      const floorValid = Assets.FLOOR_STYLES.some((f) => f.id === rawRoom.floorId);
      const isDim = Boolean(rawRoom.isDim);

      const seenUniqueInRoom = new Set();
      const validItems = [];

      rawRoom.items.forEach((entry) => {
        if (!entry || typeof entry.type !== "string" || !isKnownItemType(entry.type)) {
          return;
        }
        if (COMPANION_TYPES.includes(entry.type)) {
          if (seenCompanions.has(entry.type)) return;
          seenCompanions.add(entry.type);
        } else if (isUniqueCatalogType(entry.type)) {
          if (seenUniqueInRoom.has(entry.type)) return;
          seenUniqueInRoom.add(entry.type);
        }

        const id = allocId(entry.id);
        validItems.push({
          id,
          type: entry.type,
          relX: clampNum(entry.relX, 0.02, 0.98, 0.5),
          relY: clampNum(entry.relY, 0.05, 0.98, 0.65),
          meta: sanitizeItemMeta(entry.type, entry.meta, isDim, audioTrackId)
        });
      });

      cleanRooms[rId] = {
        wallId: wallValid ? rawRoom.wallId : rCfg.defaultWall,
        floorId: floorValid ? rawRoom.floorId : rCfg.defaultFloor,
        isDim,
        items: validItems
      };
    });

    const nextId = Math.max(maxId + 1, Math.floor(Number(parsed.nextId) || 1));

    return {
      currentRoomId,
      selectedCharType: parsed.selectedCharType === "maja" ? "maja" : "zosia",
      activeTab: VALID_TABS.has(parsed.activeTab) ? parsed.activeTab : "wardrobe",
      drawerCollapsed: Boolean(parsed.drawerCollapsed),
      questCollapsed: Boolean(parsed.questCollapsed),
      questIndex: Math.max(0, Math.floor(Number(parsed.questIndex) || 0)),
      nextId,
      audio: {
        muted: audioMuted,
        trackId: audioTrackId
      },
      looks,
      heldItems,
      rooms: cleanRooms
    };
  }

  ns.Storage = {
    STORAGE_KEY,
    SCHEMA_VERSION,
    isStorageAvailable,
    serializeState,
    saveNow,
    scheduleSave,
    loadSave,
    clearSave
  };
})(window.TocaDomek);
