/* =========================================================
   js/assets.js — Diorama pokoju + Fabryka Wariantów 3D SVG
   Parametryczne szablony (kubki, plecaki, poduszki, babeczki)
   oraz interaktywne przedmioty (konewka + kwiatek, prezent).
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  let uidCounter = 1;
  function nextUid(prefix) {
    return `${prefix}_${uidCounter++}`;
  }

  const WALL_STYLES = [
    { id: "blush", label: "PUDROWY RÓŻ", top1: "#FFF0F5", top2: "#FAD7E4", wainscot: "#F5C6D7", stripe: "#E9B0C5", trim: "#FFFDFB", trimEdge: "#DFC3CE" },
    { id: "sage", label: "MIĘTOWA SZAŁWIA", top1: "#EFFAF3", top2: "#D8EFE1", wainscot: "#C4E3D0", stripe: "#AED4BD", trim: "#FFFDFB", trimEdge: "#BDD4C6" },
    { id: "sky", label: "CHMURKOWY BŁĘKIT", top1: "#EFF7FF", top2: "#D6EAFF", wainscot: "#C2DFFA", stripe: "#AACDF0", trim: "#FFFDFB", trimEdge: "#BDD2E6" },
    { id: "cream", label: "CIEPŁA WANILIA", top1: "#FFF9EE", top2: "#FBEBD1", wainscot: "#F3DCB8", stripe: "#E5C99E", trim: "#FFFFFF", trimEdge: "#DFCDAE" }
  ];

  const FLOOR_STYLES = [
    { id: "oak", label: "JASNY DĄB", base1: "#EBC59E", base2: "#DFAF80", plank: "#CE9A68" },
    { id: "honey", label: "MIODOWY", base1: "#F0CD89", base2: "#E3B868", plank: "#D1A14E" },
    { id: "walnut", label: "KARMELOWY", base1: "#D6A884", base2: "#C4916B", plank: "#B07C56" },
    { id: "birch", label: "BRZOZA", base1: "#F4E7D7", base2: "#E8D5BE", plank: "#D6BFA4" }
  ];

  // ---------------- PARAMETRYCZNA FABRYKA WARIANTÓW ----------------
  function renderPillowVariantSVG(lightColor, darkColor, strokeColor) {
    const pilG = nextUid("pil_3d");
    return `
      <svg viewBox="0 0 84 76" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="${pilG}" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="${lightColor}"/>
            <stop offset="100%" stop-color="${darkColor}"/>
          </radialGradient>
        </defs>
        <path d="M42 66 C16 48, 8 30, 20 18 C29 10, 38 16, 42 23 C46 16, 55 10, 64 18 C76 30, 68 48, 42 66 Z"
              fill="url(#${pilG})" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M42 57 C23 43, 17 30, 25 22 C31 17, 38 21, 42 27 C46 21, 53 17, 59 22 C67 30, 61 43, 42 57 Z"
              fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-dasharray="5 4"/>
      </svg>
    `;
  }

  function renderBackpackVariantSVG(lightColor, darkColor, strokeColor, pocketColor) {
    const bpG = nextUid("bp_3d");
    return `
      <svg viewBox="0 0 84 94" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${bpG}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${lightColor}"/>
            <stop offset="100%" stop-color="${darkColor}"/>
          </linearGradient>
        </defs>
        <ellipse cx="42" cy="87" rx="24" ry="5.5" fill="rgba(90, 64, 56, 0.16)"/>
        <!-- Uchwyt u góry -->
        <path d="M33 22 V14 A9 9 0 0 1 51 14 V22" fill="none" stroke="${strokeColor}" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Bryła plecaka -->
        <rect x="18" y="20" width="48" height="64" rx="20" fill="url(#${bpG})" stroke="${strokeColor}" stroke-width="2.4"/>
        <!-- Klapa górna -->
        <path d="M18 38 C18 22, 66 22, 66 38 Q42 46 18 38 Z" fill="#FFFFFF" opacity="0.5"/>
        <!-- Przednia kieszonka -->
        <rect x="25" y="50" width="34" height="24" rx="10" fill="${pocketColor}" stroke="${strokeColor}" stroke-width="2"/>
        <!-- Złote klamry -->
        <rect x="30" y="37" width="5" height="9" rx="2.5" fill="#FFE066" stroke="#D9A026" stroke-width="1.5"/>
        <rect x="49" y="37" width="5" height="9" rx="2.5" fill="#FFE066" stroke="#D9A026" stroke-width="1.5"/>
      </svg>
    `;
  }

  function renderCupcakeVariantSVG(frostingLight, frostingDark, frostingStroke, wrapperColor) {
    const frG = nextUid("cup_fr");
    return `
      <svg viewBox="0 0 68 74" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="${frG}" cx="38%" cy="30%" r="65%">
            <stop offset="0%" stop-color="${frostingLight}"/>
            <stop offset="100%" stop-color="${frostingDark}"/>
          </radialGradient>
        </defs>
        <ellipse cx="34" cy="67" rx="18" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
        <!-- Papilotka -->
        <path d="M18 42 L50 42 L45 64 Q34 67 23 64 Z" fill="${wrapperColor}" stroke="#C9A896" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="27" y1="43" x2="29" y2="64" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>
        <line x1="34" y1="43" x2="34" y2="65" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>
        <line x1="41" y1="43" x2="39" y2="64" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>
        <!-- Krem -->
        <path d="M14 42 C14 28, 54 28, 54 42 Q34 47 14 42 Z" fill="url(#${frG})" stroke="${frostingStroke}" stroke-width="2.2"/>
        <path d="M20 31 C20 20, 48 20, 48 31 Q34 35 20 31 Z" fill="url(#${frG})" stroke="${frostingStroke}" stroke-width="2.2"/>
        <!-- Wisienka -->
        <circle cx="34" cy="17" r="5.5" fill="#FF5C7C" stroke="#C72E4E" stroke-width="2"/>
        <circle cx="32.2" cy="15.2" r="1.8" fill="#FFFFFF"/>
      </svg>
    `;
  }

  function renderMugVariantSVG(lightColor, darkColor, strokeColor) {
    const mugG = nextUid("mug_3d");
    return `
      <svg viewBox="0 0 68 68" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${mugG}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${lightColor}"/>
            <stop offset="100%" stop-color="${darkColor}"/>
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="61" rx="18" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
        <!-- Uszko -->
        <path d="M47 28 C58 28, 58 48, 47 48" fill="none" stroke="${strokeColor}" stroke-width="5" stroke-linecap="round"/>
        <!-- Kubeczek -->
        <rect x="15" y="20" width="34" height="39" rx="10" fill="url(#${mugG})" stroke="${strokeColor}" stroke-width="2.2"/>
        <!-- Kakao / napój w środku -->
        <ellipse cx="32" cy="23" rx="14" ry="4.5" fill="#8C5338"/>
        <!-- Pianka marshmallow -->
        <circle cx="29" cy="23" r="3" fill="#FFFDFB"/>
        <circle cx="35" cy="23.5" r="2.6" fill="#FFFDFB"/>
      </svg>
    `;
  }

  // ---------------- KATALOG MEBLI, ZABAWEK I JEDZENIA ----------------
  const ITEM_CATALOG = [
    // MEBLE
    {
      type: "rug",
      category: "items",
      label: "DYWAN",
      width: 286,
      height: 114,
      isGround: true,
      unique: true,
      removable: false,
      renderSVG: function () {
        const g1 = nextUid("rug_g1");
        const g2 = nextUid("rug_g2");
        return `
          <svg viewBox="0 0 286 114" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${g1}" cx="50%" cy="42%" r="55%">
                <stop offset="0%" stop-color="#FFFDFB"/>
                <stop offset="100%" stop-color="#F5E6DC"/>
              </radialGradient>
              <radialGradient id="${g2}" cx="50%" cy="42%" r="55%">
                <stop offset="0%" stop-color="#FFE3EE"/>
                <stop offset="100%" stop-color="#F8BDD4"/>
              </radialGradient>
            </defs>
            <ellipse cx="143" cy="61" rx="132" ry="45" fill="rgba(90, 64, 56, 0.14)"/>
            <g stroke="#D9BFA9" stroke-width="3" stroke-linecap="round">
              <line x1="14" y1="42" x2="5" y2="39"/><line x1="12" y1="56" x2="3" y2="56"/><line x1="14" y1="70" x2="5" y2="73"/>
              <line x1="272" y1="42" x2="281" y2="39"/><line x1="274" y1="56" x2="283" y2="56"/><line x1="272" y1="70" x2="281" y2="73"/>
            </g>
            <ellipse cx="143" cy="56" rx="130" ry="44" fill="url(#${g1})" stroke="#DEC8B8" stroke-width="2.5"/>
            <ellipse cx="143" cy="56" rx="114" ry="37" fill="url(#${g2})" stroke="#ECA3BF" stroke-width="2"/>
            <ellipse cx="143" cy="56" rx="88" ry="26" fill="#FFF7FA" stroke="#F0B6CC" stroke-width="1.8" stroke-dasharray="6 5"/>
            <path d="M143 41 L159 56 L143 71 L127 56 Z" fill="#FFE08A" stroke="#E2AD3B" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="143" cy="56" r="4.5" fill="#FF85A2"/>
          </svg>
        `;
      }
    },
    {
      type: "bed",
      category: "items",
      label: "ŁÓŻKO",
      width: 290,
      height: 208,
      unique: true,
      removable: false,
      renderSVG: function () {
        const headG = nextUid("bed_head");
        const quiltG = nextUid("bed_quilt");
        const woodG = nextUid("bed_wood");
        return `
          <svg viewBox="0 0 290 208" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${headG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFD4E2"/>
                <stop offset="100%" stop-color="#F2A9C0"/>
              </linearGradient>
              <linearGradient id="${quiltG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#E7DFFF"/>
                <stop offset="65%" stop-color="#D1C2FA"/>
                <stop offset="100%" stop-color="#B9A4F0"/>
              </linearGradient>
              <linearGradient id="${woodG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#E8BE96"/>
                <stop offset="100%" stop-color="#C99668"/>
              </linearGradient>
            </defs>
            <ellipse cx="145" cy="195" rx="134" ry="11" fill="rgba(90, 64, 56, 0.18)"/>
            <rect x="16" y="18" width="258" height="118" rx="30" fill="url(#${headG})" stroke="#DC8CA6" stroke-width="2.5"/>
            <rect x="28" y="28" width="234" height="94" rx="22" fill="#FFE3EC" opacity="0.55"/>
            <g stroke="#E094AD" stroke-width="2.2" stroke-linecap="round">
              <line x1="75" y1="32" x2="75" y2="108"/>
              <line x1="122" y1="32" x2="122" y2="108"/>
              <line x1="168" y1="32" x2="168" y2="108"/>
              <line x1="215" y1="32" x2="215" y2="108"/>
            </g>
            <path d="M28 166 L48 166 L44 193 Q38 197 32 193 Z" fill="url(#${woodG})" stroke="#B07D50" stroke-width="2.2"/>
            <path d="M242 166 L262 166 L258 193 Q252 197 246 193 Z" fill="url(#${woodG})" stroke="#B07D50" stroke-width="2.2"/>
            <rect x="14" y="98" width="262" height="70" rx="22" fill="#FFFDFB" stroke="#E2D3C8" stroke-width="2.2"/>
            <rect x="14" y="150" width="262" height="18" rx="9" fill="url(#${woodG})" stroke="#B07D50" stroke-width="2.2"/>
            <rect x="34" y="74" width="100" height="44" rx="18" fill="#FFFFFF" stroke="#E2D3C8" stroke-width="2.2"/>
            <ellipse cx="84" cy="96" rx="34" ry="11" fill="#F6EFEA" opacity="0.7"/>
            <rect x="146" y="76" width="96" height="42" rx="18" fill="#E3F4FF" stroke="#B6D8F0" stroke-width="2.2"/>
            <ellipse cx="194" cy="97" rx="32" ry="10" fill="#CFE9FC" opacity="0.7"/>
            <path d="M14 114 Q145 103 276 114 L276 146 Q276 159 258 159 L32 159 Q14 159 14 146 Z"
                  fill="url(#${quiltG})" stroke="#A58EE0" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M14 114 Q145 103 276 114 L276 128 Q145 118 14 128 Z"
                  fill="#FFFFFF" stroke="#E2D3C8" stroke-width="2"/>
            <rect x="178" y="112" width="66" height="47" rx="10" fill="#FFE394" stroke="#E0B042" stroke-width="2.2"/>
            <g stroke="#F0BD4F" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round">
              <line x1="191" y1="116" x2="191" y2="155"/>
              <line x1="211" y1="116" x2="211" y2="155"/>
              <line x1="231" y1="116" x2="231" y2="155"/>
            </g>
          </svg>
        `;
      }
    },
    {
      type: "lamp",
      category: "items",
      label: "LAMPKA",
      width: 92,
      height: 132,
      unique: true,
      removable: false,
      interactiveTap: true,
      renderSVG: function (state) {
        const isOn = state && state.isOn;
        const capG = nextUid("lamp_cap");
        const stemG = nextUid("lamp_stem");
        const cap1 = isOn ? "#FFF6B3" : "#FFE0EC";
        const cap2 = isOn ? "#FFD859" : "#F5B2CA";
        const capStroke = isOn ? "#E0B338" : "#DB8FA9";
        const glowMarkup = isOn
          ? `<ellipse cx="46" cy="52" rx="45" ry="37" fill="#FFE66D" opacity="0.48"/>`
          : "";
        return `
          <svg viewBox="0 0 92 132" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${capG}" cx="38%" cy="30%" r="68%">
                <stop offset="0%" stop-color="${cap1}"/>
                <stop offset="100%" stop-color="${cap2}"/>
              </radialGradient>
              <linearGradient id="${stemG}" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FFFDFB"/>
                <stop offset="50%" stop-color="#F7ECE4"/>
                <stop offset="100%" stop-color="#E6D5C8"/>
              </linearGradient>
            </defs>
            ${glowMarkup}
            <ellipse cx="46" cy="122" rx="24" ry="7" fill="rgba(90, 64, 56, 0.16)"/>
            <path d="M32 120 L36 68 L56 68 L60 120 Q46 124 32 120 Z"
                  fill="url(#${stemG})" stroke="#D6C1B4" stroke-width="2.2" stroke-linejoin="round"/>
            <rect x="35" y="66" width="22" height="5" rx="2.5" fill="#FFE082" stroke="#D9A634" stroke-width="1.8"/>
            <path d="M14 66 C14 29, 78 29, 78 66 Q46 73 14 66 Z"
                  fill="url(#${capG})" stroke="${capStroke}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M25 46 Q34 36 47 36" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
          </svg>
        `;
      }
    },
    {
      type: "plant",
      category: "items",
      label: "KWIATEK",
      width: 86,
      height: 118,
      unique: false,
      removable: true,
      renderSVG: function (state) {
        const potG = nextUid("pot_3d");
        const isBlooming = state && state.isBlooming;
        const flowersMarkup = isBlooming
          ? `
            <!-- Rozkwitłe kolorowe kwiaty po podlaniu konewką! -->
            <g>
              <circle cx="24" cy="34" r="9" fill="#FF85A2" stroke="#D94A6E" stroke-width="1.8"/>
              <circle cx="24" cy="34" r="3.5" fill="#FFE066"/>
              <circle cx="62" cy="34" r="9" fill="#C4B5FD" stroke="#8B72E0" stroke-width="1.8"/>
              <circle cx="62" cy="34" r="3.5" fill="#FFE066"/>
              <circle cx="43" cy="18" r="10" fill="#FFE066" stroke="#D9A026" stroke-width="1.8"/>
              <circle cx="43" cy="18" r="4" fill="#FF7597"/>
            </g>
          `
          : "";
        return `
          <svg viewBox="0 0 86 118" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${potG}" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FFFDFB"/>
                <stop offset="60%" stop-color="#F5EBE2"/>
                <stop offset="100%" stop-color="#E3D2C4"/>
              </linearGradient>
            </defs>
            <ellipse cx="43" cy="110" rx="22" ry="5.5" fill="rgba(90, 64, 56, 0.16)"/>
            <path d="M43 68 C23 62, 15 44, 26 36 C36 30, 42 48, 43 68 Z" fill="#4ADE80" stroke="#22A858" stroke-width="2.2"/>
            <path d="M43 68 C63 62, 71 44, 60 36 C50 30, 44 48, 43 68 Z" fill="#86EFAC" stroke="#22A858" stroke-width="2.2"/>
            <path d="M43 64 C34 40, 36 20, 43 20 C50 20, 52 40, 43 64 Z" fill="#22C55E" stroke="#168A44" stroke-width="2.2"/>
            ${flowersMarkup}
            <path d="M23 68 L63 68 L58 105 Q43 109 28 105 Z" fill="url(#${potG})" stroke="#D2BCAE" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M25 80 L61 80 L60 90 L26 90 Z" fill="#FFE082"/>
            <rect x="20" y="62" width="46" height="10" rx="5" fill="#FFD1E1" stroke="#DF98B1" stroke-width="2.2"/>
          </svg>
        `;
      }
    },
    {
      type: "pillow_pink",
      category: "items",
      label: "PODUSZKA",
      width: 78,
      height: 72,
      unique: false,
      removable: true,
      renderSVG: () => renderPillowVariantSVG("#FFE6F0", "#F7B2CD", "#DC8CA6")
    },
    {
      type: "pillow_mint",
      category: "items",
      label: "PODUSZKA 2",
      width: 78,
      height: 72,
      unique: false,
      removable: true,
      renderSVG: () => renderPillowVariantSVG("#DFFCF0", "#9BE8C8", "#5BB893")
    },
    {
      type: "pillow_gold",
      category: "items",
      label: "PODUSZKA 3",
      width: 78,
      height: 72,
      unique: false,
      removable: true,
      renderSVG: () => renderPillowVariantSVG("#FFF6CC", "#FFE07D", "#D9A634")
    },

    // ZABAWKI I MAGIA
    {
      type: "gift",
      category: "toys",
      label: "PREZENT",
      width: 82,
      height: 86,
      unique: false,
      removable: true,
      interactiveTap: true,
      renderSVG: function () {
        const boxG = nextUid("gift_3d");
        return `
          <svg viewBox="0 0 82 86" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${boxG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFE699"/>
                <stop offset="100%" stop-color="#FFC847"/>
              </linearGradient>
            </defs>
            <ellipse cx="41" cy="80" rx="26" ry="5.5" fill="rgba(90, 64, 56, 0.16)"/>
            <!-- Pudełko -->
            <rect x="15" y="34" width="52" height="44" rx="11" fill="url(#${boxG})" stroke="#D99F2B" stroke-width="2.4"/>
            <rect x="36" y="34" width="10" height="44" fill="#FF7597"/>
            <!-- Wieczko -->
            <rect x="11" y="24" width="60" height="14" rx="7" fill="#FFF0B3" stroke="#D99F2B" stroke-width="2.4"/>
            <rect x="36" y="24" width="10" height="14" fill="#FF7597"/>
            <!-- Kokarda -->
            <path d="M41 24 C28 10, 18 16, 26 24 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2"/>
            <path d="M41 24 C54 10, 64 16, 56 24 Z" fill="#FF7597" stroke="#D94A6E" stroke-width="2"/>
            <circle cx="41" cy="23" r="4" fill="#FFE082" stroke="#D94A6E" stroke-width="1.8"/>
          </svg>
        `;
      }
    },
    {
      type: "watering_can",
      category: "toys",
      label: "KONEWKA",
      width: 94,
      height: 76,
      unique: false,
      removable: true,
      renderSVG: function () {
        const canG = nextUid("can_3d");
        return `
          <svg viewBox="0 0 94 76" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${canG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#B8F5DF"/>
                <stop offset="100%" stop-color="#6BD4B1"/>
              </linearGradient>
            </defs>
            <ellipse cx="46" cy="70" rx="24" ry="5" fill="rgba(90, 64, 56, 0.16)"/>
            <!-- Rączka -->
            <path d="M32 32 C12 24, 10 56, 30 56" fill="none" stroke="#4DB892" stroke-width="5.5" stroke-linecap="round"/>
            <!-- Dzióbek -->
            <path d="M60 48 L80 28 L85 33 L64 56 Z" fill="url(#${canG})" stroke="#4DB892" stroke-width="2.2" stroke-linejoin="round"/>
            <ellipse cx="83" cy="30" rx="4" ry="7" transform="rotate(-45 83 30)" fill="#FFE082" stroke="#D9A026" stroke-width="2"/>
            <!-- Zbiornik konewki -->
            <rect x="26" y="28" width="38" height="40" rx="14" fill="url(#${canG})" stroke="#4DB892" stroke-width="2.4"/>
            <ellipse cx="45" cy="28" rx="14" ry="4" fill="#47A885"/>
          </svg>
        `;
      }
    },
    {
      type: "bear",
      category: "toys",
      label: "KRÓLICZEK",
      width: 90,
      height: 120,
      unique: false,
      removable: true,
      renderSVG: function () {
        const furG = nextUid("bunny_fur");
        return `
          <svg viewBox="0 0 90 120" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${furG}" cx="42%" cy="34%" r="65%">
                <stop offset="0%" stop-color="#FFFDFB"/>
                <stop offset="70%" stop-color="#F6ECE2"/>
                <stop offset="100%" stop-color="#E5D4C5"/>
              </radialGradient>
            </defs>
            <ellipse cx="45" cy="112" rx="25" ry="6.5" fill="rgba(90, 64, 56, 0.16)"/>
            <ellipse cx="31" cy="24" rx="8.5" ry="21" transform="rotate(-10 31 24)" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <ellipse cx="31" cy="25" rx="4.2" ry="13" transform="rotate(-10 31 25)" fill="#FFC8DA"/>
            <ellipse cx="59" cy="24" rx="8.5" ry="21" transform="rotate(10 59 24)" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <ellipse cx="59" cy="25" rx="4.2" ry="13" transform="rotate(10 59 25)" fill="#FFC8DA"/>
            <ellipse cx="45" cy="86" rx="23" ry="22" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <ellipse cx="45" cy="88" rx="13" ry="13" fill="#FFFFFF" opacity="0.85"/>
            <ellipse cx="22" cy="82" rx="7.5" ry="12" transform="rotate(18 22 82)" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <ellipse cx="68" cy="82" rx="7.5" ry="12" transform="rotate(-18 68 82)" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <ellipse cx="32" cy="105" rx="9" ry="7" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <ellipse cx="58" cy="105" rx="9" ry="7" fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <path d="M21 53 C21 34, 69 34, 69 53 C69 68, 59 74, 45 74 C31 74, 21 68, 21 53 Z"
                  fill="url(#${furG})" stroke="#D2BCAE" stroke-width="2.2"/>
            <circle cx="34" cy="52" r="3.2" fill="#4A3531"/>
            <circle cx="33" cy="50.8" r="1.1" fill="#FFFFFF"/>
            <circle cx="56" cy="52" r="3.2" fill="#4A3531"/>
            <circle cx="55" cy="50.8" r="1.1" fill="#FFFFFF"/>
            <path d="M42.5 56 L47.5 56 L45 59 Z" fill="#FF85A2"/>
            <path d="M40 61 Q45 64 45 60 Q45 64 50 61" fill="none" stroke="#6E4E47" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="28" cy="58" rx="4.5" ry="2.6" fill="#FFB3C6" opacity="0.75"/>
            <ellipse cx="62" cy="58" rx="4.5" ry="2.6" fill="#FFB3C6" opacity="0.75"/>
            <path d="M45 72 L35 67 L35 77 Z M45 72 L55 67 L55 77 Z" fill="#C4B5FD" stroke="#9B87E8" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="45" cy="72" r="3.5" fill="#FFE082" stroke="#D9A634" stroke-width="1.6"/>
          </svg>
        `;
      }
    },
    {
      type: "backpack_lavender",
      category: "toys",
      label: "PLECAK",
      width: 76,
      height: 86,
      unique: false,
      removable: true,
      renderSVG: () => renderBackpackVariantSVG("#E5DCFF", "#C4B5FD", "#8F7AE0", "#FFD6E7")
    },
    {
      type: "backpack_pink",
      category: "toys",
      label: "PLECAK 2",
      width: 76,
      height: 86,
      unique: false,
      removable: true,
      renderSVG: () => renderBackpackVariantSVG("#FFD6E5", "#FF9EB8", "#D96A8A", "#FFF3B0")
    },
    {
      type: "ball",
      category: "toys",
      label: "PIŁKA",
      width: 64,
      height: 64,
      unique: false,
      removable: true,
      renderSVG: function () {
        const bG = nextUid("ball_3d");
        return `
          <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${bG}" cx="35%" cy="30%" r="68%">
                <stop offset="0%" stop-color="#FFF9D6"/>
                <stop offset="60%" stop-color="#FFD166"/>
                <stop offset="100%" stop-color="#F0A830"/>
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="59" rx="18" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
            <circle cx="32" cy="31" r="24" fill="url(#${bG})" stroke="#D99426" stroke-width="2.2"/>
            <path d="M12 22 Q32 34 52 22" fill="none" stroke="#FF7597" stroke-width="5" stroke-linecap="round"/>
            <path d="M12 40 Q32 28 52 40" fill="none" stroke="#6BD4B1" stroke-width="5" stroke-linecap="round"/>
            <ellipse cx="23" cy="19" rx="5" ry="2.5" transform="rotate(-25 23 19)" fill="#FFFFFF" opacity="0.75"/>
          </svg>
        `;
      }
    },
    {
      type: "camera_toy",
      category: "toys",
      label: "APARAT",
      width: 72,
      height: 62,
      unique: false,
      removable: true,
      renderSVG: function () {
        return `
          <svg viewBox="0 0 72 62" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="36" cy="57" rx="22" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
            <rect x="16" y="10" width="14" height="8" rx="4" fill="#FFE082" stroke="#D9A026" stroke-width="2"/>
            <rect x="10" y="16" width="52" height="38" rx="13" fill="#FFD1E1" stroke="#DF84A4" stroke-width="2.4"/>
            <circle cx="36" cy="35" r="13" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="2.2"/>
            <circle cx="36" cy="35" r="8" fill="#74B9FF" stroke="#4A8ED6" stroke-width="2"/>
            <circle cx="33.5" cy="32.5" r="2.5" fill="#FFFFFF"/>
            <circle cx="52" cy="24" r="3" fill="#FFE066"/>
          </svg>
        `;
      }
    },

    // JEDZENIE I PICIE
    {
      type: "apple",
      category: "food",
      label: "JABŁKO",
      width: 60,
      height: 66,
      unique: false,
      removable: true,
      isFood: true,
      renderSVG: function () {
        const appleG = nextUid("apple_3d");
        return `
          <svg viewBox="0 0 64 70" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${appleG}" cx="35%" cy="30%" r="68%">
                <stop offset="0%" stop-color="#FF9EB0"/>
                <stop offset="45%" stop-color="#FF5C7C"/>
                <stop offset="100%" stop-color="#D9385A"/>
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="63" rx="16" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
            <path d="M32 18 Q33 9 39 6" fill="none" stroke="#7A5238" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M33 15 Q46 7 51 16 Q42 21 33 15 Z" fill="#6EE7B7" stroke="#3EB589" stroke-width="2" stroke-linejoin="round"/>
            <path d="M32 20 C19 15, 10 24, 12 39 C14 54, 24 61, 32 58 C40 61, 50 54, 52 39 C54 24, 45 15, 32 20 Z"
                  fill="url(#${appleG})" stroke="#C72E4E" stroke-width="2.2" stroke-linejoin="round"/>
            <ellipse cx="21" cy="31" rx="3.2" ry="6" transform="rotate(-18 21 31)" fill="#FFFFFF" opacity="0.72"/>
          </svg>
        `;
      }
    },
    {
      type: "cupcake_pink",
      category: "food",
      label: "BABECZKA",
      width: 64,
      height: 70,
      unique: false,
      removable: true,
      isFood: true,
      renderSVG: () => renderCupcakeVariantSVG("#FFD6E7", "#FF85A2", "#D95D7C", "#FFE699")
    },
    {
      type: "cupcake_berry",
      category: "food",
      label: "BABECZKA 2",
      width: 64,
      height: 70,
      unique: false,
      removable: true,
      isFood: true,
      renderSVG: () => renderCupcakeVariantSVG("#EBE3FF", "#B59DF5", "#8368D6", "#FFD1E1")
    },
    {
      type: "mug_pink",
      category: "food",
      label: "KAKAO",
      width: 64,
      height: 64,
      unique: false,
      removable: true,
      isFood: true,
      renderSVG: () => renderMugVariantSVG("#FFD6E5", "#FF9EB8", "#D96A8A")
    },
    {
      type: "mug_mint",
      category: "food",
      label: "KUBEK",
      width: 64,
      height: 64,
      unique: false,
      removable: true,
      isFood: true,
      renderSVG: () => renderMugVariantSVG("#CCF7E6", "#7CE0BE", "#48B591")
    }
  ];

  function renderRoomBackdrop(wallId, floorId, isDim) {
    const wall = WALL_STYLES.find((w) => w.id === wallId) || WALL_STYLES[0];
    const floor = FLOOR_STYLES.find((f) => f.id === floorId) || FLOOR_STYLES[0];

    const skyFill = isDim ? "#2D2854" : "#CBEBFF";
    const celestialBody = isDim
      ? `
        <circle cx="235" cy="112" r="22" fill="#FEF08A"/>
        <circle cx="245" cy="105" r="18" fill="${skyFill}"/>
        <circle cx="176" cy="96" r="3" fill="#FEF9C3"/>
        <circle cx="272" cy="145" r="2.5" fill="#FEF9C3"/>
        <circle cx="188" cy="156" r="2" fill="#FEF9C3"/>
      `
      : `
        <circle cx="255" cy="104" r="20" fill="#FFE066" opacity="0.92"/>
        <ellipse cx="186" cy="126" rx="26" ry="12" fill="#FFFFFF" opacity="0.94"/>
        <ellipse cx="204" cy="122" rx="18" ry="10" fill="#FFFFFF" opacity="0.94"/>
      `;

    const sunbeamMarkup = isDim
      ? ""
      : `<polygon points="135,438 315,438 410,650 65,650" fill="#FFFDF5" opacity="0.24"/>`;

    return `
      <svg viewBox="0 0 1200 650" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="wallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${wall.top1}"/>
            <stop offset="100%" stop-color="${wall.top2}"/>
          </linearGradient>
          <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${floor.base1}"/>
            <stop offset="100%" stop-color="${floor.base2}"/>
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="1200" height="285" fill="url(#wallGrad)"/>
        <rect x="0" y="285" width="1200" height="145" fill="${wall.wainscot}"/>
        <g stroke="${wall.stripe}" stroke-width="2.5" opacity="0.7">
          <line x1="80" y1="285" x2="80" y2="430"/><line x1="160" y1="285" x2="160" y2="430"/>
          <line x1="360" y1="285" x2="360" y2="430"/><line x1="440" y1="285" x2="440" y2="430"/>
          <line x1="520" y1="285" x2="520" y2="430"/><line x1="600" y1="285" x2="600" y2="430"/>
          <line x1="680" y1="285" x2="680" y2="430"/><line x1="760" y1="285" x2="760" y2="430"/>
          <line x1="840" y1="285" x2="840" y2="430"/><line x1="920" y1="285" x2="920" y2="430"/>
          <line x1="1000" y1="285" x2="1000" y2="430"/><line x1="1080" y1="285" x2="1080" y2="430"/>
        </g>
        <rect x="0" y="278" width="1200" height="11" fill="${wall.trim}" stroke="${wall.trimEdge}" stroke-width="2"/>

        <path d="M410 24 Q600 84 790 24" fill="none" stroke="#9C7E74" stroke-width="2.5"/>
        <circle cx="455" cy="40" r="7" fill="#FFF099" stroke="#E0B642" stroke-width="2"/>
        <circle cx="515" cy="52" r="7" fill="#FFD1E1" stroke="#DF94AF" stroke-width="2"/>
        <circle cx="580" cy="57" r="7" fill="#B8F5DF" stroke="#6AC7A6" stroke-width="2"/>
        <circle cx="645" cy="55" r="7" fill="#E3D9FF" stroke="#A694E0" stroke-width="2"/>
        <circle cx="710" cy="46" r="7" fill="#FFF099" stroke="#E0B642" stroke-width="2"/>
        <circle cx="760" cy="34" r="7" fill="#FFD1E1" stroke="#DF94AF" stroke-width="2"/>

        <g>
          <path d="M140 242 L140 120 A85 72 0 0 1 310 120 L310 242 Z"
                fill="${skyFill}" stroke="#D8C2B4" stroke-width="4"/>
          ${celestialBody}
          <line x1="225" y1="48" x2="225" y2="242" stroke="#FFFDFB" stroke-width="5"/>
          <line x1="140" y1="154" x2="310" y2="154" stroke="#FFFDFB" stroke-width="5"/>
          <path d="M132 52 L175 52 Q162 150 176 242 L128 242 Q142 150 132 52 Z"
                fill="#FFD1E0" stroke="#E09BB2" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M318 52 L275 52 Q288 150 274 242 L322 242 Q308 150 318 52 Z"
                fill="#FFD1E0" stroke="#E09BB2" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="122" y="238" width="206" height="14" rx="7" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="2.5"/>
        </g>

        <g>
          <rect x="885" y="76" width="96" height="118" rx="14" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="3"/>
          <rect x="896" y="87" width="74" height="96" rx="8" fill="#FFF0F5"/>
          <path d="M908 156 A25 25 0 0 1 958 156" fill="none" stroke="#FF85A2" stroke-width="7" stroke-linecap="round"/>
          <path d="M916 156 A17 17 0 0 1 950 156" fill="none" stroke="#FFD166" stroke-width="6" stroke-linecap="round"/>
          <path d="M924 156 A9 9 0 0 1 942 156" fill="none" stroke="#6BD4B1" stroke-width="5" stroke-linecap="round"/>

          <rect x="1002" y="96" width="84" height="98" rx="14" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="3"/>
          <rect x="1012" y="106" width="64" height="78" rx="8" fill="#EEF4FF"/>
          <circle cx="1044" cy="142" r="16" fill="#FFE066"/>
          <circle cx="1051" cy="136" r="13" fill="#EEF4FF"/>
        </g>

        <rect x="0" y="420" width="1200" height="18" fill="${wall.trim}" stroke="${wall.trimEdge}" stroke-width="2.5"/>

        <rect x="0" y="438" width="1200" height="212" fill="url(#floorGrad)"/>
        <line x1="0" y1="438" x2="1200" y2="438" stroke="#C49A76" stroke-width="2.5"/>
        <g stroke="${floor.plank}" stroke-width="2.5" opacity="0.65">
          <line x1="0" y1="490" x2="1200" y2="490"/>
          <line x1="0" y1="544" x2="1200" y2="544"/>
          <line x1="0" y1="598" x2="1200" y2="598"/>
          <line x1="250" y1="438" x2="230" y2="490"/>
          <line x1="680" y1="438" x2="670" y2="490"/>
          <line x1="1030" y1="438" x2="1045" y2="490"/>
          <line x1="420" y1="490" x2="405" y2="544"/>
          <line x1="860" y1="490" x2="875" y2="544"/>
          <line x1="190" y1="544" x2="170" y2="598"/>
          <line x1="610" y1="544" x2="615" y2="598"/>
          <line x1="980" y1="544" x2="995" y2="598"/>
        </g>

        ${sunbeamMarkup}
      </svg>
    `;
  }

  const UI_ICONS = {
    bedroom: `<svg viewBox="0 0 32 32"><rect x="4" y="13" width="24" height="12" rx="5" fill="#FF85A2" stroke="#D95D7C" stroke-width="2"/><rect x="7" y="8" width="18" height="8" rx="4" fill="#FFF" stroke="#D8C2B4" stroke-width="2"/></svg>`,
    reset: `<svg viewBox="0 0 32 32"><path d="M24 14 A8 8 0 1 0 22 22" fill="none" stroke="#6E3546" stroke-width="2.6" stroke-linecap="round"/><polyline points="20 9 25 14 19 16" fill="none" stroke="#6E3546" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    soundOn: `<svg viewBox="0 0 32 32"><polygon points="6,12 12,12 19,6 19,26 12,20 6,20" fill="#2B7A5E" stroke="#1F5442" stroke-width="2" stroke-linejoin="round"/><path d="M23 11 Q27 16 23 21" fill="none" stroke="#1F5442" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 32 32"><polygon points="6,12 12,12 19,6 19,26 12,20 6,20" fill="#9E8A7E" stroke="#78625A" stroke-width="2" stroke-linejoin="round"/><line x1="22" y1="12" x2="28" y2="20" stroke="#78625A" stroke-width="2.4" stroke-linecap="round"/><line x1="28" y1="12" x2="22" y2="20" stroke="#78625A" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    wardrobe: `<svg viewBox="0 0 32 32"><path d="M10 7 L16 10 L22 7 L26 13 L22 16 L20 13 L20 26 L12 26 L12 13 L10 16 L6 13 Z" fill="#FF85A2" stroke="#D95D7C" stroke-width="2" stroke-linejoin="round"/></svg>`,
    look: `<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="9" fill="#FFE6D5" stroke="#D9A88F" stroke-width="2"/><path d="M7 15 Q16 5 25 15" fill="#C98850" stroke="#9E6230" stroke-width="2"/><circle cx="13" cy="17" r="1.5" fill="#5A4038"/><circle cx="19" cy="17" r="1.5" fill="#5A4038"/></svg>`,
    items: `<svg viewBox="0 0 32 32"><rect x="6" y="12" width="20" height="12" rx="4" fill="#FFD166" stroke="#D99F2B" stroke-width="2"/><rect x="8" y="8" width="16" height="6" rx="3" fill="#FFF" stroke="#D8C2B4" stroke-width="2"/></svg>`,
    toys: `<svg viewBox="0 0 32 32"><rect x="7" y="12" width="18" height="14" rx="4" fill="#C4B5FD" stroke="#8F7AE0" stroke-width="2"/><rect x="5" y="8" width="22" height="5" rx="2.5" fill="#FFE066" stroke="#D9A026" stroke-width="2"/><line x1="16" y1="8" x2="16" y2="26" stroke="#FF7597" stroke-width="3"/></svg>`,
    food: `<svg viewBox="0 0 32 32"><circle cx="16" cy="18" r="9" fill="#FF6B8B" stroke="#C72E4E" stroke-width="2"/><path d="M16 9 Q21 5 23 9 Q19 11 16 9 Z" fill="#6EE7B7" stroke="#3EB589" stroke-width="1.6"/></svg>`,
    walls: `<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="6" fill="#FAD7E4" stroke="#DF9FB8" stroke-width="2"/><line x1="5" y1="17" x2="27" y2="17" stroke="#DF9FB8" stroke-width="2"/></svg>`,
    floors: `<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="6" fill="#EBC59E" stroke="#C99A6E" stroke-width="2"/><line x1="5" y1="16" x2="27" y2="16" stroke="#C99A6E" stroke-width="2"/></svg>`,
    trash: `<svg viewBox="0 0 32 32"><rect x="8" y="10" width="16" height="17" rx="4" fill="#FF7597" stroke="#D94A6E" stroke-width="2"/><rect x="6" y="6" width="20" height="4" rx="2" fill="#FFE082" stroke="#D9A634" stroke-width="2"/><line x1="13" y1="14" x2="13" y2="23" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/><line x1="19" y1="14" x2="19" y2="23" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/></svg>`
  };

  function renderSwatchSVG(colorMain, colorSecondary) {
    const id = nextUid("sw");
    return `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${id}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${colorMain}"/>
            <stop offset="100%" stop-color="${colorSecondary}"/>
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="48" height="48" rx="16" fill="url(#${id})" stroke="rgba(90,64,56,0.22)" stroke-width="2"/>
        <ellipse cx="24" cy="20" rx="10" ry="4" transform="rotate(-25 24 20)" fill="#FFFFFF" opacity="0.55"/>
      </svg>
    `;
  }

  ns.Assets = {
    WALL_STYLES,
    FLOOR_STYLES,
    ITEM_CATALOG,
    UI_ICONS,
    renderRoomBackdrop,
    renderSwatchSVG
  };
})(window.TocaDomek);
