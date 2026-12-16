/* =========================================================
   js/characters.js — Styl Animal Crossing / Wii Mii 3D Chibi (v0.5.1)
   Szkieletowe figurki 2.5D (Zosia, Maja oraz Kotek) z osobnymi
   stawami rączek, nóżek, główki, włosów i ogonka do animacji tańca!
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  let charUid = 1;
  function nextUid(prefix) {
    return `${prefix}_${charUid++}`;
  }

  const SKIN_TONES = [
    { id: "porcelain", label: "JASNA", light: "#FFF1E8", mid: "#FDE0CE", shade: "#EBC0A8", stroke: "#D9A68C", cheek: "#FF9EB8" },
    { id: "peach", label: "BRZOSKWINIA", light: "#FFE3D0", mid: "#F8C9AE", shade: "#E2A686", stroke: "#CC8C6B", cheek: "#FF85A2" },
    { id: "honey", label: "OLIWKOWA", light: "#F0C8A4", mid: "#E0AE82", shade: "#C48D5E", stroke: "#AD7649", cheek: "#EB7B90" },
    { id: "caramel", label: "KARMELOWA", light: "#CC946E", mid: "#B57952", shade: "#945B38", stroke: "#7D4828", cheek: "#E06D7E" }
  ];

  const HAIR_COLORS = [
    { id: "honey_blonde", label: "ZŁOTY BLOND", light: "#FFE999", mid: "#F7C854", shade: "#D99E2B", stroke: "#BF851D", shine: "#FFF9D6" },
    { id: "chestnut", label: "KASZTAN", light: "#A86B4C", mid: "#854D32", shade: "#61331E", stroke: "#4D2514", shine: "#C98D6E" },
    { id: "strawberry", label: "RUDY", light: "#F28D72", mid: "#DB674B", shade: "#B3462D", stroke: "#96351E", shine: "#FFB8A3" },
    { id: "espresso", label: "CIEMNY BRĄZ", light: "#59484D", mid: "#3D3034", shade: "#261D20", stroke: "#1C1417", shine: "#856F75" }
  ];

  const HAIR_STYLES = [
    { id: "wavy_long", label: "DŁUGIE FALE" },
    { id: "twin_buns", label: "DWA KOCZKI" },
    { id: "high_ponytail", label: "KUCYK" },
    { id: "sleek_bob", label: "BOB" }
  ];

  const EXPRESSIONS = [
    { id: "sweet", label: "SŁODKI :3" },
    { id: "wink", label: "PUSZCZA OKO" },
    { id: "sparkle", label: "ZACHWYT" }
  ];

  const WARDROBE_ITEMS = [
    {
      slot: "outfit",
      id: "pastel_dress",
      label: "SUKIENKA",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <path d="M25 18 L55 18 L68 64 Q40 71 12 64 Z" fill="#FFB3CB" stroke="#E07A9B" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M28 18 Q40 29 52 18" fill="#FFFFFF" stroke="#E0C8D0" stroke-width="2"/>
          <rect x="23" y="36" width="34" height="6" rx="3" fill="#FFE082" stroke="#D9A634" stroke-width="1.8"/>
          <circle cx="40" cy="39" r="4" fill="#FF7597"/>
        </svg>
      `
    },
    {
      slot: "outfit",
      id: "hoodie_skirt",
      label: "BLUZA I SPÓDNICA",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 42 L62 42 L68 66 L12 66 Z" fill="#A5D8FF" stroke="#6BA8DB" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="28" y1="43" x2="25" y2="65" stroke="#6BA8DB" stroke-width="2"/>
          <line x1="40" y1="43" x2="40" y2="65" stroke="#6BA8DB" stroke-width="2"/>
          <line x1="52" y1="43" x2="55" y2="65" stroke="#6BA8DB" stroke-width="2"/>
          <rect x="17" y="14" width="46" height="31" rx="13" fill="#E2D9FF" stroke="#A694E0" stroke-width="2.4"/>
          <path d="M40 35 C34 30, 31 26, 35 23 C37 22, 39 24, 40 25 C41 24, 43 22, 45 23 C49 26, 46 30, 40 35 Z" fill="#FF7597"/>
        </svg>
      `
    },
    {
      slot: "outfit",
      id: "denim_overalls",
      label: "OGRODNICZKI",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <rect x="19" y="14" width="42" height="25" rx="10" fill="#FFF099" stroke="#E0B642" stroke-width="2.2"/>
          <path d="M21 28 L59 28 L61 66 L44 66 L44 50 L36 50 L36 66 L19 66 Z"
                fill="#74B9FF" stroke="#4A8ED6" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="31" y="36" width="18" height="11" rx="4" fill="#A5D8FF" stroke="#4A8ED6" stroke-width="1.8"/>
          <circle cx="28" cy="32" r="2.5" fill="#FFE066"/>
          <circle cx="52" cy="32" r="2.5" fill="#FFE066"/>
        </svg>
      `
    },
    {
      slot: "outfit",
      id: "star_pajamas",
      label: "PIŻAMKA",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <rect x="18" y="14" width="44" height="29" rx="12" fill="#FFD6E7" stroke="#E08FA9" stroke-width="2.2"/>
          <path d="M21 41 L59 41 L61 66 L44 66 L44 52 L36 52 L36 66 L19 66 Z"
                fill="#FFD6E7" stroke="#E08FA9" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="31" cy="27" r="3.2" fill="#FFE066"/><circle cx="49" cy="25" r="3.2" fill="#FFE066"/>
          <circle cx="40" cy="34" r="3" fill="#FFFFFF"/><circle cx="29" cy="54" r="3" fill="#FFE066"/>
          <circle cx="51" cy="54" r="3" fill="#FFE066"/>
        </svg>
      `
    },
    {
      slot: "hat",
      id: "headphones",
      label: "SŁUCHAWKI",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 46 A22 22 0 0 1 62 46" fill="none" stroke="#FF85A2" stroke-width="7" stroke-linecap="round"/>
          <rect x="10" y="37" width="13" height="23" rx="6.5" fill="#9BF0D1" stroke="#4DB892" stroke-width="2.4"/>
          <rect x="57" y="37" width="13" height="23" rx="6.5" fill="#9BF0D1" stroke="#4DB892" stroke-width="2.4"/>
        </svg>
      `
    },
    {
      slot: "hat",
      id: "tiara",
      label: "KORONA",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 56 L19 28 L31 41 L40 22 L49 41 L61 28 L64 56 Z"
                fill="#FFE066" stroke="#D9A026" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="40" cy="45" r="4" fill="#FF7597"/>
          <circle cx="27" cy="47" r="3" fill="#6BD4B1"/>
          <circle cx="53" cy="47" r="3" fill="#6BD4B1"/>
        </svg>
      `
    },
    {
      slot: "hat",
      id: "velvet_bow",
      label: "KOKARDA",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <path d="M40 40 L16 24 L16 56 Q28 50 40 40 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M40 40 L64 24 L64 56 Q52 50 40 40 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="34" y="32" width="12" height="16" rx="5" fill="#FFE082" stroke="#D9A634" stroke-width="2"/>
        </svg>
      `
    },
    {
      slot: "hat",
      id: "none",
      label: "BEZ DODATKU",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="22" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="2.5"/>
          <line x1="27" y1="27" x2="53" y2="53" stroke="#FF7597" stroke-width="3.5" stroke-linecap="round"/>
        </svg>
      `
    },
    {
      slot: "glasses",
      id: "round_gold",
      label: "OKULARY",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25" cy="42" r="13" fill="rgba(214, 240, 255, 0.55)" stroke="#E0A229" stroke-width="3.5"/>
          <circle cx="55" cy="42" r="13" fill="rgba(214, 240, 255, 0.55)" stroke="#E0A229" stroke-width="3.5"/>
          <line x1="38" y1="42" x2="42" y2="42" stroke="#E0A229" stroke-width="3.5"/>
        </svg>
      `
    },
    {
      slot: "glasses",
      id: "heart_shades",
      label: "SERDUSZKA",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <path d="M25 53 C12 43, 8 33, 16 29 C21 27, 24 31, 25 34 C26 31, 29 27, 34 29 C42 33, 38 43, 25 53 Z"
                fill="#FF85A2" stroke="#D94A6E" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M55 53 C42 43, 38 33, 46 29 C51 27, 54 31, 55 34 C56 31, 59 27, 64 29 C72 33, 68 43, 55 53 Z"
                fill="#FF85A2" stroke="#D94A6E" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="37" y1="37" x2="43" y2="37" stroke="#D94A6E" stroke-width="3"/>
        </svg>
      `
    },
    {
      slot: "glasses",
      id: "none",
      label: "BEZ OKULARÓW",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="22" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="2.5"/>
          <line x1="27" y1="53" x2="53" y2="27" stroke="#FF7597" stroke-width="3.5" stroke-linecap="round"/>
        </svg>
      `
    },
    {
      slot: "shoes",
      id: "hightops",
      label: "TRAMPKI",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <rect x="11" y="30" width="24" height="24" rx="10" fill="#FF85A2" stroke="#D94A6E" stroke-width="2.2"/>
          <rect x="45" y="30" width="24" height="24" rx="10" fill="#FF85A2" stroke="#D94A6E" stroke-width="2.2"/>
          <rect x="11" y="47" width="24" height="7" rx="3.5" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="1.8"/>
          <rect x="45" y="47" width="24" height="7" rx="3.5" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="1.8"/>
        </svg>
      `
    },
    {
      slot: "shoes",
      id: "boots",
      label: "BOTKI",
      renderIcon: () => `
        <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <rect x="12" y="28" width="23" height="26" rx="10" fill="#FFE082" stroke="#D9A026" stroke-width="2.2"/>
          <rect x="45" y="28" width="23" height="26" rx="10" fill="#FFE082" stroke="#D9A026" stroke-width="2.2"/>
          <rect x="12" y="48" width="23" height="6" rx="3" fill="#B57952"/>
          <rect x="45" y="48" width="23" height="6" rx="3" fill="#B57952"/>
        </svg>
      `
    }
  ];

  // Wspólny szkieletowy generator figurki 3D Chibi dla Zosi i Mai
  function renderCharacterSVG(cfg) {
    const skin = SKIN_TONES.find((s) => s.id === cfg.skin) || SKIN_TONES[0];
    const hair = HAIR_COLORS.find((h) => h.id === cfg.hairColor) || HAIR_COLORS[0];
    const isSleeping = Boolean(cfg.isSleeping);
    const isEating = Boolean(cfg.isEating);
    const isSitting = Boolean(cfg.isSitting);
    const hasHeldItem = Boolean(cfg.hasHeldItem);
    const eyeTint = cfg.eyeColor || "#7C3AED";
    const eyeDark = cfg.eyeDark || "#2E1065";

    const skinGradId = nextUid("z_skin");
    const hairGradId = nextUid("z_hair");
    const hairBackGradId = nextUid("z_hair_b");
    const outfitGradId = nextUid("z_out");

    // 1. Tylna warstwa włosów 3D (z tym samym punktem obrotu co głowa: 85, 124)
    let backHairSVG = "";
    if (cfg.hairStyle === "wavy_long") {
      backHairSVG = `
        <path d="M32 76 C22 114, 24 152, 42 164 C54 170, 62 158, 68 148 L102 148 C108 158, 116 170, 128 164 C146 152, 148 114, 138 76 Z"
              fill="url(#${hairBackGradId})" stroke="${hair.stroke}" stroke-width="2.4" stroke-linejoin="round"/>
      `;
    } else if (cfg.hairStyle === "twin_buns") {
      backHairSVG = `
        <circle cx="34" cy="44" r="19" fill="url(#${hairGradId})" stroke="${hair.stroke}" stroke-width="2.4"/>
        <circle cx="136" cy="44" r="19" fill="url(#${hairGradId})" stroke="${hair.stroke}" stroke-width="2.4"/>
        <path d="M38 60 Q47 64 53 56" fill="none" stroke="#FF7597" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M132 60 Q123 64 117 56" fill="none" stroke="#FF7597" stroke-width="5.5" stroke-linecap="round"/>
      `;
    } else if (cfg.hairStyle === "high_ponytail") {
      backHairSVG = `
        <path d="M90 22 C126 14, 148 48, 136 98 C131 114, 118 115, 112 100 C116 70, 105 46, 86 36 Z"
              fill="url(#${hairBackGradId})" stroke="${hair.stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="94" cy="28" r="7.5" fill="#FF7597" stroke="#D94A6E" stroke-width="2"/>
      `;
    } else {
      backHairSVG = `
        <path d="M32 72 C26 104, 32 128, 50 132 L120 132 C138 128, 144 104, 138 72 Z"
              fill="url(#${hairBackGradId})" stroke="${hair.stroke}" stroke-width="2.4" stroke-linejoin="round"/>
      `;
    }

    // 2. Osobne buciki dla lewej i prawej nóżki
    let leftShoeSVG = "";
    let rightShoeSVG = "";
    if (cfg.shoes === "boots") {
      leftShoeSVG = `
        <rect x="55" y="206" width="25" height="28" rx="12" fill="#FFE082" stroke="#D9A026" stroke-width="2.4"/>
        <rect x="55" y="227" width="25" height="7" rx="3.5" fill="#B57952"/>
      `;
      rightShoeSVG = `
        <rect x="90" y="206" width="25" height="28" rx="12" fill="#FFE082" stroke="#D9A026" stroke-width="2.4"/>
        <rect x="90" y="227" width="25" height="7" rx="3.5" fill="#B57952"/>
      `;
    } else {
      leftShoeSVG = `
        <rect x="59" y="200" width="17" height="14" rx="5" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="2"/>
        <rect x="54" y="210" width="27" height="24" rx="12" fill="#FF85A2" stroke="#D94A6E" stroke-width="2.4"/>
        <rect x="54" y="226" width="27" height="8" rx="4" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="2"/>
        <ellipse cx="64" cy="216" rx="4" ry="2" fill="#FFC2D1"/>
      `;
      rightShoeSVG = `
        <rect x="94" y="200" width="17" height="14" rx="5" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="2"/>
        <rect x="89" y="210" width="27" height="24" rx="12" fill="#FF85A2" stroke="#D94A6E" stroke-width="2.4"/>
        <rect x="89" y="226" width="27" height="8" rx="4" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="2"/>
        <ellipse cx="99" cy="216" rx="4" ry="2" fill="#FFC2D1"/>
      `;
    }

    // 3. Strój oraz osobne rękawki połączone ze stawem barkowym lewej i prawej ręki
    let outfitGradientDef = "";
    let outfitSVG = "";
    let leftSleeveInner = "";
    let rightSleeveInner = "";

    if (cfg.outfit === "hoodie_skirt") {
      outfitGradientDef = `
        <linearGradient id="${outfitGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#EDE7FF"/>
          <stop offset="100%" stop-color="#C9BAFA"/>
        </linearGradient>
      `;
      leftSleeveInner = `<ellipse cx="46" cy="147" rx="10.5" ry="13.5" fill="#E2D9FF" stroke="#A694E0" stroke-width="2.2"/>`;
      rightSleeveInner = `<ellipse cx="124" cy="147" rx="10.5" ry="13.5" fill="#E2D9FF" stroke="#A694E0" stroke-width="2.2"/>`;
      outfitSVG = `
        <path d="M52 168 L118 168 L126 196 Q85 203 44 196 Z" fill="#A5D8FF" stroke="#6BA8DB" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="68" y1="169" x2="65" y2="197" stroke="#6BA8DB" stroke-width="2"/>
        <line x1="85" y1="169" x2="85" y2="198" stroke="#6BA8DB" stroke-width="2"/>
        <line x1="102" y1="169" x2="105" y2="197" stroke="#6BA8DB" stroke-width="2"/>
        <path d="M54 134 C48 148, 48 172, 54 176 L116 176 C122 172, 122 148, 116 134 Z"
              fill="url(#${outfitGradId})" stroke="#A694E0" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M85 164 C77 157, 74 152, 79 149 C82 147, 84 150, 85 151 C86 150, 88 147, 91 149 C96 152, 93 157, 85 164 Z" fill="#FF7597"/>
      `;
    } else if (cfg.outfit === "denim_overalls") {
      outfitGradientDef = `
        <linearGradient id="${outfitGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#8CC6FF"/>
          <stop offset="100%" stop-color="#5A9EE6"/>
        </linearGradient>
      `;
      leftSleeveInner = `<ellipse cx="46" cy="146" rx="10" ry="12" fill="#FFF099" stroke="#E0B642" stroke-width="2.2"/>`;
      rightSleeveInner = `<ellipse cx="124" cy="146" rx="10" ry="12" fill="#FFF099" stroke="#E0B642" stroke-width="2.2"/>`;
      outfitSVG = `
        <path d="M54 134 C48 148, 48 170, 54 176 L116 176 C122 170, 122 148, 116 134 Z"
              fill="#FFF099" stroke="#E0B642" stroke-width="2.2"/>
        <path d="M52 148 L118 148 L121 198 L92 198 L92 180 L78 180 L78 198 L49 198 Z"
              fill="url(#${outfitGradId})" stroke="#4A8ED6" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="72" y="156" width="26" height="14" rx="5" fill="#B5DCFF" stroke="#4A8ED6" stroke-width="2"/>
        <circle cx="63" cy="152" r="3" fill="#FFE066"/>
        <circle cx="107" cy="152" r="3" fill="#FFE066"/>
      `;
    } else if (cfg.outfit === "star_pajamas") {
      outfitGradientDef = `
        <linearGradient id="${outfitGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFE0ED"/>
          <stop offset="100%" stop-color="#F7B8D1"/>
        </linearGradient>
      `;
      leftSleeveInner = `<ellipse cx="46" cy="147" rx="10.5" ry="13.5" fill="#FFD6E7" stroke="#E08FA9" stroke-width="2.2"/>`;
      rightSleeveInner = `<ellipse cx="124" cy="147" rx="10.5" ry="13.5" fill="#FFD6E7" stroke="#E08FA9" stroke-width="2.2"/>`;
      outfitSVG = `
        <path d="M52 166 L118 166 L121 198 L92 198 L92 180 L78 180 L78 198 L49 198 Z"
              fill="url(#${outfitGradId})" stroke="#E08FA9" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M54 134 C48 148, 48 170, 54 174 L116 174 C122 170, 122 148, 116 134 Z"
              fill="url(#${outfitGradId})" stroke="#E08FA9" stroke-width="2.4"/>
        <circle cx="70" cy="150" r="3.5" fill="#FFE066"/><circle cx="100" cy="150" r="3.5" fill="#FFE066"/>
        <circle cx="85" cy="162" r="3.5" fill="#FFFFFF"/><circle cx="66" cy="186" r="3.2" fill="#FFE066"/>
        <circle cx="104" cy="186" r="3.2" fill="#FFE066"/>
      `;
    } else {
      outfitGradientDef = `
        <linearGradient id="${outfitGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFC2D6"/>
          <stop offset="65%" stop-color="#FF94B4"/>
          <stop offset="100%" stop-color="#F2749A"/>
        </linearGradient>
      `;
      leftSleeveInner = `<circle cx="46" cy="144.5" r="11" fill="#FFB3CB" stroke="#E07A9B" stroke-width="2.2"/>`;
      rightSleeveInner = `<circle cx="124" cy="144.5" r="11" fill="#FFB3CB" stroke="#E07A9B" stroke-width="2.2"/>`;
      outfitSVG = `
        <path d="M56 134 C46 154, 42 182, 44 196 Q85 206 126 196 C128 182, 124 154, 114 134 Z"
              fill="url(#${outfitGradId})" stroke="#E07A9B" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M67 134 Q76 146 85 137 Q94 146 103 134 Z" fill="#FFFFFF" stroke="#E0C8D0" stroke-width="2" stroke-linejoin="round"/>
        <path d="M51 160 Q85 165 119 160" fill="none" stroke="#FFE082" stroke-width="6" stroke-linecap="round"/>
        <circle cx="85" cy="162" r="4.5" fill="#FFFDFB" stroke="#D9A634" stroke-width="2"/>
      `;
    }

    // 4. Twarz
    const browsSVG = `
      <path d="M51 75 Q60 70 69 74" fill="none" stroke="${hair.stroke}" stroke-width="3" stroke-linecap="round"/>
      <path d="M101 74 Q110 70 119 75" fill="none" stroke="${hair.stroke}" stroke-width="3" stroke-linecap="round"/>
    `;

    const acNoseSVG = `
      <path d="M81 97 Q85 95 89 97 L86 102 Q85 103.5 84 102 Z" fill="#F08A7E"/>
    `;

    let faceFeaturesSVG = "";
    if (isSleeping) {
      faceFeaturesSVG = `
        ${browsSVG}
        <path d="M52 90 Q61 97 70 90" fill="none" stroke="#5A4038" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M100 90 Q109 97 118 90" fill="none" stroke="#5A4038" stroke-width="3.2" stroke-linecap="round"/>
        ${acNoseSVG}
        <ellipse cx="85" cy="111" rx="4.5" ry="3.5" fill="#FF85A2"/>
      `;
    } else if (isEating) {
      faceFeaturesSVG = `
        ${browsSVG}
        <path d="M52 89 Q61 81 70 89" fill="none" stroke="#5A4038" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M100 89 Q109 81 118 89" fill="none" stroke="#5A4038" stroke-width="3.2" stroke-linecap="round"/>
        ${acNoseSVG}
        <ellipse cx="85" cy="111" rx="8.5" ry="7.5" fill="#FF6B8B" stroke="#D94A6E" stroke-width="2"/>
      `;
    } else if (cfg.expression === "wink") {
      faceFeaturesSVG = `
        ${browsSVG}
        <ellipse cx="61" cy="89" rx="8.5" ry="9.5" fill="#3D2C2E"/>
        <circle cx="61" cy="91" r="6" fill="${eyeTint}"/>
        <circle cx="61" cy="89" r="3.8" fill="${eyeDark}"/>
        <circle cx="58" cy="85" r="3.2" fill="#FFFFFF"/>
        <circle cx="64.5" cy="93" r="1.5" fill="#FFFFFF"/>
        <path d="M50 84 L54 87" stroke="#3D2C2E" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M100 89 Q109 81 118 89" fill="none" stroke="#3D2C2E" stroke-width="3.5" stroke-linecap="round"/>
        ${acNoseSVG}
        <path d="M77 109 Q81 113 85 109 Q89 113 93 109" fill="none" stroke="#5A4038" stroke-width="2.8" stroke-linecap="round"/>
      `;
    } else if (cfg.expression === "sparkle") {
      faceFeaturesSVG = `
        ${browsSVG}
        <ellipse cx="61" cy="89" rx="9" ry="10" fill="#3D2C2E"/>
        <circle cx="61" cy="91" r="6.5" fill="#10B981"/>
        <circle cx="61" cy="89" r="4" fill="#064E3B"/>
        <circle cx="58" cy="84.5" r="3.4" fill="#FFFFFF"/>
        <circle cx="65" cy="93" r="1.6" fill="#FFFFFF"/>

        <ellipse cx="109" cy="89" rx="9" ry="10" fill="#3D2C2E"/>
        <circle cx="109" cy="91" r="6.5" fill="#10B981"/>
        <circle cx="109" cy="89" r="4" fill="#064E3B"/>
        <circle cx="106" cy="84.5" r="3.4" fill="#FFFFFF"/>
        <circle cx="113" cy="93" r="1.6" fill="#FFFFFF"/>

        ${acNoseSVG}
        <path d="M76 108 Q85 120 94 108 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2" stroke-linejoin="round"/>
      `;
    } else {
      faceFeaturesSVG = `
        ${browsSVG}
        <ellipse cx="61" cy="89" rx="8.5" ry="9.5" fill="#3D2C2E"/>
        <circle cx="61" cy="91" r="6" fill="${eyeTint}"/>
        <circle cx="61" cy="89" r="3.8" fill="${eyeDark}"/>
        <circle cx="58" cy="85" r="3.2" fill="#FFFFFF"/>
        <circle cx="64.5" cy="93" r="1.5" fill="#FFFFFF"/>
        <path d="M50 84 L54 87" stroke="#3D2C2E" stroke-width="2.8" stroke-linecap="round"/>

        <ellipse cx="109" cy="89" rx="8.5" ry="9.5" fill="#3D2C2E"/>
        <circle cx="109" cy="91" r="6" fill="${eyeTint}"/>
        <circle cx="109" cy="89" r="3.8" fill="${eyeDark}"/>
        <circle cx="106" cy="85" r="3.2" fill="#FFFFFF"/>
        <circle cx="112.5" cy="93" r="1.5" fill="#FFFFFF"/>
        <path d="M120 84 L116 87" stroke="#3D2C2E" stroke-width="2.8" stroke-linecap="round"/>

        ${acNoseSVG}
        <path d="M77 109 Q81 113 85 109 Q89 113 93 109" fill="none" stroke="#5A4038" stroke-width="2.8" stroke-linecap="round"/>
      `;
    }

    // 5. Nakrycia głowy
    let hatSVG = "";
    if (cfg.hat === "headphones") {
      hatSVG = `
        <path d="M35 76 A50 48 0 0 1 135 76" fill="none" stroke="#FF85A2" stroke-width="8.5" stroke-linecap="round"/>
        <rect x="25" y="68" width="14" height="28" rx="7" fill="#9BF0D1" stroke="#4DB892" stroke-width="2.4"/>
        <rect x="131" y="68" width="14" height="28" rx="7" fill="#9BF0D1" stroke="#4DB892" stroke-width="2.4"/>
      `;
    } else if (cfg.hat === "tiara") {
      hatSVG = `
        <path d="M56 36 L59 13 L72 25 L85 9 L98 25 L111 13 L114 36 Z"
              fill="#FFE066" stroke="#D9A026" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="85" cy="27" r="3.8" fill="#FF7597"/>
      `;
    } else if (cfg.hat === "velvet_bow") {
      hatSVG = `
        <path d="M85 31 L59 16 L59 44 Q72 39 85 31 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M85 31 L111 16 L111 44 Q98 39 85 31 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="79" y="23" width="12" height="15" rx="5" fill="#FFE082" stroke="#D9A634" stroke-width="2"/>
      `;
    }

    // 6. Okulary
    let glassesSVG = "";
    if (cfg.glasses === "round_gold") {
      glassesSVG = `
        <circle cx="61" cy="89" r="15" fill="rgba(214, 240, 255, 0.35)" stroke="#E0A229" stroke-width="3.2"/>
        <circle cx="109" cy="89" r="15" fill="rgba(214, 240, 255, 0.35)" stroke="#E0A229" stroke-width="3.2"/>
        <line x1="76" y1="89" x2="94" y2="89" stroke="#E0A229" stroke-width="3.2"/>
      `;
    } else if (cfg.glasses === "heart_shades") {
      glassesSVG = `
        <path d="M61 101 C47 90, 43 79, 51 75 C57 73, 60 77, 61 80 C62 77, 65 73, 71 75 C79 79, 75 90, 61 101 Z"
              fill="rgba(255, 133, 162, 0.42)" stroke="#D94A6E" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M109 101 C95 90, 91 79, 99 75 C105 73, 108 77, 109 80 C110 77, 113 73, 119 75 C127 79, 123 90, 109 101 Z"
              fill="rgba(255, 133, 162, 0.42)" stroke="#D94A6E" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="75" y1="84" x2="95" y2="84" stroke="#D94A6E" stroke-width="2.8"/>
      `;
    }

    // 7. Artykulacja obu nóżek (stojące lub zwisające na krześle)
    const legsMarkup = isSitting
      ? `
        <!-- Ugięte nóżki w pozie siedzącej (osobne stawy do machania nóżkami na krześle!) -->
        <g transform="translate(63, 185)">
          <g class="char-limb char-leg-left">
            <g transform="translate(-63, -185)">
              <rect x="55" y="182" width="16" height="20" rx="8" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
              <g transform="translate(0, -16)">${leftShoeSVG}</g>
            </g>
          </g>
        </g>
        <g transform="translate(107, 185)">
          <g class="char-limb char-leg-right">
            <g transform="translate(-107, -185)">
              <rect x="99" y="182" width="16" height="20" rx="8" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
              <g transform="translate(0, -16)">${rightShoeSVG}</g>
            </g>
          </g>
        </g>
      `
      : `
        <!-- Stojące nóżki ze stawami biodrowymi (67.5, 186) oraz (102.5, 186) -->
        <g transform="translate(67.5, 186)">
          <g class="char-limb char-leg-left">
            <g transform="translate(-67.5, -186)">
              <rect x="61" y="178" width="13" height="32" rx="6.5" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
              ${leftShoeSVG}
            </g>
          </g>
        </g>
        <g transform="translate(102.5, 186)">
          <g class="char-limb char-leg-right">
            <g transform="translate(-102.5, -186)">
              <rect x="96" y="178" width="13" height="32" rx="6.5" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
              ${rightShoeSVG}
            </g>
          </g>
        </g>
      `;

    const rightArmBaseAngle = hasHeldItem ? -54 : -24;
    const shadowCy = isSitting ? 214 : 235;
    const shadowRx = isSitting ? 50 : 46;

    return `
      <svg viewBox="0 0 170 244" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="${skinGradId}" cx="45%" cy="38%" r="62%">
            <stop offset="0%" stop-color="${skin.light}"/>
            <stop offset="72%" stop-color="${skin.mid}"/>
            <stop offset="100%" stop-color="${skin.shade}"/>
          </radialGradient>
          <linearGradient id="${hairGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${hair.light}"/>
            <stop offset="55%" stop-color="${hair.mid}"/>
            <stop offset="100%" stop-color="${hair.shade}"/>
          </linearGradient>
          <linearGradient id="${hairBackGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${hair.mid}"/>
            <stop offset="100%" stop-color="${hair.shade}"/>
          </linearGradient>
          ${outfitGradientDef}
        </defs>

        <!-- Cień pozostający na podłodze podczas wyskoków -->
        <g transform="translate(85, ${shadowCy})">
          <g class="char-limb char-shadow">
            <ellipse cx="0" cy="0" rx="${shadowRx}" ry="8.5" fill="rgba(90, 64, 56, 0.16)"/>
          </g>
        </g>

        <!-- Główna kukiełka (czyste podskoki i kołysanie bez rozciągania sprite'a) -->
        <g transform="translate(85, 224)">
          <g class="char-limb char-puppet">
            <g transform="translate(-85, -224)">

              <!-- Tylne włosy zsynchronizowane ze stawem szyi (85, 124) -->
              <g transform="translate(85, 124)">
                <g class="char-limb char-back-hair">
                  <g transform="translate(-85, -124)">
                    ${backHairSVG}
                  </g>
                </g>
              </g>

              <!-- Niezależnie ruchome nóżki -->
              ${legsMarkup}

              <!-- Tułów / ubranko -->
              <g class="char-torso">
                ${outfitSVG}
              </g>

              <!-- Lewa rączka z rękawkiem i dłonią (staw barkowy: 46, 144) -->
              <g transform="translate(46, 144)">
                <g class="char-limb char-arm-left">
                  <g transform="translate(-46, -144)">
                    <g transform="rotate(24 46 144)">
                      <path d="M38.5 144 A7.5 7.5 0 0 1 53.5 144 L53.8 167 A8 8 0 0 1 38.2 167 C35 166, 35 160.5, 38.3 159.5 Z"
                            fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2" stroke-linejoin="round"/>
                      ${leftSleeveInner}
                    </g>
                  </g>
                </g>
              </g>

              <!-- Prawa rączka z rękawkiem i dłonią (staw barkowy: 124, 144) -->
              <g transform="translate(124, 144)">
                <g class="char-limb char-arm-right">
                  <g transform="translate(-124, -144)">
                    <g transform="rotate(${rightArmBaseAngle} 124 144)">
                      <path d="M116.5 144 A7.5 7.5 0 0 1 131.5 144 L131.7 159.5 C135 160.5, 135 166, 131.8 167 A8 8 0 0 1 116.2 167 Z"
                            fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2" stroke-linejoin="round"/>
                      ${rightSleeveInner}
                    </g>
                  </g>
                </g>
              </g>

              <!-- Szyja -->
              <rect x="77" y="118" width="16" height="20" rx="8" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
              <ellipse cx="85" cy="126" rx="14" ry="6" fill="rgba(90, 64, 56, 0.16)"/>

              <!-- Główka z uszami, grzywką, oczami i nakryciem głowy (staw szyi: 85, 124) -->
              <g transform="translate(85, 124)">
                <g class="char-limb char-head">
                  <g transform="translate(-85, -124)">
                    <circle cx="36" cy="91" r="8.5" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
                    <circle cx="134" cy="91" r="8.5" fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.2"/>
                    <circle cx="36" cy="94" r="2.3" fill="#FFE066"/>
                    <circle cx="134" cy="94" r="2.3" fill="#FFE066"/>
                    <path d="M40 72 C40 36, 130 36, 130 72 C133 88, 134 106, 118 117 C106 124, 96 126, 85 126 C74 126, 64 124, 52 117 C36 106, 37 88, 40 72 Z"
                          fill="url(#${skinGradId})" stroke="${skin.stroke}" stroke-width="2.5"/>
                    <path d="M40 77 C48 64, 60 66, 67 74 C76 62, 92 62, 102 75 C110 66, 122 65, 130 77 L128 62 L42 62 Z"
                          fill="rgba(90, 64, 56, 0.12)"/>
                    <path d="M36 78 C34 32, 136 32, 134 78 C127 61, 118 56, 110 71 C102 55, 89 53, 81 70 C73 53, 60 55, 53 71 C46 58, 40 63, 36 78 Z"
                          fill="url(#${hairGradId})" stroke="${hair.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
                    <path d="M56 47 Q85 40 114 47" fill="none" stroke="${hair.shine}" stroke-width="5" stroke-linecap="round" opacity="0.78"/>
                    <ellipse cx="49" cy="100" rx="8.5" ry="5" fill="${skin.cheek}" opacity="0.65"/>
                    <ellipse cx="121" cy="100" rx="8.5" ry="5" fill="${skin.cheek}" opacity="0.65"/>
                    ${faceFeaturesSVG}
                    ${glassesSVG}
                    ${hatSVG}
                  </g>
                </g>
              </g>

            </g>
          </g>
        </g>
      </svg>
    `;
  }

  // Szkieletowy generator puszystego Kotka (ruchomy ogonek, przednie i tylne łapki oraz główka)
  function renderCatSVG(state) {
    const isSleeping = state && state.isSleeping;
    const isHappy = state && state.isHappy;
    const catBodyG = nextUid("cat_b");
    const catHeadG = nextUid("cat_h");

    const eyesSVG = isSleeping
      ? `
        <path d="M38 56 Q45 62 52 56" fill="none" stroke="#5A4038" stroke-width="3" stroke-linecap="round"/>
        <path d="M66 56 Q73 62 80 56" fill="none" stroke="#5A4038" stroke-width="3" stroke-linecap="round"/>
      `
      : isHappy
      ? `
        <path d="M38 56 Q45 48 52 56" fill="none" stroke="#5A4038" stroke-width="3" stroke-linecap="round"/>
        <path d="M66 56 Q73 48 80 56" fill="none" stroke="#5A4038" stroke-width="3" stroke-linecap="round"/>
      `
      : `
        <ellipse cx="45" cy="55" rx="6.5" ry="7" fill="#3D2C2E"/>
        <circle cx="45" cy="56.5" r="4.2" fill="#38BDF8"/>
        <circle cx="42.5" cy="52" r="2.4" fill="#FFFFFF"/>

        <ellipse cx="73" cy="55" rx="6.5" ry="7" fill="#3D2C2E"/>
        <circle cx="73" cy="56.5" r="4.2" fill="#38BDF8"/>
        <circle cx="70.5" cy="52" r="2.4" fill="#FFFFFF"/>
      `;

    return `
      <svg viewBox="0 0 118 122" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="${catBodyG}" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFFDFB"/>
            <stop offset="100%" stop-color="#EDE2D8"/>
          </radialGradient>
          <radialGradient id="${catHeadG}" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFFDFB"/>
            <stop offset="75%" stop-color="#F7EFE8"/>
            <stop offset="100%" stop-color="#E6D7CA"/>
          </radialGradient>
        </defs>

        <!-- Cień kotka na podłodze -->
        <g transform="translate(59, 113)">
          <g class="cat-limb cat-shadow">
            <ellipse cx="0" cy="0" rx="31" ry="6.5" fill="rgba(90, 64, 56, 0.16)"/>
          </g>
        </g>

        <!-- Kukiełka kotka -->
        <g transform="translate(59, 108)">
          <g class="cat-limb cat-puppet">
            <g transform="translate(-59, -108)">

              <!-- Machający ogonek (staw u nasady: 78, 90) -->
              <g transform="translate(78, 90)">
                <g class="cat-limb cat-tail">
                  <g transform="translate(-78, -90)">
                    <path d="M78 90 Q108 77 102 54 Q98 42 89 49" fill="none" stroke="#FFE082" stroke-width="11" stroke-linecap="round"/>
                    <path d="M78 90 Q108 77 102 54 Q98 42 89 49" fill="none" stroke="#D9A634" stroke-width="2" stroke-linecap="round"/>
                  </g>
                </g>
              </g>

              <!-- Tułów z białym brzuszkiem -->
              <ellipse cx="59" cy="89" rx="26" ry="21" fill="url(#${catBodyG})" stroke="#D2BCAE" stroke-width="2.2"/>
              <path d="M45 77 Q59 89 73 77 Q67 96 59 98 Q51 96 45 77 Z" fill="#FFFFFF" opacity="0.85"/>

              <!-- Tylne/dolne łapki tupiące do rytmu -->
              <g transform="translate(46, 102)">
                <g class="cat-limb cat-leg-left">
                  <g transform="translate(-46, -102)">
                    <ellipse cx="46" cy="106" rx="9.5" ry="7" fill="url(#${catBodyG})" stroke="#D2BCAE" stroke-width="2.2"/>
                  </g>
                </g>
              </g>
              <g transform="translate(72, 102)">
                <g class="cat-limb cat-leg-right">
                  <g transform="translate(-72, -102)">
                    <ellipse cx="72" cy="106" rx="9.5" ry="7" fill="url(#${catBodyG})" stroke="#D2BCAE" stroke-width="2.2"/>
                  </g>
                </g>
              </g>

              <!-- Przednie łapki machające w tańcu! -->
              <g transform="translate(37, 81)">
                <g class="cat-limb cat-arm-left">
                  <g transform="translate(-37, -81)">
                    <ellipse cx="37" cy="88" rx="5.8" ry="10" transform="rotate(20 37 81)" fill="url(#${catBodyG})" stroke="#D2BCAE" stroke-width="2.1"/>
                  </g>
                </g>
              </g>
              <g transform="translate(81, 81)">
                <g class="cat-limb cat-arm-right">
                  <g transform="translate(-81, -81)">
                    <ellipse cx="81" cy="88" rx="5.8" ry="10" transform="rotate(-20 81 81)" fill="url(#${catBodyG})" stroke="#D2BCAE" stroke-width="2.1"/>
                  </g>
                </g>
              </g>

              <!-- Obroża z dzwoneczkiem -->
              <path d="M39 72 Q59 79 79 72" fill="none" stroke="#FF85A2" stroke-width="5.5" stroke-linecap="round"/>
              <circle cx="59" cy="77" r="5" fill="#FFE066" stroke="#D9A026" stroke-width="2"/>

              <!-- Główka kotka z uszkami i wąsikami (staw szyi: 59, 71) -->
              <g transform="translate(59, 71)">
                <g class="cat-limb cat-head">
                  <g transform="translate(-59, -71)">
                    <path d="M27 44 L24 15 L48 31 Z" fill="url(#${catHeadG})" stroke="#D2BCAE" stroke-width="2.2" stroke-linejoin="round"/>
                    <path d="M31 39 L29 22 L43 32 Z" fill="#FFC8DA"/>
                    <path d="M91 44 L94 15 L70 31 Z" fill="#FFE082" stroke="#D9A634" stroke-width="2.2" stroke-linejoin="round"/>
                    <path d="M87 39 L89 22 L75 32 Z" fill="#FFC8DA"/>
                    <path d="M26 52 C26 26, 92 26, 92 52 C94 68, 82 77, 59 77 C36 77, 24 68, 26 52 Z"
                          fill="url(#${catHeadG})" stroke="#D2BCAE" stroke-width="2.4"/>
                    <path d="M68 27 Q88 30 91 50 Q78 45 68 27 Z" fill="#FFE082"/>
                    ${eyesSVG}
                    <ellipse cx="36" cy="63" rx="5.5" ry="3.2" fill="#FFB3C6" opacity="0.75"/>
                    <ellipse cx="82" cy="63" rx="5.5" ry="3.2" fill="#FFB3C6" opacity="0.75"/>
                    <path d="M55.5 61 L62.5 61 L59 64.5 Z" fill="#FF85A2"/>
                    <path d="M53 66 Q59 70 59 65 Q59 70 65 66" fill="none" stroke="#6E4E47" stroke-width="2.2" stroke-linecap="round"/>
                    <g stroke="#B59E92" stroke-width="2" stroke-linecap="round">
                      <line x1="19" y1="57" x2="31" y2="59"/>
                      <line x1="19" y1="64" x2="31" y2="63"/>
                      <line x1="99" y1="57" x2="87" y2="59"/>
                      <line x1="99" y1="64" x2="87" y2="63"/>
                    </g>
                  </g>
                </g>
              </g>

            </g>
          </g>
        </g>
      </svg>
    `;
  }

  ns.Characters = {
    SKIN_TONES,
    HAIR_COLORS,
    HAIR_STYLES,
    EXPRESSIONS,
    WARDROBE_ITEMS,
    renderCharacterSVG,
    renderCatSVG
  };
})(window.TocaDomek);
