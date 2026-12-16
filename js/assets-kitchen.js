/* =========================================================
   js/assets-kitchen.js — Wyposażenie i smakołyki KUCHNI (Etap 5.3 — v0.5.3)
   Osobny moduł rozszerzający Assets.ITEM_CATALOG oraz domyślny
   układ kuchni w Rooms bez modyfikowania bazowych plików.
   Dodaje: LODÓWKA (otwierana, pełna jedzenia), STÓŁ, TOSTER,
   GRZANKA, TORT (ze zdmuchiwanymi świeczkami), MLEKO, SOK, TRUSKAWKA.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const { Assets, Rooms } = ns;
  if (!Assets || !Array.isArray(Assets.ITEM_CATALOG)) return;

  let kUidCounter = 1;
  function nextKitchenUid(prefix) {
    return `${prefix}_${kUidCounter++}`;
  }

  const KITCHEN_ITEMS = [
    // ---------------- MEBLE I SPRZĘTY KUCHENNE ----------------
    {
      type: "fridge",
      category: "items",
      roomHint: "kitchen",
      label: "LODÓWKA",
      width: 142,
      height: 214,
      isFurniture: true,
      unique: true,
      removable: false,
      interactiveTap: true,
      renderSVG: function (state) {
        const isOpen = Boolean(state && state.isOpen);
        const bodyG = nextKitchenUid("fr_body");
        const doorG = nextKitchenUid("fr_door");
        const insideG = nextKitchenUid("fr_in");

        if (isOpen) {
          return `
            <svg viewBox="0 0 176 224" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="${bodyG}" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#BCEFD9"/>
                  <stop offset="100%" stop-color="#76D4B0"/>
                </linearGradient>
                <linearGradient id="${insideG}" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#FFFDF2"/>
                  <stop offset="55%" stop-color="#FFF8DC"/>
                  <stop offset="100%" stop-color="#FDECC8"/>
                </linearGradient>
                <linearGradient id="${doorG}" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#A6E8CC"/>
                  <stop offset="100%" stop-color="#6BC9A5"/>
                </linearGradient>
              </defs>

              <!-- Cień pod otwartą lodówką -->
              <ellipse cx="86" cy="214" rx="72" ry="8" fill="rgba(90, 64, 56, 0.17)"/>

              <!-- Nóżki retro -->
              <rect x="22" y="198" width="14" height="14" rx="5" fill="#B89B8C" stroke="#8C6F61" stroke-width="2"/>
              <rect x="102" y="198" width="14" height="14" rx="5" fill="#B89B8C" stroke="#8C6F61" stroke-width="2"/>

              <!-- Korpus zewnętrzny -->
              <rect x="12" y="12" width="114" height="192" rx="24" fill="url(#${bodyG})" stroke="#449E7D" stroke-width="2.6"/>

              <!-- Oświetlone wnętrze lodówki -->
              <rect x="20" y="22" width="98" height="172" rx="16" fill="url(#${insideG})" stroke="#D9C3A9" stroke-width="2.2"/>
              <!-- Lampka wewnętrzna u góry -->
              <ellipse cx="69" cy="25" rx="18" ry="4.5" fill="#FFE066" opacity="0.85"/>

              <!-- PÓŁKA 1 (Zamrażarka / górna półka: lody i masełko) -->
              <line x1="21" y1="68" x2="117" y2="68" stroke="#BAE6FD" stroke-width="3.5"/>
              <!-- Pudełeczko masła -->
              <rect x="29" y="53" width="26" height="13" rx="4" fill="#FDE68A" stroke="#D9A026" stroke-width="1.6"/>
              <rect x="26" y="63" width="32" height="4" rx="2" fill="#FFFDFB" stroke="#CBD5E1" stroke-width="1.4"/>
              <!-- Słoiczek dżemu truskawkowego -->
              <rect x="68" y="45" width="20" height="21" rx="5" fill="#FB7185" stroke="#E11D48" stroke-width="1.6"/>
              <rect x="67" y="42" width="22" height="5" rx="2.5" fill="#FFE082" stroke="#D9A026" stroke-width="1.4"/>
              <!-- Mała babeczka -->
              <path d="M95 57 L111 57 L109 66 L97 66 Z" fill="#FDE047" stroke="#CA8A04" stroke-width="1.4"/>
              <ellipse cx="103" cy="55" rx="9" ry="5" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.4"/>

              <!-- PÓŁKA 2 (Środkowa: karton mleka, sok pomarańczowy, truskawki) -->
              <line x1="21" y1="118" x2="117" y2="118" stroke="#BAE6FD" stroke-width="3.5"/>
              <!-- Karton mleka -->
              <rect x="27" y="84" width="22" height="32" rx="4" fill="#EFF6FF" stroke="#60A5FA" stroke-width="1.7"/>
              <path d="M27 86 L38 77 L49 86 Z" fill="#93C5FD" stroke="#60A5FA" stroke-width="1.7" stroke-linejoin="round"/>
              <rect x="30" y="96" width="16" height="9" rx="2" fill="#93C5FD"/>
              <!-- Karton soku -->
              <rect x="55" y="86" width="21" height="30" rx="4" fill="#FFEDD5" stroke="#FB923C" stroke-width="1.7"/>
              <circle cx="65.5" cy="101" r="5.5" fill="#F97316"/>
              <!-- Miseczka pełna truskawek -->
              <circle cx="91" cy="106" r="4.5" fill="#FF4D6D"/>
              <circle cx="98" cy="105" r="4.5" fill="#FF4D6D"/>
              <circle cx="104" cy="107" r="4.5" fill="#FF4D6D"/>
              <path d="M84 108 L111 108 L107 116 L88 116 Z" fill="#FFFDFB" stroke="#94A3B8" stroke-width="1.6"/>

              <!-- PÓŁKA 3 (Dolna + szuflada na owoce i warzywa) -->
              <line x1="21" y1="158" x2="117" y2="158" stroke="#BAE6FD" stroke-width="3.5"/>
              <!-- Jabłuszka i zielona sałata -->
              <circle cx="38" cy="147" r="9" fill="#FF5C7C" stroke="#C72E4E" stroke-width="1.6"/>
              <circle cx="58" cy="148" r="8.5" fill="#4ADE80" stroke="#16A34A" stroke-width="1.6"/>
              <rect x="76" y="138" width="32" height="18" rx="6" fill="#FEF08A" stroke="#D9A026" stroke-width="1.6"/>
              <circle cx="85" cy="147" r="2" fill="#CA8A04"/>
              <circle cx="97" cy="145" r="2.3" fill="#CA8A04"/>

              <!-- Szuflada crisper na samym dole -->
              <rect x="24" y="163" width="90" height="26" rx="7" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="1.8" opacity="0.9"/>
              <circle cx="42" cy="177" r="6.5" fill="#FB923C"/>
              <circle cx="60" cy="177" r="6.5" fill="#F43F5E"/>
              <circle cx="78" cy="176" r="7" fill="#4ADE80"/>
              <circle cx="96" cy="177" r="6" fill="#FACC15"/>

              <!-- Otwarte skrzydło drzwi po prawej z balkonikami na butelki -->
              <path d="M124 20 L166 32 Q171 34 171 42 L171 190 Q171 198 166 199 L124 196 Z"
                    fill="url(#${doorG})" stroke="#449E7D" stroke-width="2.5" stroke-linejoin="round"/>
              <rect x="130" y="34" width="34" height="150" rx="10" fill="#F0FDF4" stroke="#86EFAC" stroke-width="1.8"/>
              <!-- Butelki na drzwiach -->
              <rect x="137" y="64" width="10" height="24" rx="4" fill="#F472B6"/>
              <rect x="150" y="66" width="10" height="22" rx="4" fill="#38BDF8"/>
              <rect x="134" y="84" width="29" height="7" rx="3" fill="#BAE6FD" stroke="#7DD3FC" stroke-width="1.4"/>
              <ellipse cx="141" cy="132" rx="4.5" ry="6" fill="#FEF3C7" stroke="#D97706" stroke-width="1.3"/>
              <ellipse cx="153" cy="132" rx="4.5" ry="6" fill="#FEF3C7" stroke="#D97706" stroke-width="1.3"/>
              <rect x="134" y="135" width="29" height="7" rx="3" fill="#BAE6FD" stroke="#7DD3FC" stroke-width="1.4"/>
            </svg>
          `;
        }

        // Zamknięta pastelowa lodówka retro 3D
        return `
          <svg viewBox="0 0 156 224" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${bodyG}" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#E4FBF1"/>
                <stop offset="65%" stop-color="#A3ECD0"/>
                <stop offset="100%" stop-color="#72D1AE"/>
              </linearGradient>
              <linearGradient id="${doorG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#F2FEF9"/>
                <stop offset="100%" stop-color="#B6F2DB"/>
              </linearGradient>
            </defs>

            <ellipse cx="78" cy="214" rx="58" ry="8" fill="rgba(90, 64, 56, 0.17)"/>
            <!-- Nóżki -->
            <rect x="28" y="198" width="15" height="14" rx="5" fill="#B89B8C" stroke="#8C6F61" stroke-width="2"/>
            <rect x="113" y="198" width="15" height="14" rx="5" fill="#B89B8C" stroke="#8C6F61" stroke-width="2"/>

            <!-- Zaokrąglona bryła lodówki SMEG/retro -->
            <rect x="18" y="12" width="120" height="192" rx="26" fill="url(#${bodyG})" stroke="#449E7D" stroke-width="2.6"/>

            <!-- Górne drzwiczki zamrażarki -->
            <rect x="25" y="20" width="106" height="54" rx="18" fill="url(#${doorG})" stroke="#5BB896" stroke-width="2"/>
            <!-- Błysk 3D -->
            <path d="M36 30 Q48 26 66 26" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
            <!-- Srebrno-złoty uchwyt zamrażarki -->
            <rect x="33" y="42" width="10" height="22" rx="5" fill="#FFF8DC" stroke="#D9A026" stroke-width="2"/>

            <!-- Dolne główne drzwi lodówki -->
            <rect x="25" y="80" width="106" height="116" rx="18" fill="url(#${doorG})" stroke="#5BB896" stroke-width="2"/>
            <!-- Uchwyt głównych drzwi -->
            <rect x="33" y="96" width="10" height="36" rx="5" fill="#FFF8DC" stroke="#D9A026" stroke-width="2"/>

            <!-- Urocze magnesy na lodówce: notatka z serduszkiem, truskawka i gwiazdka -->
            <rect x="68" y="36" width="22" height="22" rx="4" transform="rotate(-6 79 47)" fill="#FFFDFB" stroke="#CBD5E1" stroke-width="1.6"/>
            <circle cx="79" cy="38" r="4" fill="#FF7597"/>
            <path d="M79 52 C75 49, 73 46, 76 44 C77.5 43, 79 45, 79 46 C79 45, 80.5 43, 82 44 C85 46, 83 49, 79 52 Z" fill="#FF85A2"/>

            <!-- Magnes truskawka i słoneczko na dolnych drzwiach -->
            <circle cx="98" cy="108" r="8" fill="#FFE066" stroke="#D9A026" stroke-width="1.6"/>
            <circle cx="96" cy="106.5" r="1.2" fill="#5A4038"/>
            <circle cx="100" cy="106.5" r="1.2" fill="#5A4038"/>
            <path d="M95.5 110.5 Q98 113 100.5 110.5" fill="none" stroke="#5A4038" stroke-width="1.4" stroke-linecap="round"/>

            <path d="M74 134 C68 134, 67 143, 74 148 C81 143, 80 134, 74 134 Z" fill="#FF5C7C" stroke="#C72E4E" stroke-width="1.6"/>
            <path d="M70 134 Q74 130 78 134" fill="none" stroke="#22C55E" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
        `;
      }
    },
    {
      type: "kitchen_table",
      category: "items",
      roomHint: "kitchen",
      label: "STÓŁ",
      width: 248,
      height: 128,
      isFurniture: true,
      unique: true,
      removable: false,
      renderSVG: function () {
        const woodG = nextKitchenUid("kt_wood");
        const clothG = nextKitchenUid("kt_cloth");
        return `
          <svg viewBox="0 0 256 134" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${woodG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#F5D5B2"/>
                <stop offset="100%" stop-color="#D6A574"/>
              </linearGradient>
              <linearGradient id="${clothG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFF5F8"/>
                <stop offset="100%" stop-color="#FFD6E4"/>
              </linearGradient>
            </defs>

            <!-- Cień pod stołem -->
            <ellipse cx="128" cy="124" rx="112" ry="9" fill="rgba(90, 64, 56, 0.16)"/>

            <!-- Tylne nóżki -->
            <path d="M44 48 L56 48 L52 114 Q48 117 44 114 Z" fill="#C69262" stroke="#9E6E42" stroke-width="2.2"/>
            <path d="M200 48 L212 48 L212 114 Q208 117 204 114 Z" fill="#C69262" stroke="#9E6E42" stroke-width="2.2"/>

            <!-- Przednie toczone nóżki -->
            <path d="M26 52 L40 52 L35 123 Q29 127 23 123 Z" fill="url(#${woodG})" stroke="#A87648" stroke-width="2.3"/>
            <path d="M216 52 L230 52 L233 123 Q227 127 221 123 Z" fill="url(#${woodG})" stroke="#A87648" stroke-width="2.3"/>

            <!-- Drewniana rama pod blatem -->
            <rect x="26" y="46" width="204" height="16" rx="6" fill="#D9A878" stroke="#A87648" stroke-width="2.2"/>

            <!-- Zaokrąglony blat stołu 3D -->
            <rect x="10" y="14" width="236" height="40" rx="18" fill="url(#${woodG})" stroke="#A87648" stroke-width="2.5"/>
            <rect x="16" y="17" width="224" height="28" rx="13" fill="#FCE7CE" opacity="0.55"/>

            <!-- Bieżnik / obrusik w pastelową kratkę vichy ze zwisającą falbanką -->
            <path d="M56 14 L200 14 L206 54 L206 67 Q193 74 180 66 Q167 74 154 66 Q141 74 128 66 Q115 74 102 66 Q89 74 76 66 Q63 74 50 67 L50 54 Z"
                  fill="url(#${clothG})" stroke="#E08CA9" stroke-width="2.3" stroke-linejoin="round"/>
            <!-- Wzór kratki vichy na obrusie -->
            <g stroke="#F49DB8" stroke-width="4" opacity="0.38">
              <line x1="78" y1="16" x2="75" y2="64"/>
              <line x1="103" y1="16" x2="102" y2="64"/>
              <line x1="128" y1="16" x2="128" y2="64"/>
              <line x1="153" y1="16" x2="154" y2="64"/>
              <line x1="178" y1="16" x2="181" y2="64"/>
              <line x1="54" y1="28" x2="202" y2="28"/>
              <line x1="52" y1="44" x2="204" y2="44"/>
            </g>
            <!-- Małe serduszko na środku falbanki -->
            <circle cx="128" cy="59" r="3.5" fill="#FFE066" stroke="#D99F2B" stroke-width="1.4"/>
          </svg>
        `;
      }
    },
    {
      type: "toaster",
      category: "items",
      roomHint: "kitchen",
      label: "TOSTER",
      width: 86,
      height: 74,
      unique: false,
      removable: true,
      interactiveTap: true,
      renderSVG: function (state) {
        const isToasting = Boolean(state && state.isToasting);
        const bodyG = nextKitchenUid("tst_b");
        const glowMarkup = isToasting
          ? `
            <!-- Ciepła łuna i fale gorąca podczas opiekania! -->
            <ellipse cx="44" cy="22" rx="28" ry="11" fill="#FDE047" opacity="0.55"/>
            <path d="M31 15 Q28 9 32 4" fill="none" stroke="#FB923C" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M44 13 Q41 7 45 2" fill="none" stroke="#FB923C" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M57 15 Q54 9 58 4" fill="none" stroke="#FB923C" stroke-width="2.4" stroke-linecap="round"/>
          `
          : `
            <!-- Lekko wystające surowe kromeczki gotowe do opiekania -->
            <path d="M25 26 C23 17, 41 17, 39 26 Z" fill="#FDE68A" stroke="#C88A3B" stroke-width="2"/>
            <path d="M47 26 C45 17, 63 17, 61 26 Z" fill="#FDE68A" stroke="#C88A3B" stroke-width="2"/>
          `;

        const leverY = isToasting ? 54 : 36;
        const ledColor = isToasting ? "#F97316" : "#6EE7B7";

        return `
          <svg viewBox="0 0 94 80" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${bodyG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFF3C4"/>
                <stop offset="65%" stop-color="#FFD97D"/>
                <stop offset="100%" stop-color="#F4B942"/>
              </linearGradient>
            </defs>

            <ellipse cx="45" cy="73" rx="34" ry="5.5" fill="rgba(90, 64, 56, 0.17)"/>
            ${glowMarkup}

            <!-- Nóżki tostera -->
            <rect x="18" y="66" width="10" height="6" rx="3" fill="#8C6F61"/>
            <rect x="60" y="66" width="10" height="6" rx="3" fill="#8C6F61"/>

            <!-- Zaokrąglona obudowa retro -->
            <path d="M13 42 C13 24, 24 22, 44 22 C64 22, 75 24, 75 42 L75 63 Q75 69 68 69 L20 69 Q13 69 13 63 Z"
                  fill="url(#${bodyG})" stroke="#C98A24" stroke-width="2.4" stroke-linejoin="round"/>

            <!-- Chromowana góra ze szczelinami na grzanki -->
            <rect x="22" y="22" width="44" height="7" rx="3.5" fill="#FFFDFB" stroke="#C9B8A8" stroke-width="1.8"/>
            <line x1="27" y1="25.5" x2="40" y2="25.5" stroke="${isToasting ? "#EA580C" : "#78625A"}" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="48" y1="25.5" x2="61" y2="25.5" stroke="${isToasting ? "#EA580C" : "#78625A"}" stroke-width="2.6" stroke-linecap="round"/>

            <!-- Pokrętło i świecąca dioda stanu -->
            <circle cx="32" cy="50" r="7" fill="#FFFDFB" stroke="#C98A24" stroke-width="2"/>
            <circle cx="32" cy="50" r="3.5" fill="#FF85A2"/>
            <circle cx="53" cy="50" r="4.5" fill="${ledColor}" stroke="#FFFDFB" stroke-width="1.6"/>

            <!-- Prowadnica i dźwignia z prawej strony -->
            <line x1="75" y1="34" x2="75" y2="58" stroke="#9C7A3C" stroke-width="3" stroke-linecap="round"/>
            <rect x="73" y="${leverY}" width="14" height="7" rx="3.5" fill="#FF7597" stroke="#C7385C" stroke-width="2"/>

            <!-- Błysk 3D na obudowie -->
            <path d="M20 35 Q24 29 34 29" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
          </svg>
        `;
      }
    },

    // ---------------- JEDZENIE I NAPOJE KUCHENNE ----------------
    {
      type: "cake",
      category: "food",
      roomHint: "kitchen",
      label: "TORT",
      width: 94,
      height: 96,
      unique: false,
      removable: true,
      isFood: true,
      holdable: false,
      interactiveTap: true,
      renderSVG: function (state) {
        const candlesLit = !state || state.candlesLit !== false;
        const spongeG = nextKitchenUid("ck_sp");
        const icingG = nextKitchenUid("ck_ic");

        const flamesOrSmoke = candlesLit
          ? `
            <!-- Płonące świeczki urodzinowe z ciepłą poświatą -->
            <circle cx="36" cy="14" r="7" fill="#FEF08A" opacity="0.55"/>
            <circle cx="50" cy="11" r="7.5" fill="#FEF08A" opacity="0.6"/>
            <circle cx="64" cy="14" r="7" fill="#FEF08A" opacity="0.55"/>
            <path d="M36 7 C32 13, 33 18, 36 18 C39 18, 40 13, 36 7 Z" fill="#FACC15" stroke="#EA580C" stroke-width="1.4"/>
            <path d="M50 4 C46 10, 47 15, 50 15 C53 15, 54 10, 50 4 Z" fill="#FACC15" stroke="#EA580C" stroke-width="1.4"/>
            <path d="M64 7 C60 13, 61 18, 64 18 C67 18, 68 13, 64 7 Z" fill="#FACC15" stroke="#EA580C" stroke-width="1.4"/>
          `
          : `
            <!-- Zdmuchnięte knoty i delikatne obłoczki dymu życzeń -->
            <line x1="36" y1="15" x2="36" y2="19" stroke="#5A4038" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="50" y1="12" x2="50" y2="16" stroke="#5A4038" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="64" y1="15" x2="64" y2="19" stroke="#5A4038" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M36 13 Q33 8 38 4" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
            <path d="M50 10 Q54 5 49 1" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
            <path d="M64 13 Q67 8 62 4" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
          `;

        return `
          <svg viewBox="0 0 100 102" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${spongeG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFF6DC"/>
                <stop offset="100%" stop-color="#F6D58E"/>
              </linearGradient>
              <linearGradient id="${icingG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFC2D9"/>
                <stop offset="100%" stop-color="#FF7AA8"/>
              </linearGradient>
            </defs>

            <ellipse cx="50" cy="94" rx="40" ry="6" fill="rgba(90, 64, 56, 0.18)"/>

            <!-- Pastelowa patera pod tortem -->
            <path d="M36 86 L64 86 L69 94 L31 94 Z" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2" stroke-linejoin="round"/>
            <ellipse cx="50" cy="84" rx="42" ry="8" fill="#FFFDFB" stroke="#BAE6FD" stroke-width="2.4"/>

            <!-- Dolne piętro tortu -->
            <rect x="16" y="54" width="68" height="30" rx="10" fill="url(#${spongeG})" stroke="#D9A036" stroke-width="2.2"/>
            <!-- Polewa truskawkowa spływająca po dolnym piętrze -->
            <path d="M16 62 C16 51, 84 51, 84 62 L84 66 Q77 73 71 65 Q64 74 57 65 Q50 75 43 65 Q36 74 29 65 Q22 73 16 66 Z"
                  fill="url(#${icingG})" stroke="#D94A7B" stroke-width="2.1" stroke-linejoin="round"/>
            <!-- Kolorowa posypka i perełki -->
            <circle cx="28" cy="76" r="2.2" fill="#FF85A2"/>
            <circle cx="42" cy="78" r="2.2" fill="#60A5FA"/>
            <circle cx="58" cy="78" r="2.2" fill="#34D399"/>
            <circle cx="72" cy="76" r="2.2" fill="#FBBF24"/>

            <!-- Górne piętro tortu -->
            <rect x="26" y="32" width="48" height="24" rx="8" fill="url(#${spongeG})" stroke="#D9A036" stroke-width="2.2"/>
            <path d="M26 39 C26 30, 74 30, 74 39 L74 43 Q67 49 61 42 Q55 50 50 42 Q44 50 38 42 Q32 49 26 43 Z"
                  fill="url(#${icingG})" stroke="#D94A7B" stroke-width="2.1" stroke-linejoin="round"/>

            <!-- Truskaweczki na kremie -->
            <circle cx="31" cy="33" r="4.2" fill="#FF3B6B" stroke="#BE123C" stroke-width="1.4"/>
            <circle cx="50" cy="34" r="4.5" fill="#FF3B6B" stroke="#BE123C" stroke-width="1.4"/>
            <circle cx="69" cy="33" r="4.2" fill="#FF3B6B" stroke="#BE123C" stroke-width="1.4"/>

            <!-- 3 pastelowe świeczki -->
            <rect x="33.5" y="18" width="5" height="15" rx="2" fill="#93C5FD" stroke="#3B82F6" stroke-width="1.5"/>
            <rect x="47.5" y="15" width="5" height="18" rx="2" fill="#FDE047" stroke="#D97706" stroke-width="1.5"/>
            <rect x="61.5" y="18" width="5" height="15" rx="2" fill="#C4B5FD" stroke="#7C3AED" stroke-width="1.5"/>

            ${flamesOrSmoke}
          </svg>
        `;
      }
    },
    {
      type: "toast",
      category: "food",
      roomHint: "kitchen",
      label: "GRZANKA",
      width: 58,
      height: 58,
      unique: false,
      removable: true,
      isFood: true,
      holdable: true,
      renderSVG: function () {
        const toastG = nextKitchenUid("tst_sl");
        return `
          <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${toastG}" cx="45%" cy="40%" r="60%">
                <stop offset="0%" stop-color="#FCE3A6"/>
                <stop offset="70%" stop-color="#EAB354"/>
                <stop offset="100%" stop-color="#C8822B"/>
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="58" rx="20" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
            <!-- Chrupiąca skórka i złocisty środek grzanki -->
            <path d="M15 27 C10 25, 11 13, 22 13 C27 13, 30 16, 32 16 C34 16, 37 13, 42 13 C53 13, 54 25, 49 27 L48 50 Q48 55 42 55 L22 55 Q16 55 16 50 Z"
                  fill="url(#${toastG})" stroke="#9E5E16" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- Rumiane przypieczenie -->
            <rect x="21" y="23" width="22" height="24" rx="6" fill="#D98A2B" opacity="0.35"/>
            <!-- Roztopione masełko na środku -->
            <path d="M26 27 Q33 24 39 29 Q42 36 36 41 Q28 43 24 36 Q22 30 26 27 Z"
                  fill="#FEF08A" stroke="#EAB308" stroke-width="1.8"/>
            <circle cx="30" cy="32" r="2" fill="#FFFFFF" opacity="0.8"/>
          </svg>
        `;
      }
    },
    {
      type: "milk",
      category: "food",
      roomHint: "kitchen",
      label: "MLEKO",
      width: 56,
      height: 72,
      unique: false,
      removable: true,
      isFood: true,
      holdable: true,
      renderSVG: function () {
        const milkG = nextKitchenUid("mlk_g");
        return `
          <svg viewBox="0 0 64 78" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${milkG}" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FFFFFF"/>
                <stop offset="70%" stop-color="#EFF6FF"/>
                <stop offset="100%" stop-color="#DBEAFE"/>
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="72" rx="18" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
            <!-- Słomka w paski -->
            <path d="M38 20 L43 7 L51 9" fill="none" stroke="#FF85A2" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Kartonik mleka z daszkiem 3D -->
            <rect x="15" y="28" width="34" height="41" rx="6" fill="url(#${milkG})" stroke="#60A5FA" stroke-width="2.3"/>
            <path d="M15 30 L32 16 L49 30 Z" fill="#93C5FD" stroke="#3B82F6" stroke-width="2.3" stroke-linejoin="round"/>
            <rect x="23" y="13" width="18" height="5" rx="2.5" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
            <!-- Błękitny pasek i kropelki mleka -->
            <rect x="16" y="42" width="32" height="15" fill="#93C5FD"/>
            <circle cx="32" cy="49.5" r="5" fill="#FFFFFF"/>
            <circle cx="24" cy="61" r="2.2" fill="#93C5FD"/>
            <circle cx="40" cy="62" r="2.6" fill="#93C5FD"/>
          </svg>
        `;
      }
    },
    {
      type: "juice",
      category: "food",
      roomHint: "kitchen",
      label: "SOK",
      width: 56,
      height: 72,
      unique: false,
      removable: true,
      isFood: true,
      holdable: true,
      renderSVG: function () {
        const juiceG = nextKitchenUid("jce_g");
        return `
          <svg viewBox="0 0 64 78" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${juiceG}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FDE047"/>
                <stop offset="55%" stop-color="#FB923C"/>
                <stop offset="100%" stop-color="#EA580C"/>
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="72" rx="17" ry="4.5" fill="rgba(90, 64, 56, 0.16)"/>
            <!-- Zielona słomka z zagięciem -->
            <path d="M35 24 L41 8 L49 10" fill="none" stroke="#34D399" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Szklanka / karafka pełna słonecznego soku -->
            <path d="M17 22 L47 22 L44 66 Q32 71 20 66 Z" fill="#EFF6FF" stroke="#93C5FD" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M19 30 L45 30 L42.5 64 Q32 68 21.5 64 Z" fill="url(#${juiceG})"/>
            <!-- Plasterek pomarańczy na brzegu szklanki -->
            <circle cx="20" cy="24" r="7.5" fill="#FB923C" stroke="#C2410C" stroke-width="1.8"/>
            <circle cx="20" cy="24" r="4.8" fill="#FEF08A"/>
            <!-- Błysk szkła -->
            <line x1="23" y1="34" x2="24" y2="58" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.75"/>
          </svg>
        `;
      }
    },
    {
      type: "strawberry",
      category: "food",
      roomHint: "kitchen",
      label: "TRUSKAWKA",
      width: 54,
      height: 60,
      unique: false,
      removable: true,
      isFood: true,
      holdable: true,
      renderSVG: function () {
        const sbG = nextKitchenUid("sb_g");
        return `
          <svg viewBox="0 0 60 66" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="${sbG}" cx="36%" cy="32%" r="68%">
                <stop offset="0%" stop-color="#FF9EB5"/>
                <stop offset="45%" stop-color="#FF4772"/>
                <stop offset="100%" stop-color="#C81E45"/>
              </radialGradient>
            </defs>
            <ellipse cx="30" cy="60" rx="15" ry="4" fill="rgba(90, 64, 56, 0.16)"/>
            <!-- Soczysty owoc truskawki 3D -->
            <path d="M30 56 C16 48, 11 31, 16 22 C20 16, 40 16, 44 22 C49 31, 44 48, 30 56 Z"
                  fill="url(#${sbG})" stroke="#A61637" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- Zielona szypułka z listkami -->
            <path d="M30 17 L29 9" stroke="#15803D" stroke-width="3" stroke-linecap="round"/>
            <path d="M30 21 L17 16 Q23 11 30 16 Q37 11 43 16 Z" fill="#4ADE80" stroke="#16A34A" stroke-width="2" stroke-linejoin="round"/>
            <path d="M30 23 L23 25 Q26 17 30 18 Q34 17 37 25 Z" fill="#22C55E" stroke="#16A34A" stroke-width="1.8" stroke-linejoin="round"/>
            <!-- Złote pesteczki i połysk -->
            <circle cx="24" cy="31" r="1.4" fill="#FEF08A"/>
            <circle cx="35" cy="30" r="1.4" fill="#FEF08A"/>
            <circle cx="29" cy="38" r="1.4" fill="#FEF08A"/>
            <circle cx="23" cy="42" r="1.4" fill="#FEF08A"/>
            <circle cx="36" cy="41" r="1.4" fill="#FEF08A"/>
            <circle cx="30" cy="48" r="1.4" fill="#FEF08A"/>
            <ellipse cx="20" cy="28" rx="2.6" ry="5" transform="rotate(-18 20 28)" fill="#FFFFFF" opacity="0.65"/>
          </svg>
        `;
      }
    }
  ];

  // Rejestracja elementów w głównym katalogu Assets.ITEM_CATALOG (bez duplikatów)
  KITCHEN_ITEMS.forEach((itemSpec) => {
    if (!Assets.ITEM_CATALOG.some((existing) => existing.type === itemSpec.type)) {
      Assets.ITEM_CATALOG.push(itemSpec);
    }
  });

  // Pełny domyślny układ KUCHNI (nadpisuje tymczasowy układ z v0.5.2 bez modyfikowania pliku js/rooms.js)
  const KITCHEN_DEFAULT_LAYOUT = [
    { type: "rug", relX: 0.53, relY: 0.72, meta: {} },
    { type: "fridge", relX: 0.10, relY: 0.51, meta: { isOpen: false } },
    { type: "chair", relX: 0.36, relY: 0.62, meta: {} },
    { type: "chair", relX: 0.70, relY: 0.62, meta: {} },
    { type: "kitchen_table", relX: 0.53, relY: 0.65, meta: {} },
    { type: "toaster", relX: 0.465, relY: 0.56, meta: { isToasting: false } },
    { type: "cake", relX: 0.535, relY: 0.54, meta: { candlesLit: true } },
    { type: "juice", relX: 0.60, relY: 0.56, meta: {} },
    { type: "radio", relX: 0.88, relY: 0.56, meta: {} },
    { type: "plant", relX: 0.94, relY: 0.67, meta: { isBlooming: true } }
  ];

  if (Rooms && typeof Rooms.getDefaultLayoutForRoom === "function") {
    const baseGetLayout = Rooms.getDefaultLayoutForRoom.bind(Rooms);
    Rooms.getDefaultLayoutForRoom = function (roomId) {
      if (roomId === "kitchen") {
        return KITCHEN_DEFAULT_LAYOUT.map((entry) => ({
          type: entry.type,
          relX: entry.relX,
          relY: entry.relY,
          meta: { ...(entry.meta || {}) }
        }));
      }
      return baseGetLayout(roomId);
    };
  }

  ns.KitchenAssets = {
    KITCHEN_ITEMS,
    KITCHEN_DEFAULT_LAYOUT,
    FRIDGE_TREATS: ["strawberry", "milk", "juice", "apple", "cupcake_pink"]
  };
})(window.TocaDomek);
