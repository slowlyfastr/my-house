/* =========================================================
   js/rooms.js — Konfiguracja i dioramy pokoi (Etap 5.2 — v0.5.2)
   Obsługuje 3 pomieszczenia: SYPIALNIA, KUCHNIA oraz SALON.
   Wszystkie tła używają dynamicznego viewBox 1:1 dopasowanego do
   proporcji ekranu tabletu (preserveAspectRatio="xMidYMid meet")
   oraz reagują na wybór stylu ścian, podłogi i półmroku (isDim).
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const { Assets } = ns;

  const ROOM_ORDER = ["bedroom", "kitchen", "living"];

  const ROOM_CONFIGS = {
    bedroom: {
      id: "bedroom",
      label: "SYPIALNIA",
      defaultWall: "blush",
      defaultFloor: "oak",
      defaultDim: false,
      welcomeLines: ["Wróciliśmy do sypialni!", "Ale tu przytulnie!", "Mój ulubiony pokoik!"]
    },
    kitchen: {
      id: "kitchen",
      label: "KUCHNIA",
      defaultWall: "sage",
      defaultFloor: "birch",
      defaultDim: false,
      welcomeLines: ["Ale ładna kuchnia!", "Co dziś przekąsimy?", "Czas na herbatkę i babeczki!"]
    },
    living: {
      id: "living",
      label: "SALON",
      defaultWall: "cream",
      defaultFloor: "walnut",
      defaultDim: false,
      welcomeLines: ["Ale przestronny salon!", "Pobawmy się na dywanie!", "Czas na muzykę i relaks!"]
    }
  };

  const ROOM_ICONS = {
    bedroom: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="14" width="24" height="11" rx="4.5" fill="#FF85A2" stroke="#D95D7C" stroke-width="2"/><rect x="7" y="8" width="18" height="8" rx="3.5" fill="#FFFFFF" stroke="#D8C2B4" stroke-width="2"/><line x1="7" y1="25" x2="7" y2="28" stroke="#B07D50" stroke-width="2.4" stroke-linecap="round"/><line x1="25" y1="25" x2="25" y2="28" stroke="#B07D50" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    kitchen: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M12 6 Q11 4 13 3 M16 6 Q15 4 17 3 M20 6 Q19 4 21 3" fill="none" stroke="#85665C" stroke-width="1.8" stroke-linecap="round"/><rect x="6" y="12" width="20" height="14" rx="5" fill="#6BD4B1" stroke="#3FA382" stroke-width="2"/><path d="M5 12 Q16 7 27 12 Z" fill="#FFE082" stroke="#D99F2B" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="8" r="2" fill="#FF7597"/><line x1="3" y1="16" x2="6" y2="16" stroke="#3FA382" stroke-width="2.4" stroke-linecap="round"/><line x1="26" y1="16" x2="29" y2="16" stroke="#3FA382" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    living: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="9" width="20" height="12" rx="5" fill="#C4B5FD" stroke="#8B72E0" stroke-width="2"/><rect x="3" y="14" width="6" height="11" rx="3" fill="#DDD6FE" stroke="#8B72E0" stroke-width="2"/><rect x="23" y="14" width="6" height="11" rx="3" fill="#DDD6FE" stroke="#8B72E0" stroke-width="2"/><rect x="7" y="18" width="18" height="7" rx="3" fill="#EDE9FE" stroke="#8B72E0" stroke-width="2"/><line x1="8" y1="25" x2="8" y2="28" stroke="#B07D50" stroke-width="2.2" stroke-linecap="round"/><line x1="24" y1="25" x2="24" y2="28" stroke="#B07D50" stroke-width="2.2" stroke-linecap="round"/></svg>`
  };

  function getWallAndFloor(wallId, floorId) {
    const wall = Assets.WALL_STYLES.find((w) => w.id === wallId) || Assets.WALL_STYLES[0];
    const floor = Assets.FLOOR_STYLES.find((f) => f.id === floorId) || Assets.FLOOR_STYLES[0];
    return { wall, floor };
  }

  // ---------------- TŁO 2: KUCHNIA ----------------
  function renderKitchenBackdrop(wallId, floorId, isDim, stageW, stageH, sceneScale) {
    const { wall, floor } = getWallAndFloor(wallId, floorId);

    const safeScale = sceneScale && sceneScale > 0 ? sceneScale : 1;
    const vbW = Math.max(960, Math.round((stageW || 1280) / safeScale));
    const vbH = Math.max(540, Math.round((stageH || 720) / safeScale));

    const floorY = Math.max(340, Math.round(vbH * 0.56));
    const trimH = 16;
    const trimY = floorY - trimH;
    const tileAreaH = Math.min(140, Math.round(floorY * 0.34));
    const tileAreaY = trimY - tileAreaH;

    // Siatka błyszczących kafelków kuchennych (backsplash) na ścianie
    const tileSize = 46;
    let backsplashLines = "";
    let backsplashShines = "";
    for (let x = tileSize; x < vbW; x += tileSize) {
      backsplashLines += `<line x1="${x}" y1="${tileAreaY}" x2="${x}" y2="${trimY}"/>`;
    }
    for (let y = tileAreaY + tileSize; y < trimY; y += tileSize) {
      backsplashLines += `<line x1="0" y1="${y}" x2="${vbW}" y2="${y}"/>`;
    }
    for (let col = 1; col < Math.floor(vbW / tileSize); col += 3) {
      const sx = col * tileSize + 10;
      const sy = tileAreaY + 12;
      if (sy + 14 < trimY) {
        backsplashShines += `<line x1="${sx}" y1="${sy + 10}" x2="${sx + 12}" y2="${sy}" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>`;
      }
    }

    // Okno kuchenne z zazdrostką i doniczkami ziół po lewej stronie
    const winCenterX = Math.max(228, Math.round(vbW * 0.21));
    const winW = 176;
    const winH = 154;
    const winLeft = winCenterX - winW / 2;
    const winRight = winCenterX + winW / 2;
    const winBottom = Math.max(214, tileAreaY - 18);
    const winTop = Math.max(34, winBottom - winH);

    const skyFill = isDim ? "#2D2854" : "#CBEBFF";
    const celestialMarkup = isDim
      ? `
        <circle cx="${winCenterX + 34}" cy="${winTop + 56}" r="18" fill="#FEF08A"/>
        <circle cx="${winCenterX + 42}" cy="${winTop + 50}" r="15" fill="${skyFill}"/>
        <circle cx="${winCenterX - 42}" cy="${winTop + 52}" r="2.6" fill="#FEF9C3"/>
        <circle cx="${winCenterX - 12}" cy="${winTop + 74}" r="2.2" fill="#FEF9C3"/>
      `
      : `
        <circle cx="${winCenterX + 42}" cy="${winTop + 54}" r="18" fill="#FFE066" opacity="0.95"/>
        <ellipse cx="${winCenterX - 30}" cy="${winTop + 68}" rx="24" ry="11" fill="#FFFFFF" opacity="0.94"/>
        <ellipse cx="${winCenterX - 12}" cy="${winTop + 64}" rx="16" ry="9" fill="#FFFFFF" opacity="0.94"/>
      `;

    // Falbaniasta zazdrostka u góry okna
    let valanceScallops = "";
    const scallopCount = 6;
    const scW = winW / scallopCount;
    for (let i = 0; i < scallopCount; i++) {
      const sx = winLeft + i * scW;
      const fillC = i % 2 === 0 ? "#FFE4EC" : "#FFFDFB";
      valanceScallops += `<path d="M${sx.toFixed(1)} ${winTop} L${(sx + scW).toFixed(1)} ${winTop} L${(sx + scW).toFixed(1)} ${winTop + 22} Q${(sx + scW * 0.5).toFixed(1)} ${winTop + 34} ${sx.toFixed(1)} ${winTop + 22} Z" fill="${fillC}" stroke="#E5A4B9" stroke-width="1.8"/>`;
    }

    // Dwie wiszące przeszklone szafki kuchenne z naczyniami + reling z przyborami
    const cabX = Math.round(vbW * 0.42);
    const cabY = Math.max(38, winTop + 4);

    // Uroczy zegar ścienny-czajniczek (z dala od karty ZADANIE w prawym rogu)
    const clockX = Math.round(vbW * 0.69);
    const clockY = Math.max(88, cabY + 52);

    // Szachownica kuchennych kafli podłogowych w perspektywie
    let floorTilesMarkup = "";
    let floorGridLines = "";
    const rowStep = 50;
    const colW = 112;
    let rIdx = 0;
    for (let y = floorY; y < vbH; y += rowStep) {
      const nextY = Math.min(vbH, y + rowStep);
      const h = nextY - y;
      if (y > floorY) {
        floorGridLines += `<line x1="0" y1="${y}" x2="${vbW}" y2="${y}"/>`;
      }
      for (let c = -1; c <= Math.ceil(vbW / colW) + 1; c++) {
        const xStart = c * colW + (rIdx % 2 === 0 ? 0 : colW * 0.5);
        if ((c + rIdx) % 2 === 0) {
          floorTilesMarkup += `<rect x="${xStart}" y="${y}" width="${colW}" height="${h}" fill="#FFFDF9" opacity="0.34"/>`;
        }
      }
      rIdx++;
    }
    for (let x = colW * 0.5; x < vbW; x += colW * 0.5) {
      floorGridLines += `<line x1="${x}" y1="${floorY}" x2="${x}" y2="${vbH}" opacity="0.45"/>`;
    }

    const sunbeamMarkup = isDim
      ? ""
      : `<polygon points="${winLeft},${floorY} ${winRight},${floorY} ${winRight + 95},${vbH} ${Math.max(16, winLeft - 55)},${vbH}" fill="#FFFDF5" opacity="0.22"/>`;

    return `
      <svg viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${wall.top1}"/>
            <stop offset="100%" stop-color="${wall.top2}"/>
          </linearGradient>
          <linearGradient id="kFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${floor.base1}"/>
            <stop offset="100%" stop-color="${floor.base2}"/>
          </linearGradient>
        </defs>

        <!-- Ściana i kafelki kuchenne -->
        <rect x="0" y="0" width="${vbW}" height="${tileAreaY}" fill="url(#kWallGrad)"/>
        <rect x="0" y="${tileAreaY}" width="${vbW}" height="${tileAreaH}" fill="${wall.wainscot}"/>
        <g stroke="${wall.stripe}" stroke-width="2" opacity="0.72">
          ${backsplashLines}
        </g>
        ${backsplashShines}
        <rect x="0" y="${tileAreaY - 5}" width="${vbW}" height="10" fill="${wall.trim}" stroke="${wall.trimEdge}" stroke-width="2"/>

        <!-- Okno kuchenne z ziołami na parapecie -->
        <g>
          <rect x="${winLeft}" y="${winTop}" width="${winW}" height="${winH}" rx="20" fill="${skyFill}" stroke="#D8C2B4" stroke-width="4.2"/>
          ${celestialMarkup}
          <line x1="${winCenterX}" y1="${winTop}" x2="${winCenterX}" y2="${winBottom}" stroke="#FFFDFB" stroke-width="4.5"/>
          <line x1="${winLeft}" y1="${winTop + 84}" x2="${winRight}" y2="${winTop + 84}" stroke="#FFFDFB" stroke-width="4.5"/>
          ${valanceScallops}
          <!-- Doniczka z bazylią i miętą -->
          <g transform="translate(${winCenterX - 46}, ${winBottom - 26})">
            <circle cx="8" cy="4" r="9" fill="#4ADE80" stroke="#22A858" stroke-width="1.8"/>
            <circle cx="20" cy="5" r="8" fill="#86EFAC" stroke="#22A858" stroke-width="1.8"/>
            <circle cx="14" cy="-1" r="8" fill="#22C55E" stroke="#168A44" stroke-width="1.8"/>
            <path d="M3 10 L25 10 L22 25 L6 25 Z" fill="#F4A261" stroke="#C87A3E" stroke-width="2" stroke-linejoin="round"/>
          </g>
          <g transform="translate(${winCenterX + 18}, ${winBottom - 26})">
            <circle cx="8" cy="5" r="8" fill="#6EE7B7" stroke="#22A858" stroke-width="1.8"/>
            <circle cx="19" cy="4" r="9" fill="#34D399" stroke="#168A44" stroke-width="1.8"/>
            <path d="M3 10 L25 10 L22 25 L6 25 Z" fill="#FFD1E1" stroke="#DC8CA6" stroke-width="2" stroke-linejoin="round"/>
          </g>
          <rect x="${winLeft - 14}" y="${winBottom - 3}" width="${winW + 28}" height="13" rx="6.5" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="2.4"/>
        </g>

        <!-- Wiszące szafki kuchenne z naczyniami i relingiem -->
        <g transform="translate(${cabX}, ${cabY})">
          <rect x="0" y="0" width="214" height="106" rx="16" fill="#FFFDF9" stroke="#D4BEA8" stroke-width="3"/>
          <!-- Lewe drzwiczki z szybką -->
          <rect x="10" y="10" width="92" height="86" rx="10" fill="#E6F6FF" stroke="#C9B39E" stroke-width="2.2"/>
          <line x1="12" y1="54" x2="100" y2="54" stroke="#D4BEA8" stroke-width="3"/>
          <!-- Stosik pastelowych talerzyków i miseczka -->
          <rect x="22" y="45" width="34" height="6" rx="3" fill="#FF9EB8"/>
          <rect x="24" y="39" width="30" height="6" rx="3" fill="#FFE082"/>
          <path d="M64 42 L88 42 L84 52 L68 52 Z" fill="#8CE3C3" stroke="#4DB892" stroke-width="1.6"/>
          <rect x="26" y="74" width="20" height="18" rx="5" fill="#C4B5FD"/>
          <rect x="56" y="74" width="20" height="18" rx="5" fill="#FFB3CB"/>
          <!-- Prawe drzwiczki z szybką -->
          <rect x="112" y="10" width="92" height="86" rx="10" fill="#E6F6FF" stroke="#C9B39E" stroke-width="2.2"/>
          <line x1="114" y1="54" x2="202" y2="54" stroke="#D4BEA8" stroke-width="3"/>
          <!-- Słoiczki i dzbanuszek -->
          <rect x="126" y="30" width="22" height="22" rx="6" fill="#FDE68A" stroke="#D9A026" stroke-width="1.6"/>
          <rect x="158" y="32" width="22" height="20" rx="6" fill="#FBCFE8" stroke="#DB8FA9" stroke-width="1.6"/>
          <circle cx="156" cy="80" r="12" fill="#93C5FD" stroke="#4A8ED6" stroke-width="1.8"/>
          <!-- Złote gałki -->
          <circle cx="95" cy="54" r="3.6" fill="#FFE066" stroke="#D9A026" stroke-width="1.5"/>
          <circle cx="119" cy="54" r="3.6" fill="#FFE066" stroke="#D9A026" stroke-width="1.5"/>

          <!-- Reling pod szafką z chochlą, łopatką i rękawicą kuchenną -->
          <line x1="18" y1="118" x2="196" y2="118" stroke="#C49A76" stroke-width="4" stroke-linecap="round"/>
          <line x1="46" y1="118" x2="46" y2="148" stroke="#B07D50" stroke-width="3" stroke-linecap="round"/>
          <circle cx="46" cy="152" r="7" fill="#E8BE96" stroke="#B07D50" stroke-width="2"/>
          <line x1="88" y1="118" x2="88" y2="146" stroke="#9CA3AF" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M80 146 A8 7 0 0 0 96 146 Z" fill="#D1D5DB" stroke="#6B7280" stroke-width="1.8"/>
          <!-- Różowa rękawica kuchenna -->
          <path d="M144 120 L164 120 L166 146 A11 11 0 0 1 144 146 L144 138 Q136 138 137 131 Q138 126 144 129 Z"
                fill="#FF85A2" stroke="#D94A6E" stroke-width="2" stroke-linejoin="round"/>
        </g>

        <!-- Zegar ścienny z wahadełkiem -->
        <g transform="translate(${clockX}, ${clockY})">
          <line x1="0" y1="26" x2="0" y2="54" stroke="#C49A76" stroke-width="2.6"/>
          <circle cx="0" cy="56" r="7" fill="#FFE066" stroke="#D9A026" stroke-width="2"/>
          <circle cx="0" cy="0" r="32" fill="#FFE082" stroke="#D99F2B" stroke-width="2.8"/>
          <circle cx="0" cy="0" r="24" fill="#FFFDFB" stroke="#E6D5C8" stroke-width="2"/>
          <line x1="0" y1="0" x2="0" y2="-13" stroke="#5A4038" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="11" y2="5" stroke="#FF7597" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="3" fill="#5A4038"/>
        </g>

        <!-- Listwa przypodłogowa -->
        <rect x="0" y="${trimY}" width="${vbW}" height="${trimH}" fill="${wall.trim}" stroke="${wall.trimEdge}" stroke-width="2.4"/>

        <!-- Kafelkowa podłoga kuchenna -->
        <rect x="0" y="${floorY}" width="${vbW}" height="${vbH - floorY}" fill="url(#kFloorGrad)"/>
        ${floorTilesMarkup}
        <line x1="0" y1="${floorY}" x2="${vbW}" y2="${floorY}" stroke="#C49A76" stroke-width="2.4"/>
        <g stroke="${floor.plank}" stroke-width="2" opacity="0.55">
          ${floorGridLines}
        </g>

        ${sunbeamMarkup}
      </svg>
    `;
  }

  // ---------------- TŁO 3: SALON ----------------
  function renderLivingBackdrop(wallId, floorId, isDim, stageW, stageH, sceneScale) {
    const { wall, floor } = getWallAndFloor(wallId, floorId);

    const safeScale = sceneScale && sceneScale > 0 ? sceneScale : 1;
    const vbW = Math.max(960, Math.round((stageW || 1280) / safeScale));
    const vbH = Math.max(540, Math.round((stageH || 720) / safeScale));

    const floorY = Math.max(340, Math.round(vbH * 0.56));
    const trimH = 16;
    const trimY = floorY - trimH;
    const panelAreaH = Math.min(134, Math.round(floorY * 0.32));
    const panelAreaY = trimY - panelAreaH;

    // Sztukateria ramkowa na dolnej ścianie salonu
    let panelFrames = "";
    const frameStep = 148;
    for (let x = 28; x < vbW - 100; x += frameStep) {
      panelFrames += `
        <rect x="${x}" y="${panelAreaY + 16}" width="${frameStep - 26}" height="${panelAreaH - 30}" rx="8"
              fill="rgba(255, 253, 251, 0.24)" stroke="${wall.stripe}" stroke-width="2.2"/>
      `;
    }

    // Duże okno tarasowe z widokiem na ogród po lewej stronie
    const winCenterX = Math.max(232, Math.round(vbW * 0.21));
    const winW = 196;
    const winBottom = trimY - 6;
    const winTop = Math.max(40, winBottom - 290);
    const winH = winBottom - winTop;
    const winLeft = winCenterX - winW / 2;
    const winRight = winCenterX + winW / 2;

    const skyFill = isDim ? "#252147" : "#C8ECFF";
    const hillBack = isDim ? "#1F3B4D" : "#86EFAC";
    const hillFront = isDim ? "#18303B" : "#4ADE80";

    const gardenSkyMarkup = isDim
      ? `
        <circle cx="${winCenterX + 46}" cy="${winTop + 56}" r="20" fill="#FEF08A"/>
        <circle cx="${winCenterX + 55}" cy="${winTop + 49}" r="16" fill="${skyFill}"/>
        <circle cx="${winCenterX - 48}" cy="${winTop + 48}" r="2.6" fill="#FEF9C3"/>
        <circle cx="${winCenterX - 10}" cy="${winTop + 76}" r="2.2" fill="#FEF9C3"/>
        <circle cx="${winCenterX + 20}" cy="${winTop + 104}" r="2" fill="#FEF9C3"/>
      `
      : `
        <circle cx="${winCenterX + 48}" cy="${winTop + 54}" r="21" fill="#FFE066" opacity="0.95"/>
        <ellipse cx="${winCenterX - 38}" cy="${winTop + 74}" rx="28" ry="12" fill="#FFFFFF" opacity="0.92"/>
        <ellipse cx="${winCenterX - 18}" cy="${winTop + 70}" rx="18" ry="10" fill="#FFFFFF" opacity="0.92"/>
      `;

    // Girlanda z pastelowych trójkątnych proporczyków
    const garLeft = Math.round(vbW * 0.39);
    const garRight = Math.round(vbW * 0.67);
    const garMid = Math.round((garLeft + garRight) * 0.5);
    const garTopY = Math.max(16, winTop - 22);
    const garSagY = garTopY + 52;
    const pennantColors = ["#FF9EB8", "#FFE082", "#8CE3C3", "#C4B5FD", "#93C5FD", "#FFB3CB", "#FDE68A"];
    let pennantsMarkup = "";
    const pCount = 7;
    for (let i = 0; i < pCount; i++) {
      const t = (i + 0.5) / pCount;
      const px = Math.round(garLeft + (garRight - garLeft) * t);
      const py = Math.round((1 - t) * (1 - t) * garTopY + 2 * (1 - t) * t * garSagY + t * t * garTopY);
      const col = pennantColors[i % pennantColors.length];
      pennantsMarkup += `<polygon points="${px - 12},${py} ${px + 12},${py} ${px},${py + 24}" fill="${col}" stroke="rgba(90,64,56,0.2)" stroke-width="1.6" stroke-linejoin="round"/>`;
    }

    // Półki z książkami i bluszczem oraz lustro-słoneczko w salonie
    const shelfX = Math.round(vbW * 0.43);
    const shelfY = Math.max(82, panelAreaY - 146);
    const mirrorX = Math.round(vbW * 0.69);
    const mirrorY = shelfY + 54;

    // Parkiet salonowy (jodełka / rytmiczne klepki bez rozciągania)
    let parquetLines = "";
    const plankStep = 48;
    let rowIdx = 0;
    for (let py = floorY + plankStep; py < vbH + plankStep; py += plankStep) {
      if (py < vbH) {
        parquetLines += `<line x1="0" y1="${py}" x2="${vbW}" y2="${py}"/>`;
      }
      const prevY = py - plankStep;
      const endY = Math.min(vbH, py);
      const offset = (rowIdx % 2) * 110 + 95;
      for (let jx = offset; jx < vbW - 40; jx += 220) {
        const slant = rowIdx % 2 === 0 ? -22 : 22;
        parquetLines += `<line x1="${jx}" y1="${prevY}" x2="${jx + slant}" y2="${endY}"/>`;
      }
      rowIdx++;
    }

    const sunbeamMarkup = isDim
      ? ""
      : `<polygon points="${winLeft},${floorY} ${winRight},${floorY} ${winRight + 135},${vbH} ${Math.max(18, winLeft - 50)},${vbH}" fill="#FFFDF5" opacity="0.23"/>`;

    let sunRays = "";
    for (let deg = 0; deg < 360; deg += 30) {
      sunRays += `<line x1="0" y1="-34" x2="0" y2="-44" stroke="#E0A838" stroke-width="3" stroke-linecap="round" transform="rotate(${deg})"/>`;
    }

    return `
      <svg viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${wall.top1}"/>
            <stop offset="100%" stop-color="${wall.top2}"/>
          </linearGradient>
          <linearGradient id="lFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${floor.base1}"/>
            <stop offset="100%" stop-color="${floor.base2}"/>
          </linearGradient>
          <clipPath id="terraceWinClip">
            <rect x="${winLeft}" y="${winTop}" width="${winW}" height="${winH}" rx="22"/>
          </clipPath>
        </defs>

        <!-- Ściana i elegancka sztukateria salonu -->
        <rect x="0" y="0" width="${vbW}" height="${panelAreaY}" fill="url(#lWallGrad)"/>
        <rect x="0" y="${panelAreaY}" width="${vbW}" height="${panelAreaH}" fill="${wall.wainscot}"/>
        ${panelFrames}
        <rect x="0" y="${panelAreaY - 5}" width="${vbW}" height="10" fill="${wall.trim}" stroke="${wall.trimEdge}" stroke-width="2"/>

        <!-- Girlanda z proporczyków -->
        <path d="M${garLeft} ${garTopY} Q${garMid} ${garSagY} ${garRight} ${garTopY}" fill="none" stroke="#9C7E74" stroke-width="2.2"/>
        ${pennantsMarkup}

        <!-- Wysokie okno tarasowe z widokiem na ogród -->
        <g>
          <g clip-path="url(#terraceWinClip)">
            <rect x="${winLeft}" y="${winTop}" width="${winW}" height="${winH}" fill="${skyFill}"/>
            ${gardenSkyMarkup}
            <ellipse cx="${winLeft + 60}" cy="${winBottom - 16}" rx="95" ry="52" fill="${hillBack}"/>
            <ellipse cx="${winRight - 40}" cy="${winBottom - 6}" rx="110" ry="56" fill="${hillFront}"/>
            <circle cx="${winLeft + 44}" cy="${winBottom - 36}" r="18" fill="${isDim ? "#264E36" : "#22C55E"}"/>
            <circle cx="${winLeft + 49}" cy="${winBottom - 40}" r="3.5" fill="#FF85A2"/>
            <circle cx="${winLeft + 37}" cy="${winBottom - 31}" r="3" fill="#FFE082"/>
          </g>
          <rect x="${winLeft}" y="${winTop}" width="${winW}" height="${winH}" rx="22" fill="none" stroke="#FFFDFB" stroke-width="6"/>
          <rect x="${winLeft}" y="${winTop}" width="${winW}" height="${winH}" rx="22" fill="none" stroke="#D8C2B4" stroke-width="2.5"/>
          <line x1="${winCenterX}" y1="${winTop}" x2="${winCenterX}" y2="${winBottom}" stroke="#FFFDFB" stroke-width="5"/>
          <line x1="${winLeft}" y1="${winTop + Math.round(winH * 0.45)}" x2="${winRight}" y2="${winTop + Math.round(winH * 0.45)}" stroke="#FFFDFB" stroke-width="4.5"/>
          <!-- Zasłony tarasowe spięte złotymi opaskami -->
          <path d="M${winLeft - 14} ${winTop - 4} L${winLeft + 30} ${winTop - 4} Q${winLeft + 14} ${winTop + winH * 0.52} ${winLeft + 26} ${winBottom + 2} L${winLeft - 18} ${winBottom + 2} Q${winLeft - 4} ${winTop + winH * 0.52} ${winLeft - 14} ${winTop - 4} Z"
                fill="#B8F2DC" stroke="#6AC7A6" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M${winRight + 14} ${winTop - 4} L${winRight - 30} ${winTop - 4} Q${winRight - 14} ${winTop + winH * 0.52} ${winRight - 26} ${winBottom + 2} L${winRight + 18} ${winBottom + 2} Q${winRight + 4} ${winTop + winH * 0.52} ${winRight + 14} ${winTop - 4} Z"
                fill="#B8F2DC" stroke="#6AC7A6" stroke-width="2.3" stroke-linejoin="round"/>
          <rect x="${winLeft - 14}" y="${winTop + Math.round(winH * 0.56)}" width="34" height="7" rx="3.5" fill="#FFE066" stroke="#D9A026" stroke-width="1.6"/>
          <rect x="${winRight - 20}" y="${winTop + Math.round(winH * 0.56)}" width="34" height="7" rx="3.5" fill="#FFE066" stroke="#D9A026" stroke-width="1.6"/>
          <line x1="${winLeft - 22}" y1="${winTop - 5}" x2="${winRight + 22}" y2="${winTop - 5}" stroke="#C49A76" stroke-width="4.5" stroke-linecap="round"/>
        </g>

        <!-- Wiszące półki z książkami i bluszczem -->
        <g transform="translate(${shelfX}, ${shelfY})">
          <!-- Górna półka -->
          <rect x="0" y="38" width="184" height="11" rx="5.5" fill="#E6BE96" stroke="#B58458" stroke-width="2.2"/>
          <rect x="16" y="4" width="13" height="34" rx="3" fill="#FF85A2" stroke="#D94A6E" stroke-width="1.8"/>
          <rect x="31" y="8" width="12" height="30" rx="3" fill="#FFE066" stroke="#D9A026" stroke-width="1.8"/>
          <rect x="45" y="2" width="14" height="36" rx="3" fill="#93C5FD" stroke="#4A8ED6" stroke-width="1.8"/>
          <rect x="65" y="6" width="12" height="32" rx="3" transform="rotate(-12 65 38)" fill="#C4B5FD" stroke="#8B72E0" stroke-width="1.8"/>
          <!-- Doniczka ze zwisającym bluszczem -->
          <rect x="134" y="14" width="28" height="24" rx="6" fill="#FFFDFB" stroke="#D2BCAE" stroke-width="2"/>
          <circle cx="142" cy="12" r="8" fill="#4ADE80" stroke="#22A858" stroke-width="1.8"/>
          <circle cx="154" cy="13" r="7" fill="#86EFAC" stroke="#22A858" stroke-width="1.8"/>
          <path d="M156 26 Q168 38 162 56 Q158 68 166 76" fill="none" stroke="#22A858" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="163" cy="44" r="4.5" fill="#4ADE80"/>
          <circle cx="160" cy="60" r="4.5" fill="#86EFAC"/>
          <circle cx="165" cy="74" r="4" fill="#4ADE80"/>

          <!-- Dolna półka z ramką i wazonikiem -->
          <rect x="20" y="102" width="164" height="11" rx="5.5" fill="#E6BE96" stroke="#B58458" stroke-width="2.2"/>
          <rect x="36" y="68" width="32" height="34" rx="6" fill="#FFFDFB" stroke="#D8C2B4" stroke-width="2.2"/>
          <circle cx="52" cy="85" r="8" fill="#FFE082"/>
          <circle cx="49" cy="83" r="1.4" fill="#5A4038"/>
          <circle cx="55" cy="83" r="1.4" fill="#5A4038"/>
          <path d="M98 76 Q92 88 96 102 L114 102 Q118 88 112 76 Z" fill="#FFB3CB" stroke="#D96A8A" stroke-width="1.8"/>
          <circle cx="105" cy="68" r="6" fill="#FEF08A" stroke="#EAB308" stroke-width="1.5"/>
        </g>

        <!-- Okrągłe lustro-słoneczko -->
        <g transform="translate(${mirrorX}, ${mirrorY})">
          ${sunRays}
          <circle cx="0" cy="0" r="31" fill="#FFE082" stroke="#D9A026" stroke-width="2.4"/>
          <circle cx="0" cy="0" r="23" fill="#E6F6FF" stroke="#B8D8EE" stroke-width="2"/>
          <line x1="-11" y1="-8" x2="6" y2="-16" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.88"/>
          <line x1="-13" y1="2" x2="12" y2="-10" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
        </g>

        <!-- Listwa przypodłogowa -->
        <rect x="0" y="${trimY}" width="${vbW}" height="${trimH}" fill="${wall.trim}" stroke="${wall.trimEdge}" stroke-width="2.4"/>

        <!-- Parkiet salonowy -->
        <rect x="0" y="${floorY}" width="${vbW}" height="${vbH - floorY}" fill="url(#lFloorGrad)"/>
        <line x1="0" y1="${floorY}" x2="${vbW}" y2="${floorY}" stroke="#C49A76" stroke-width="2.4"/>
        <g stroke="${floor.plank}" stroke-width="2.2" opacity="0.6">
          ${parquetLines}
        </g>

        ${sunbeamMarkup}
      </svg>
    `;
  }

  function renderRoomBackdropById(roomId, wallId, floorId, isDim, stageW, stageH, sceneScale) {
    if (roomId === "kitchen") {
      return renderKitchenBackdrop(wallId, floorId, isDim, stageW, stageH, sceneScale);
    }
    if (roomId === "living") {
      return renderLivingBackdrop(wallId, floorId, isDim, stageW, stageH, sceneScale);
    }
    return Assets.renderRoomBackdrop(wallId, floorId, isDim, stageW, stageH, sceneScale);
  }

  // Domyślne układy mebli i drobiazgów każdego pokoju (bez Zosi, Mai i Kotka, którzy wędrują między pokojami)
  function getDefaultLayoutForRoom(roomId) {
    if (roomId === "kitchen") {
      return [
        { type: "rug", relX: 0.50, relY: 0.71, meta: {} },
        { type: "chair", relX: 0.34, relY: 0.62, meta: {} },
        { type: "chair", relX: 0.66, relY: 0.62, meta: {} },
        { type: "radio", relX: 0.13, relY: 0.64, meta: {} },
        { type: "plant", relX: 0.90, relY: 0.65, meta: { isBlooming: true } },
        { type: "apple", relX: 0.43, relY: 0.71, meta: {} },
        { type: "cupcake_pink", relX: 0.50, relY: 0.72, meta: {} },
        { type: "cupcake_berry", relX: 0.57, relY: 0.71, meta: {} },
        { type: "mug_pink", relX: 0.35, relY: 0.73, meta: {} },
        { type: "mug_mint", relX: 0.65, relY: 0.73, meta: {} },
        { type: "watering_can", relX: 0.80, relY: 0.71, meta: {} }
      ];
    }

    if (roomId === "living") {
      return [
        { type: "rug", relX: 0.50, relY: 0.70, meta: {} },
        { type: "chair", relX: 0.33, relY: 0.62, meta: {} },
        { type: "chair", relX: 0.67, relY: 0.62, meta: {} },
        { type: "lamp", relX: 0.89, relY: 0.53, meta: { isOn: false } },
        { type: "radio", relX: 0.14, relY: 0.63, meta: {} },
        { type: "pillow_mint", relX: 0.33, relY: 0.59, meta: {} },
        { type: "pillow_gold", relX: 0.67, relY: 0.59, meta: {} },
        { type: "bear", relX: 0.45, relY: 0.69, meta: {} },
        { type: "ball", relX: 0.57, relY: 0.72, meta: {} },
        { type: "camera_toy", relX: 0.77, relY: 0.71, meta: {} },
        { type: "disc_lullaby", relX: 0.23, relY: 0.72, meta: {} },
        { type: "plant", relX: 0.94, relY: 0.68, meta: { isBlooming: false } }
      ];
    }

    // Domyślnie: SYPIALNIA (bedroom)
    return [
      { type: "rug", relX: 0.52, relY: 0.69, meta: {} },
      { type: "wardrobe_cabinet", relX: 0.08, relY: 0.49, meta: { isOpen: false } },
      { type: "bed", relX: 0.27, relY: 0.55, meta: {} },
      { type: "vanity", relX: 0.80, relY: 0.51, meta: {} },
      { type: "chair", relX: 0.72, relY: 0.63, meta: {} },
      { type: "radio", relX: 0.83, relY: 0.45, meta: {} },
      { type: "lamp", relX: 0.92, relY: 0.52, meta: { isOn: false } },
      { type: "book", relX: 0.48, relY: 0.73, meta: { isOpen: false } },
      { type: "disc_dance", relX: 0.82, relY: 0.72, meta: {} },
      { type: "gift", relX: 0.17, relY: 0.70, meta: {} },
      { type: "apple", relX: 0.37, relY: 0.72, meta: {} },
      { type: "plant", relX: 0.94, relY: 0.67, meta: { isBlooming: false } }
    ];
  }

  ns.Rooms = {
    ROOM_ORDER,
    ROOM_CONFIGS,
    ROOM_ICONS,
    renderRoomBackdropById,
    getDefaultLayoutForRoom
  };
})(window.TocaDomek);
