/* =========================================================
   js/assets-living.js — Wyposażenie i atrakcje SALONU (Etap 5.4 — v0.5.4)
   Osobny moduł rozszerzający Assets.ITEM_CATALOG oraz domyślny
   układ salonu w Rooms bez modyfikowania bazowych plików.
   Dodaje: KANAPA (2-osobowa dla Zosi i Mai), STOLIK kawowy,
   TELEWIZOR (4 animowane kanały) oraz POPCORN kinowy.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const { Assets, Rooms } = ns;
  if (!Assets || !Array.isArray(Assets.ITEM_CATALOG)) return;

  let lUidCounter = 1;
  function nextLivingUid(prefix) {
    return `${prefix}_${lUidCounter++}`;
  }

  const TV_CHANNELS = [
    {
      id: 0,
      name: "TV wyłączony",
      bubble: "TV wyłączony",
      speech: "Telewizor został wyłączony.",
      particle: null,
      particleClass: ""
    },
    {
      id: 1,
      name: "Bajka o Kotku",
      bubble: "Bajka o Kotku!",
      speech: "W telewizorze leci: Bajka o Kotku!",
      particle: "♥",
      particleClass: "note-pink",
      charReaction: "Uwielbiam tę bajkę!",
      catReaction: "Miau! To o mnie!"
    },
    {
      id: 2,
      name: "Kosmiczna Rakieta",
      bubble: "Kosmiczna Rakieta!",
      speech: "W telewizorze leci: Kosmiczna Rakieta!",
      particle: "✦",
      particleClass: "note-space",
      charReaction: "Lecimy w kosmos!",
      catReaction: "Miau! Gwiazdki!"
    },
    {
      id: 3,
      name: "Koncert Gwiazd",
      bubble: "Koncert Gwiazd!",
      speech: "W telewizorze leci: Koncert Gwiazd!",
      particle: "♫",
      particleClass: "note-disco",
      charReaction: "Ale super koncert!",
      catReaction: "Mrrr, muzyczka!"
    }
  ];

  const LIVING_ITEMS = [
    // ---------------- MEBLE I SPRZĘTY SALONOWE ----------------
    {
      type: "sofa",
      category: "items",
      roomHint: "living",
      label: "KANAPA",
      width: 262,
      height: 142,
      isFurniture: true,
      isSeat: true,
      seatCapacity: 2,
      seatAnchorY: 0.68,
      seatSlotsX: [0.32, 0.68],
      unique: true,
      removable: false,
      renderSVG: function () {
        const backG = nextLivingUid("sf_back");
        const seatG = nextLivingUid("sf_seat");
        const armG = nextLivingUid("sf_arm");
        const pil1G = nextLivingUid("sf_p1");
        const pil2G = nextLivingUid("sf_p2");

        return `
          <svg viewBox="0 0 272 148" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${backG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#EFE9FF"/>
                <stop offset="60%" stop-color="#CDBEFF"/>
                <stop offset="100%" stop-color="#A892F0"/>
              </linearGradient>
              <linearGradient id="${seatG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#F6F2FF"/>
                <stop offset="100%" stop-color="#C4B2FA"/>
              </linearGradient>
              <linearGradient id="${armG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#E7DFFF"/>
                <stop offset="100%" stop-color="#B19DF2"/>
              </linearGradient>
              <radialGradient id="${pil1G}" cx="38%" cy="35%" r="65%">
                <stop offset="0%" stop-color="#FFE6F0"/>
                <stop offset="100%" stop-color="#FF9EB8"/>
              </radialGradient>
              <radialGradient id="${pil2G}" cx="38%" cy="35%" r="65%">
                <stop offset="0%" stop-color="#FFF7CC"/>
                <stop offset="100%" stop-color="#FFD86B"/>
              </radialGradient>
            </defs>

            <!-- Cień pod kanapą -->
            <ellipse cx="136" cy="139" rx="122" ry="8.5" fill="rgba(90, 64, 56, 0.17)"/>

            <!-- Drewniane toczone nóżki -->
            <path d="M32 118 L46 118 L42 138 Q36 141 30 138 Z" fill="#CFA074" stroke="#A67446" stroke-width="2.2"/>
            <path d="M226 118 L240 118 L242 138 Q236 141 230 138 Z" fill="#CFA074" stroke="#A67446" stroke-width="2.2"/>
            <rect x="78" y="120" width="11" height="13" rx="4" fill="#B8875A" stroke="#96673D" stroke-width="1.8"/>
            <rect x="183" y="120" width="11" height="13" rx="4" fill="#B8875A" stroke="#96673D" stroke-width="1.8"/>

            <!-- Dwuosobowe pikowane oparcie 3D -->
            <path d="M30 78 L30 38 C30 18, 52 14, 86 14 C114 14, 129 19, 136 25 C143 19, 158 14, 186 14 C220 14, 242 18, 242 38 L242 78 Z"
                  fill="url(#${backG})" stroke="#866FD6" stroke-width="2.6" stroke-linejoin="round"/>

            <!-- Przeszycie między lewym i prawym oparciem + guziczki tapicerskie -->
            <path d="M136 25 L136 78" stroke="#8E77DC" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="84" cy="44" r="4" fill="#FFF8DC" stroke="#8E77DC" stroke-width="1.8"/>
            <circle cx="110" cy="49" r="3.6" fill="#FFF8DC" stroke="#8E77DC" stroke-width="1.8"/>
            <circle cx="58" cy="49" r="3.6" fill="#FFF8DC" stroke="#8E77DC" stroke-width="1.8"/>
            <circle cx="188" cy="44" r="4" fill="#FFF8DC" stroke="#8E77DC" stroke-width="1.8"/>
            <circle cx="162" cy="49" r="3.6" fill="#FFF8DC" stroke="#8E77DC" stroke-width="1.8"/>
            <circle cx="214" cy="49" r="3.6" fill="#FFF8DC" stroke="#8E77DC" stroke-width="1.8"/>

            <!-- Połysk na górnej krawędzi oparcia -->
            <path d="M48 23 Q82 17 118 23" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
            <path d="M154 23 Q190 17 224 23" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>

            <!-- Dekoracyjne jaśki w rogach kanapy -->
            <rect x="34" y="47" width="34" height="32" rx="11" transform="rotate(-12 51 63)" fill="url(#${pil1G})" stroke="#D96A8A" stroke-width="2.1"/>
            <rect x="204" y="47" width="34" height="32" rx="11" transform="rotate(12 221 63)" fill="url(#${pil2G})" stroke="#D9A026" stroke-width="2.1"/>

            <!-- Dwie puszyste poduchy siedziska (lewe i prawe miejsce!) -->
            <rect x="32" y="72" width="103" height="34" rx="14" fill="url(#${seatG})" stroke="#866FD6" stroke-width="2.4"/>
            <rect x="137" y="72" width="103" height="34" rx="14" fill="url(#${seatG})" stroke="#866FD6" stroke-width="2.4"/>
            <path d="M46 78 L122 78" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.78"/>
            <path d="M150 78 L226 78" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.78"/>

            <!-- Dolna skrzynia sofy z kremową kedrą -->
            <rect x="24" y="99" width="224" height="23" rx="10" fill="url(#${armG})" stroke="#866FD6" stroke-width="2.5"/>
            <line x1="34" y1="103" x2="238" y2="103" stroke="#FFFDFB" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>

            <!-- Zaokrąglone podłokietniki po bokach -->
            <path d="M12 64 C12 50, 36 50, 38 64 L38 112 Q38 121 25 121 C15 121, 12 114, 12 105 Z"
                  fill="url(#${armG})" stroke="#866FD6" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M234 64 C236 50, 260 50, 260 64 L260 105 C260 114, 257 121, 247 121 Q234 121 234 112 Z"
                  fill="url(#${armG})" stroke="#866FD6" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="25" cy="66" r="5" fill="#FFFDFB" opacity="0.55"/>
            <circle cx="247" cy="66" r="5" fill="#FFFDFB" opacity="0.55"/>
          </svg>
        `;
      }
    },
    {
      type: "coffee_table",
      category: "items",
      roomHint: "living",
      label: "STOLIK",
      width: 154,
      height: 88,
      isFurniture: true,
      unique: true,
      removable: false,
      renderSVG: function () {
        const topG = nextLivingUid("ct_top");
        const woodG = nextLivingUid("ct_wd");
        return `
          <svg viewBox="0 0 164 94" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${topG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFFDF9"/>
                <stop offset="100%" stop-color="#F3E3D3"/>
              </linearGradient>
              <linearGradient id="${woodG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#EBC299"/>
                <stop offset="100%" stop-color="#C69262"/>
              </linearGradient>
            </defs>

            <ellipse cx="82" cy="85" rx="68" ry="7.5" fill="rgba(90, 64, 56, 0.16)"/>

            <!-- Tylne nóżki -->
            <line x1="44" y1="38" x2="39" y2="77" stroke="#B58356" stroke-width="6" stroke-linecap="round"/>
            <line x1="120" y1="38" x2="125" y2="77" stroke="#B58356" stroke-width="6" stroke-linecap="round"/>

            <!-- Dolna półeczka na kolorowy album/czasopismo -->
            <rect x="36" y="56" width="92" height="10" rx="5" fill="url(#${woodG})" stroke="#9E6E42" stroke-width="2"/>
            <polygon points="56,57 86,53 92,60 62,63" fill="#FF9EB8" stroke="#D95D7C" stroke-width="1.6" stroke-linejoin="round"/>
            <polygon points="82,55 108,55 105,62 79,62" fill="#93C5FD" stroke="#4A8ED6" stroke-width="1.5" stroke-linejoin="round"/>

            <!-- Przednie ukośne nóżki w stylu skandynawskim -->
            <line x1="30" y1="38" x2="22" y2="83" stroke="#CFA074" stroke-width="7.5" stroke-linecap="round"/>
            <line x1="30" y1="38" x2="22" y2="83" stroke="#9E6E42" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
            <line x1="134" y1="38" x2="142" y2="83" stroke="#CFA074" stroke-width="7.5" stroke-linecap="round"/>
            <line x1="134" y1="38" x2="142" y2="83" stroke="#9E6E42" stroke-width="2" stroke-linecap="round" opacity="0.35"/>

            <!-- Owalny dwuwarstwowy blat stolika kawowego -->
            <ellipse cx="82" cy="33" rx="72" ry="20" fill="url(#${woodG})" stroke="#A67446" stroke-width="2.4"/>
            <ellipse cx="82" cy="28" rx="68" ry="17" fill="url(#${topG})" stroke="#DEC8B6" stroke-width="2"/>

            <!-- Pastelowa serwetka / podkładka na środku blatu -->
            <ellipse cx="82" cy="28" rx="32" ry="8.5" fill="#DFFCF0" stroke="#7CE0BE" stroke-width="1.8"/>
            <path d="M32 23 Q54 15 86 15" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
          </svg>
        `;
      }
    },
    {
      type: "tv",
      category: "items",
      roomHint: "living",
      label: "TELEWIZOR",
      width: 172,
      height: 148,
      isFurniture: true,
      unique: true,
      removable: false,
      interactiveTap: true,
      renderSVG: function (state) {
        const channel = Number((state && state.channel) || 0) % 4;
        const bodyG = nextLivingUid("tv_b");
        const standG = nextLivingUid("tv_st");
        const scrClip = nextLivingUid("tv_clip");

        let screenContent = "";
        let glowMarkup = "";
        let powerLed = "#FB7185";

        if (channel === 1) {
          // KANAŁ 1: Bajka o Kotku
          powerLed = "#4ADE80";
          glowMarkup = `<ellipse cx="88" cy="76" rx="78" ry="54" fill="#FBCFE8" opacity="0.38"/>`;
          screenContent = `
            <rect x="24" y="34" width="104" height="72" fill="#D8F3FF"/>
            <!-- Słoneczko i zielona łączka -->
            <circle cx="110" cy="49" r="9" fill="#FFE066"/>
            <ellipse cx="76" cy="102" rx="64" ry="20" fill="#86EFAC"/>
            <!-- Animowana buźka kotka z bajki -->
            <g class="tv-anim-bob">
              <polygon points="56,66 54,48 68,58" fill="#FFD180" stroke="#C88732" stroke-width="2" stroke-linejoin="round"/>
              <polygon points="96,66 98,48 84,58" fill="#FFD180" stroke="#C88732" stroke-width="2" stroke-linejoin="round"/>
              <ellipse cx="76" cy="75" rx="22" ry="18" fill="#FFE4B5" stroke="#C88732" stroke-width="2"/>
              <path d="M64 73 Q68 69 72 73" fill="none" stroke="#5A4038" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M80 73 Q84 69 88 73" fill="none" stroke="#5A4038" stroke-width="2.2" stroke-linecap="round"/>
              <polygon points="74,77 78,77 76,80" fill="#FF7597"/>
              <path d="M71 81 Q76 85 76 80 Q76 85 81 81" fill="none" stroke="#5A4038" stroke-width="1.8" stroke-linecap="round"/>
              <ellipse cx="62" cy="78" rx="3.5" ry="2" fill="#FF9EB8" opacity="0.8"/>
              <ellipse cx="90" cy="78" rx="3.5" ry="2" fill="#FF9EB8" opacity="0.8"/>
            </g>
            <!-- Latające serduszka w bajce -->
            <g class="tv-anim-float">
              <path d="M42 62 C38 59, 36 55, 39 53 C41 52, 42 54, 42 55 C42 54, 43 52, 45 53 C48 55, 46 59, 42 62 Z" fill="#FF5C8A"/>
              <path d="M108 74 C105 71, 103 68, 106 66 C107.5 65, 108 67, 108 68 C108 67, 108.5 65, 110 66 C113 68, 111 71, 108 74 Z" fill="#FF85A2"/>
            </g>
          `;
        } else if (channel === 2) {
          // KANAŁ 2: Kosmiczna Rakieta
          powerLed = "#38BDF8";
          glowMarkup = `<ellipse cx="88" cy="76" rx="78" ry="54" fill="#818CF8" opacity="0.38"/>`;
          screenContent = `
            <rect x="24" y="34" width="104" height="72" fill="#1E1B4B"/>
            <!-- Migoczące gwiazdki i planeta z pierścieniem -->
            <g class="tv-anim-twinkle">
              <circle cx="38" cy="48" r="2.2" fill="#FEF08A"/>
              <circle cx="64" cy="44" r="1.8" fill="#FFFFFF"/>
              <circle cx="114" cy="84" r="2.2" fill="#FEF08A"/>
              <circle cx="46" cy="88" r="1.8" fill="#A5F3FC"/>
            </g>
            <circle cx="106" cy="54" r="11" fill="#C084FC"/>
            <ellipse cx="106" cy="54" rx="18" ry="4.5" transform="rotate(-18 106 54)" fill="none" stroke="#FDE047" stroke-width="2.4"/>
            <!-- Lecąca rakieta kosmiczna -->
            <g class="tv-anim-rocket">
              <path d="M48 84 Q56 76 62 79 Q59 86 48 84 Z" fill="#FB923C"/>
              <path d="M52 82 Q57 78 60 80 Q58 84 52 82 Z" fill="#FEF08A"/>
              <g transform="translate(70, 70) rotate(45)">
                <path d="M0 -16 C8 -8, 9 6, 7 12 L-7 12 C-9 6, -8 -8, 0 -16 Z" fill="#FFFDFB" stroke="#E11D48" stroke-width="2"/>
                <path d="M0 -16 C4 -12, 6 -7, 6 -5 L-6 -5 C-6 -7, -4 -12, 0 -16 Z" fill="#FF4D6D"/>
                <polygon points="-7,6 -13,13 -7,12" fill="#FF4D6D"/>
                <polygon points="7,6 13,13 7,12" fill="#FF4D6D"/>
                <circle cx="0" cy="1" r="4" fill="#38BDF8" stroke="#1D4ED8" stroke-width="1.5"/>
              </g>
            </g>
          `;
        } else if (channel === 3) {
          // KANAŁ 3: Koncert Gwiazd
          powerLed = "#F472B6";
          glowMarkup = `<ellipse cx="88" cy="76" rx="78" ry="54" fill="#F472B6" opacity="0.38"/>`;
          screenContent = `
            <rect x="24" y="34" width="104" height="72" fill="#3B0764"/>
            <!-- Wiązki świateł scenicznych -->
            <g class="tv-anim-pulse">
              <polygon points="34,34 52,34 68,106 24,106" fill="#F472B6" opacity="0.32"/>
              <polygon points="100,34 118,34 128,106 84,106" fill="#38BDF8" opacity="0.32"/>
              <polygon points="68,34 84,34 96,106 56,106" fill="#FACC15" opacity="0.26"/>
            </g>
            <!-- Parkiet i złoty mikrofon gwiazdy -->
            <ellipse cx="76" cy="99" rx="44" ry="8" fill="#7E22CE"/>
            <g class="tv-anim-bob">
              <line x1="76" y1="68" x2="76" y2="98" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
              <line x1="66" y1="98" x2="86" y2="98" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
              <ellipse cx="76" cy="63" rx="7" ry="9" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/>
            </g>
            <!-- Skaczące nutki koncertowe -->
            <g class="tv-anim-notes">
              <circle cx="45" cy="72" r="4" fill="#34D399"/>
              <line x1="48" y1="72" x2="48" y2="57" stroke="#34D399" stroke-width="2.6" stroke-linecap="round"/>
              <line x1="48" y1="57" x2="55" y2="60" stroke="#34D399" stroke-width="2.6" stroke-linecap="round"/>

              <circle cx="103" cy="68" r="4" fill="#FF85A2"/>
              <line x1="106" y1="68" x2="106" y2="53" stroke="#FF85A2" stroke-width="2.6" stroke-linecap="round"/>
              <line x1="106" y1="53" x2="113" y2="56" stroke="#FF85A2" stroke-width="2.6" stroke-linecap="round"/>
            </g>
          `;
        } else {
          // KANAŁ 0: Wyłączony ekran z odbiciem światła
          screenContent = `
            <rect x="24" y="34" width="104" height="72" fill="#2B2742"/>
            <polygon points="32,34 62,34 38,106 24,106" fill="#FFFFFF" opacity="0.08"/>
            <line x1="42" y1="48" x2="64" y2="38" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.22"/>
          `;
        }

        return `
          <svg viewBox="0 0 180 156" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${bodyG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#DDF9EE"/>
                <stop offset="65%" stop-color="#9BE8CB"/>
                <stop offset="100%" stop-color="#69C9A6"/>
              </linearGradient>
              <linearGradient id="${standG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#F0C9A2"/>
                <stop offset="100%" stop-color="#C69262"/>
              </linearGradient>
              <clipPath id="${scrClip}">
                <rect x="24" y="34" width="104" height="72" rx="14"/>
              </clipPath>
            </defs>

            ${glowMarkup}

            <!-- Cień pod szafką RTV / nóżkami -->
            <ellipse cx="90" cy="147" rx="76" ry="7.5" fill="rgba(90, 64, 56, 0.17)"/>

            <!-- Niska drewniana szafka pod telewizor -->
            <line x1="36" y1="126" x2="29" y2="146" stroke="#B58356" stroke-width="6.5" stroke-linecap="round"/>
            <line x1="144" y1="126" x2="151" y2="146" stroke="#B58356" stroke-width="6.5" stroke-linecap="round"/>
            <rect x="20" y="116" width="140" height="16" rx="8" fill="url(#${standG})" stroke="#9E6E42" stroke-width="2.3"/>
            <rect x="64" y="120" width="52" height="8" rx="4" fill="#FFF7EE" stroke="#B58356" stroke-width="1.5"/>

            <!-- Antenki "królicze uszy" u góry telewizora -->
            <line x1="76" y1="24" x2="54" y2="6" stroke="#8C7A70" stroke-width="3" stroke-linecap="round"/>
            <line x1="94" y1="24" x2="116" y2="6" stroke="#8C7A70" stroke-width="3" stroke-linecap="round"/>
            <circle cx="53" cy="5.5" r="4" fill="#FFE066" stroke="#D9A026" stroke-width="1.6"/>
            <circle cx="117" cy="5.5" r="4" fill="#FF85A2" stroke="#D94A6E" stroke-width="1.6"/>
            <path d="M70 25 A15 9 0 0 1 100 25 Z" fill="#FFFDFB" stroke="#52A889" stroke-width="2"/>

            <!-- Zaokrąglona obudowa telewizora retro -->
            <rect x="14" y="23" width="152" height="95" rx="22" fill="url(#${bodyG})" stroke="#469E7E" stroke-width="2.6"/>
            <rect x="19" y="28" width="114" height="84" rx="17" fill="#FFFDF9" stroke="#7CCFB0" stroke-width="2"/>

            <!-- Ekran z wybranym kanałem -->
            <g clip-path="url(#${scrClip})">
              ${screenContent}
            </g>
            <rect x="24" y="34" width="104" height="72" rx="14" fill="none" stroke="#3E3554" stroke-width="2.4"/>

            <!-- Prawy panel z pokrętłami kanałów, głośniczkiem i diodą -->
            <circle cx="148" cy="48" r="8.5" fill="#FFFDFB" stroke="#469E7E" stroke-width="2"/>
            <line x1="148" y1="48" x2="153" y2="43" stroke="#FF7597" stroke-width="2.4" stroke-linecap="round" transform="rotate(${channel * 65} 148 48)"/>
            <circle cx="148" cy="70" r="7.5" fill="#FFFDFB" stroke="#469E7E" stroke-width="2"/>
            <circle cx="148" cy="70" r="3" fill="#FFE066"/>

            <g stroke="#469E7E" stroke-width="2.2" stroke-linecap="round">
              <line x1="141" y1="86" x2="155" y2="86"/>
              <line x1="141" y1="92" x2="155" y2="92"/>
              <line x1="141" y1="98" x2="155" y2="98"/>
            </g>
            <circle cx="148" cy="107" r="3.2" fill="${powerLed}" stroke="#FFFDFB" stroke-width="1.2"/>
          </svg>
        `;
      }
    },

    // ---------------- PRZEKĄSKA DO SALONU ----------------
    {
      type: "popcorn",
      category: "food",
      roomHint: "living",
      label: "POPCORN",
      width: 62,
      height: 74,
      unique: false,
      removable: true,
      isFood: true,
      holdable: true,
      renderSVG: function () {
        const cupG = nextLivingUid("pop_c");
        return `
          <svg viewBox="0 0 68 80" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${cupG}" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FFFDFB"/>
                <stop offset="100%" stop-color="#F5EBE2"/>
              </linearGradient>
            </defs>

            <ellipse cx="34" cy="74" rx="19" ry="4.5" fill="rgba(90, 64, 56, 0.17)"/>

            <!-- Puszyste chmurki ciepłego maślanego popcornu -->
            <g stroke="#D99F26" stroke-width="1.8">
              <circle cx="22" cy="26" r="8" fill="#FEF08A"/>
              <circle cx="34" cy="20" r="9.5" fill="#FFFBEB"/>
              <circle cx="46" cy="26" r="8" fill="#FDE047"/>
              <circle cx="17" cy="34" r="7.5" fill="#FFFDF5"/>
              <circle cx="28" cy="31" r="8.5" fill="#FDE68A"/>
              <circle cx="40" cy="31" r="8.5" fill="#FFFDF5"/>
              <circle cx="51" cy="34" r="7.5" fill="#FEF08A"/>
            </g>

            <!-- Kubełek kinowy w różowo-kremowe paski -->
            <path d="M14 34 L54 34 L48 71 Q34 74 20 71 Z" fill="url(#${cupG})" stroke="#D95D7C" stroke-width="2.3" stroke-linejoin="round"/>
            <polygon points="19,34 26,34 24,72 19,71" fill="#FF7597"/>
            <polygon points="31,34 37,34 36.5,73 31.5,73" fill="#FF7597"/>
            <polygon points="42,34 49,34 48,71 44,72" fill="#FF7597"/>

            <!-- Złota odznaka z gwiazdką na kubełku -->
            <circle cx="34" cy="52" r="9.5" fill="#FFF9DB" stroke="#EAB308" stroke-width="2"/>
            <polygon points="34,45 36.2,49.5 41,50.2 37.5,53.6 38.3,58.4 34,56.1 29.7,58.4 30.5,53.6 27,50.2 31.8,49.5"
                     fill="#FACC15" stroke="#CA8A04" stroke-width="1.1" stroke-linejoin="round"/>
          </svg>
        `;
      }
    }
  ];

  // Rejestracja elementów w głównym katalogu Assets.ITEM_CATALOG (bez duplikatów)
  LIVING_ITEMS.forEach((itemSpec) => {
    if (!Assets.ITEM_CATALOG.some((existing) => existing.type === itemSpec.type)) {
      Assets.ITEM_CATALOG.push(itemSpec);
    }
  });

  // Pełny domyślny układ SALONU (nadpisuje tymczasowy układ z v0.5.2 bez modyfikowania pliku js/rooms.js)
  const LIVING_DEFAULT_LAYOUT = [
    { type: "rug", relX: 0.50, relY: 0.71, meta: {} },
    { type: "sofa", relX: 0.35, relY: 0.58, meta: {} },
    { type: "coffee_table", relX: 0.56, relY: 0.67, meta: {} },
    { type: "popcorn", relX: 0.56, relY: 0.60, meta: {} },
    { type: "tv", relX: 0.77, relY: 0.58, meta: { channel: 0 } },
    { type: "lamp", relX: 0.90, relY: 0.53, meta: { isOn: false } },
    { type: "radio", relX: 0.13, relY: 0.64, meta: {} },
    { type: "bear", relX: 0.66, relY: 0.72, meta: {} },
    { type: "plant", relX: 0.94, relY: 0.68, meta: { isBlooming: false } }
  ];

  if (Rooms && typeof Rooms.getDefaultLayoutForRoom === "function") {
    const prevGetLayout = Rooms.getDefaultLayoutForRoom.bind(Rooms);
    Rooms.getDefaultLayoutForRoom = function (roomId) {
      if (roomId === "living") {
        return LIVING_DEFAULT_LAYOUT.map((entry) => ({
          type: entry.type,
          relX: entry.relX,
          relY: entry.relY,
          meta: { ...(entry.meta || {}) }
        }));
      }
      return prevGetLayout(roomId);
    };
  }

  ns.LivingAssets = {
    LIVING_ITEMS,
    LIVING_DEFAULT_LAYOUT,
    TV_CHANNELS
  };
})(window.TocaDomek);
