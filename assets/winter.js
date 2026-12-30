/*
 * Decorative winter layer: snow, a passing steam train with a driver, a
 * snowman that gets knocked apart and rebuilt by kids, a cat under a fir tree
 * and Santa flying behind the cards throwing gifts.
 *
 * Purely visual: this script never touches the API, stored settings, service
 * cards or uploads. Every node it creates is pointer-events: none.
 */
(function () {
  'use strict';

  if (window.__shomeWinterLoaded) {
    return;
  }
  window.__shomeWinterLoaded = true;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isLoginPage = document.body.classList.contains('login-page');
  var WINTER_STORAGE_KEY = 'shome_winter_theme';
  var storedWinter = null;
  try {
    storedWinter = window.localStorage.getItem(WINTER_STORAGE_KEY);
  } catch (error) {
    storedWinter = null;
  }
  var winterEnabled = storedWinter !== '0';
  document.body.classList.toggle('winter-theme', winterEnabled);

  /* ------------------------------------------------------------------ */
  /* Snow canvas                                                         */
  /* ------------------------------------------------------------------ */

  var canvas = document.createElement('canvas');
  canvas.className = 'winter-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var flakes = [];
  var width = 0;
  var height = 0;
  var dpr = 1;

  function makeFlake(randomY) {
    var depth = 0.45 + Math.random() * 0.85;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12,
      r: (1 + Math.random() * 2.7) * depth,
      depth: depth,
      vy: (18 + Math.random() * 42) * depth,
      vx: (-8 + Math.random() * 16) * depth,
      sway: 8 + Math.random() * 26,
      swaySpeed: 0.35 + Math.random() * 0.85,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.55
    };
  }

  function resizeSnow() {
    width = window.innerWidth || 1;
    height = window.innerHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    var count = Math.min(170, Math.max(45, Math.round((width * height) / 13500)));
    flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push(makeFlake(true));
    }
    if (reduceMotion) {
      drawSnow(0, 0);
    }
  }

  function drawSnow(dt, time) {
    if (!ctx) {
      return;
    }
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (!reduceMotion) {
        f.y += f.vy * dt;
        f.x += f.vx * dt;
        if (f.y > height + 12) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x < -30) {
          f.x = width + 20;
        } else if (f.x > width + 30) {
          f.x = -20;
        }
      }
      var drift = reduceMotion ? 0 : Math.sin(time * f.swaySpeed + f.phase) * f.sway;
      var drawX = f.x + drift;
      ctx.beginPath();
      ctx.globalAlpha = f.opacity;
      ctx.fillStyle = '#f4fbff';
      ctx.arc(drawX, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------ */
  /* Small SVG builders                                                  */
  /* ------------------------------------------------------------------ */

  function treeSvg(cls, color) {
    return [
      '<svg class="winter-tree ' + cls + '" viewBox="0 0 110 150" aria-hidden="true">',
      '  <path d="M55 12 L92 62 H73 L101 104 H80 L108 142 H2 L30 104 H9 L37 62 H18 Z" fill="' + color + '"/>',
      '  <path d="M55 12 L70 33 Q55 27 40 33 Z" fill="#f1f9ff" opacity=".92"/>',
      '  <path d="M37 62 H73 Q60 54 45 59 Q40 60 37 62 Z" fill="#f1f9ff" opacity=".88"/>',
      '  <path d="M30 104 H80 Q66 95 52 99 Q40 101 30 104 Z" fill="#f1f9ff" opacity=".85"/>',
      '  <rect x="50" y="132" width="10" height="18" rx="3" fill="#3b2a20"/>',
      '</svg>'
    ].join('');
  }

  function kidSvg(cls, coat, hat, scarf) {
    return [
      '<svg class="winter-builder ' + cls + '" viewBox="0 0 64 112" aria-hidden="true">',
      '  <ellipse cx="32" cy="106" rx="18" ry="4" fill="#06182b" opacity=".35"/>',
      '  <path class="kid-arm-left" d="M20 58 Q8 64 10 77" fill="none" stroke="' + coat + '" stroke-width="8" stroke-linecap="round"/>',
      '  <path class="kid-arm-right" d="M44 58 Q56 64 54 77" fill="none" stroke="' + coat + '" stroke-width="8" stroke-linecap="round"/>',
      '  <rect x="21" y="79" width="8" height="23" rx="4" fill="#24384f"/>',
      '  <rect x="35" y="79" width="8" height="23" rx="4" fill="#24384f"/>',
      '  <rect x="18" y="97" width="13" height="8" rx="4" fill="#1a2b3d"/>',
      '  <rect x="33" y="97" width="13" height="8" rx="4" fill="#1a2b3d"/>',
      '  <rect x="14" y="48" width="36" height="37" rx="14" fill="' + coat + '" stroke="#e8f4ff" stroke-opacity=".35" stroke-width="1.5"/>',
      '  <rect x="16" y="44" width="32" height="8" rx="4" fill="' + scarf + '"/>',
      '  <path d="M40 49 Q46 58 43 68 L37 65 Q39 58 35 51 Z" fill="' + scarf + '"/>',
      '  <circle cx="32" cy="30" r="17" fill="#f6d7bd"/>',
      '  <path d="M15 27 Q17 8 32 8 Q47 8 49 27 Z" fill="' + hat + '"/>',
      '  <rect x="13" y="23" width="38" height="7" rx="3.5" fill="#f4fbff"/>',
      '  <circle cx="32" cy="5" r="5" fill="#f4fbff"/>',
      '  <circle cx="26" cy="32" r="2" fill="#1a2c3e"/>',
      '  <circle cx="38" cy="32" r="2" fill="#1a2c3e"/>',
      '  <path d="M27 39 Q32 43 37 39" fill="none" stroke="#b46a5a" stroke-width="1.8" stroke-linecap="round"/>',
      '</svg>'
    ].join('');
  }

  function santaSvg() {
    return [
      '<svg class="winter-santa__svg" viewBox="0 0 460 190" aria-hidden="true">',
      '  <defs>',
      '    <linearGradient id="santaCoat" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#e04a4a"/><stop offset="100%" stop-color="#a62d2d"/>',
      '    </linearGradient>',
      '    <linearGradient id="sleighBody" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#d84949"/><stop offset="100%" stop-color="#9f2c2c"/>',
      '    </linearGradient>',
      '    <linearGradient id="santaSack" x1="0" y1="0" x2="1" y2="1">',
      '      <stop offset="0%" stop-color="#a06a40"/><stop offset="100%" stop-color="#70472a"/>',
      '    </linearGradient>',
      '  </defs>',
      '  <path d="M150 110 Q226 90 292 100 Q326 104 362 96" fill="none" stroke="#f2c76b" stroke-width="2.5" stroke-linecap="round"/>',
      '  <g class="santa-reindeer santa-reindeer--back">',
      '    <path d="M252 106 Q236 114 226 128 M260 107 Q244 108 236 120 M294 106 Q312 110 324 124 M300 103 Q318 104 330 116" fill="none" stroke="#6f4328" stroke-width="6" stroke-linecap="round"/>',
      '    <ellipse cx="276" cy="93" rx="27" ry="17" fill="#7d4c2d"/>',
      '    <path d="M292 88 Q302 70 318 68 L329 76 Q321 92 304 103 Z" fill="#7d4c2d"/>',
      '    <ellipse cx="329" cy="75" rx="13" ry="9" fill="#8a5532"/>',
      '    <path d="M320 68 Q311 51 319 45 M323 67 Q332 53 340 56" fill="none" stroke="#59351f" stroke-width="3" stroke-linecap="round"/>',
      '    <circle cx="341" cy="75" r="3" fill="#3b2618"/>',
      '    <path d="M250 96 Q238 86 230 94" fill="none" stroke="#7d4c2d" stroke-width="4" stroke-linecap="round"/>',
      '  </g>',
      '  <g class="santa-reindeer santa-reindeer--front">',
      '    <path d="M344 104 Q328 112 318 126 M352 105 Q336 106 328 118 M388 104 Q408 108 420 122 M394 101 Q414 102 428 114" fill="none" stroke="#8a5532" stroke-width="6" stroke-linecap="round"/>',
      '    <ellipse cx="368" cy="91" rx="30" ry="18" fill="#96603a"/>',
      '    <path d="M386 86 Q396 68 414 66 L426 74 Q418 92 400 103 Z" fill="#96603a"/>',
      '    <ellipse cx="425" cy="73" rx="14" ry="10" fill="#a56b43"/>',
      '    <path d="M414 66 Q404 48 414 42 M418 65 Q428 50 437 54 M425 66 Q436 56 445 61" fill="none" stroke="#6b4027" stroke-width="3" stroke-linecap="round"/>',
      '    <circle cx="439" cy="74" r="4.5" fill="#d94b4b"/>',
      '    <circle cx="431" cy="69" r="1.8" fill="#2b1a10"/>',
      '    <path d="M338 94 Q324 82 316 90" fill="none" stroke="#96603a" stroke-width="4" stroke-linecap="round"/>',
      '    <path d="M356 98 Q382 96 406 88" fill="none" stroke="#c43d3d" stroke-width="3" stroke-dasharray="7 5"/>',
      '  </g>',
      '  <path d="M22 156 Q94 173 176 152 Q191 147 184 130" fill="none" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>',
      '  <path d="M32 149 Q96 160 167 146" fill="none" stroke="#b9842e" stroke-width="2"/>',
      '  <path d="M36 112 Q42 144 112 146 L166 146 Q176 128 158 112 Z" fill="url(#sleighBody)" stroke="#f0c35a" stroke-width="2.5" stroke-linejoin="round"/>',
      '  <path d="M40 122 Q98 132 172 122" fill="none" stroke="#f0c35a" stroke-width="3" opacity=".85"/>',
      '  <path d="M42 116 Q29 102 46 92 Q66 84 84 98 Q90 108 78 120 Z" fill="url(#santaSack)" stroke="#5e3a22" stroke-width="2"/>',
      '  <rect x="47" y="93" width="16" height="14" rx="2" fill="#3fa06f" transform="rotate(-12 55 100)"/>',
      '  <rect x="63" y="91" width="14" height="12" rx="2" fill="#d8a33e" transform="rotate(10 70 97)"/>',
      '  <path d="M98 99 Q111 86 130 94 Q139 108 133 132 L100 132 Q91 114 98 99 Z" fill="url(#santaCoat)" stroke="#f4dca6" stroke-width="2"/>',
      '  <path d="M98 100 Q112 106 132 98 M100 130 H134 V138 Q118 143 99 137 Z" fill="#f8f5ef"/>',
      '  <rect x="102" y="111" width="29" height="7" rx="2" fill="#2a2d33"/>',
      '  <rect x="115" y="110" width="7" height="9" rx="1.5" fill="#f0c35a"/>',
      '  <circle cx="119" cy="76" r="15" fill="#f4c7a5"/>',
      '  <path d="M105 78 Q106 102 123 103 Q137 97 134 78 Q130 89 120 89 Q111 89 105 78 Z" fill="#f8f8f8"/>',
      '  <circle cx="124" cy="75" r="1.8" fill="#24303c"/>',
      '  <circle cx="114" cy="75" r="1.8" fill="#24303c"/>',
      '  <circle cx="120" cy="80" r="2.3" fill="#e8a08f"/>',
      '  <path d="M103 67 Q109 46 129 48 Q140 58 136 70 Z" fill="url(#santaCoat)"/>',
      '  <rect x="100" y="64" width="38" height="8" rx="4" fill="#f8f8f8"/>',
      '  <circle cx="134" cy="50" r="5" fill="#f8f8f8"/>',
      '  <path d="M130 101 Q150 96 160 109" fill="none" stroke="#c43d3d" stroke-width="10" stroke-linecap="round"/>',
      '  <circle cx="162" cy="110" r="5" fill="#f4c7a5"/>',
      '</svg>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Winter scene markup                                                 */
  /* ------------------------------------------------------------------ */

  var scene = document.createElement('div');
  scene.className = 'winter-scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = [
    '<div class="winter-trees">',
    treeSvg('winter-tree--1', '#15344d'),
    treeSvg('winter-tree--2', '#193c57'),
    treeSvg('winter-tree--3', '#173650'),
    treeSvg('winter-tree--4', '#183a54'),
    treeSvg('winter-tree--5', '#15354e'),
    treeSvg('winter-tree--6', '#1a3e5a'),
    '</div>',
    '<div class="winter-cat" data-winter-cat>',
    '  <svg class="winter-cat__svg" viewBox="0 0 96 84" aria-hidden="true">',
    '    <g transform="translate(96 0) scale(-1 1)">',
    '      <ellipse cx="48" cy="78" rx="27" ry="4" fill="#06182b" opacity=".3"/>',
    '      <g class="cat-tail">',
    '        <path d="M22 54 Q4 46 6 22 Q11 38 28 45 Z" fill="#d08a47" stroke="#9d5f2d" stroke-width="1.5"/>',
    '      </g>',
    '      <g class="cat-leg cat-leg--back-far">',
    '        <path d="M29 64 L27 75 Q26 78 30 78 L34 78 Q36 78 35 75 L34 64 Z" fill="#b97238" stroke="#8f5428" stroke-width="1.3"/>',
    '      </g>',
    '      <g class="cat-leg cat-leg--front-far">',
    '        <path d="M60 64 L61 75 Q61 78 65 78 L68 78 Q70 78 69 75 L67 64 Z" fill="#b97238" stroke="#8f5428" stroke-width="1.3"/>',
    '      </g>',
    '      <g class="cat-leg cat-leg--back-near">',
    '        <path d="M35 64 L34 76 Q33 79 37 79 L41 79 Q43 79 42 76 L41 64 Z" fill="#d99653" stroke="#9d5f2d" stroke-width="1.4"/>',
    '      </g>',
    '      <g class="cat-leg cat-leg--front-near">',
    '        <path d="M67 62 L68 75 Q68 79 72 79 L76 79 Q78 79 77 75 L74 62 Z" fill="#d99653" stroke="#9d5f2d" stroke-width="1.4"/>',
    '      </g>',
    '      <ellipse cx="46" cy="56" rx="26" ry="15" fill="#d99653" stroke="#9d5f2d" stroke-width="1.5"/>',
    '      <path d="M36 47 L46 46 M38 54 L49 53 M40 61 L48 60" stroke="#b87438" stroke-width="2.5" stroke-linecap="round"/>',
    '      <circle cx="71" cy="39" r="14" fill="#e0a15f" stroke="#9d5f2d" stroke-width="1.5"/>',
    '      <path d="M60 29 L62 15 L70 26 Z M74 26 L82 15 L83 30 Z" fill="#d99653" stroke="#9d5f2d" stroke-width="1.5" stroke-linejoin="round"/>',
    '      <path d="M62 27 L63 20 L67 26 Z M76 26 L80 20 L81 28 Z" fill="#f5cfa7"/>',
    '      <circle cx="77" cy="38" r="1.9" fill="#26313d"/>',
    '      <circle cx="84" cy="43" r="2" fill="#c9786b"/>',
    '      <path d="M78 48 Q82 50 85 47" fill="none" stroke="#7c4a2a" stroke-width="1.4" stroke-linecap="round"/>',
    '      <path d="M82 43 L92 40 M82 45 L93 46 M72 45 L62 48 M73 47 L63 54" stroke="#f4e3c8" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>',
    '      <path class="winter-cat__stream" d="M22 60 Q12 60 5 68" fill="none" stroke="#ffd84d" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="5 3"/>',
    '      <path class="winter-cat__stream" d="M22 65 Q14 69 8 71" fill="none" stroke="#ffd84d" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 4"/>',
    '    </g>',
    '  </svg>',
    '</div>',
    '<span class="winter-puddle" data-winter-puddle></span>',
    '<div class="winter-drift winter-drift--back"></div>',
    '<div class="winter-track">',
    '  <div class="winter-track__sleepers"></div>',
    '  <div class="winter-track__rail winter-track__rail--back"></div>',
    '  <div class="winter-track__rail winter-track__rail--near"></div>',
    '</div>',
    '<div class="winter-snowman" data-winter-snowman>',
    '  <svg class="winter-snowman__svg" viewBox="0 0 130 170" aria-hidden="true">',
    '    <defs>',
    '      <radialGradient id="wSnowBody" cx="35%" cy="28%" r="80%">',
    '        <stop offset="0%" stop-color="#ffffff"/>',
    '        <stop offset="70%" stop-color="#eef7ff"/>',
    '        <stop offset="100%" stop-color="#c9dff5"/>',
    '      </radialGradient>',
    '    </defs>',
    '    <g class="snowman__part snowman__part--base">',
    '      <ellipse cx="65" cy="163" rx="46" ry="7" fill="#e9f5ff" opacity=".92"/>',
    '      <ellipse cx="65" cy="160" rx="36" ry="5" fill="#c3dcf4" opacity=".55"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--arm-left">',
    '      <path d="M40 92 L12 74 M20 79 L11 68 M19 78 L17 89" fill="none" stroke="#5b3a24" stroke-width="4" stroke-linecap="round"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--arm-right">',
    '      <path d="M90 92 L118 78 M108 82 L119 72 M110 83 L114 94" fill="none" stroke="#5b3a24" stroke-width="4" stroke-linecap="round"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--body">',
    '      <circle cx="65" cy="129" r="35" fill="url(#wSnowBody)" stroke="#bfd8f0" stroke-width="2"/>',
    '      <path d="M38 141 Q65 154 92 141" fill="none" stroke="#d7eafc" stroke-width="3" opacity=".8"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--middle">',
    '      <circle cx="65" cy="90" r="26" fill="url(#wSnowBody)" stroke="#bfd8f0" stroke-width="2"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--button snowman__part--button-1">',
    '      <circle cx="65" cy="84" r="3" fill="#20364c"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--button snowman__part--button-2">',
    '      <circle cx="65" cy="98" r="3" fill="#20364c"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--button snowman__part--button-3">',
    '      <circle cx="65" cy="118" r="3.2" fill="#20364c"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--button snowman__part--button-4">',
    '      <circle cx="65" cy="133" r="3.2" fill="#20364c"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--scarf">',
    '      <path d="M42 69 Q65 81 88 69 L90 78 Q65 90 41 78 Z" fill="#c94848" stroke="#9f3131" stroke-width="1.5"/>',
    '      <path d="M82 77 Q97 88 91 107 L81 103 Q86 90 74 81 Z" fill="#b83c3c" stroke="#9f3131" stroke-width="1.5"/>',
    '      <path d="M85 93 H94 M84 100 H93" stroke="#f6d7a8" stroke-width="2" opacity=".85"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--head">',
    '      <circle cx="64" cy="54" r="21" fill="url(#wSnowBody)" stroke="#bfd8f0" stroke-width="2"/>',
    '      <circle cx="57" cy="50" r="2.4" fill="#16304a"/>',
    '      <circle cx="71" cy="50" r="2.4" fill="#16304a"/>',
    '      <path d="M58 63 Q64 68 70 63" fill="none" stroke="#16304a" stroke-width="1.8" stroke-linecap="round"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--nose">',
    '      <path d="M64 55 L43 61 L64 65 Z" fill="#ff8a3d" stroke="#dd6c22" stroke-width="1.5" stroke-linejoin="round"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--hat">',
    '      <rect x="36" y="36" width="56" height="7" rx="3.5" fill="#223a52"/>',
    '      <rect x="45" y="11" width="38" height="28" rx="4" fill="#223a52"/>',
    '      <rect x="45" y="30" width="38" height="6" fill="#c94848"/>',
    '      <path d="M47 12 Q64 5 81 12 L81 15 Q64 10 47 15 Z" fill="#f1f9ff" opacity=".9"/>',
    '      <path d="M39 36 Q64 31 89 36" fill="none" stroke="#f1f9ff" stroke-width="3" stroke-linecap="round" opacity=".75"/>',
    '      <circle cx="64" cy="8" r="5" fill="#f1f9ff" stroke="#bfd8f0" stroke-width="1.5"/>',
    '    </g>',
    '  </svg>',
    '</div>',
    '<div class="winter-builders" data-winter-builders aria-hidden="true">',
    kidSvg('winter-builder--1', '#c43d3d', '#2f7fb8', '#f0c35a'),
    kidSvg('winter-builder--2', '#2f8a66', '#c43d3d', '#f4e6b0'),
    kidSvg('winter-builder--3', '#3b5fa8', '#3f9a68', '#f0c35a'),
    '  <span class="winter-builders__snowball"></span>',
    '</div>',
    '<div class="winter-train" data-winter-train>',
    '  <div class="winter-chimney" data-winter-chimney></div>',
    '  <svg class="winter-train__svg" viewBox="0 0 390 150" aria-hidden="true">',
    '    <defs>',
    '      <linearGradient id="wLoco" x1="0" y1="0" x2="0" y2="1">',
    '        <stop offset="0%" stop-color="#3379a8"/>',
    '        <stop offset="55%" stop-color="#225a82"/>',
    '        <stop offset="100%" stop-color="#173d5b"/>',
    '      </linearGradient>',
    '      <linearGradient id="wCar" x1="0" y1="0" x2="0" y2="1">',
    '        <stop offset="0%" stop-color="#2a648e"/>',
    '        <stop offset="100%" stop-color="#19425f"/>',
    '      </linearGradient>',
    '      <linearGradient id="wWindow" x1="0" y1="0" x2="0" y2="1">',
    '        <stop offset="0%" stop-color="#fff3b8"/>',
    '        <stop offset="100%" stop-color="#ffc95a"/>',
    '      </linearGradient>',
    '      <radialGradient id="wGlow" cx="50%" cy="50%" r="50%">',
    '        <stop offset="0%" stop-color="#fff8cf" stop-opacity=".95"/>',
    '        <stop offset="55%" stop-color="#ffd772" stop-opacity=".45"/>',
    '        <stop offset="100%" stop-color="#ffd772" stop-opacity="0"/>',
    '      </radialGradient>',
    '    </defs>',
    '    <ellipse cx="196" cy="144" rx="176" ry="7" fill="#071a2c" opacity=".28"/>',
    '    <g class="winter-train__car">',
    '      <rect x="6" y="72" width="112" height="50" rx="9" fill="url(#wCar)" stroke="#a9cbe8" stroke-width="2"/>',
    '      <rect x="12" y="86" width="24" height="20" rx="4" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="1.5"/>',
    '      <rect x="44" y="86" width="24" height="20" rx="4" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="1.5"/>',
    '      <rect x="76" y="86" width="24" height="20" rx="4" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="1.5"/>',
    '      <path d="M41 100 H46 M73 100 H78" stroke="#173d5b" stroke-width="2"/>',
    '      <rect x="5" y="65" width="114" height="12" rx="6" fill="#f1f9ff"/>',
    '      <path d="M14 70 Q30 63 52 68 Q70 61 94 68 Q106 64 114 69 L114 74 Q70 68 10 75 Z" fill="#ffffff" opacity=".85"/>',
    '      <g class="winter-wheel" style="transform-origin:36px 134px">',
    '        <circle cx="36" cy="134" r="14" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M36 121 V147 M23 134 H49 M27 125 L45 143 M45 125 L27 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="36" cy="134" r="4.5" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:86px 134px">',
    '        <circle cx="86" cy="134" r="14" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M86 121 V147 M73 134 H99 M77 125 L95 143 M95 125 L77 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="86" cy="134" r="4.5" fill="#e7f3ff"/>',
    '      </g>',
    '    </g>',
    '    <rect x="114" y="105" width="18" height="7" rx="3" fill="#86a8c7"/>',
    '    <g class="winter-train__loco">',
    '      <path d="M126 58 H192 L204 73 V124 H126 Z" fill="url(#wLoco)" stroke="#a9cbe8" stroke-width="2" stroke-linejoin="round"/>',
    '      <rect x="137" y="70" width="50" height="32" rx="5" fill="#ffd06a" stroke="#ffe7a8" stroke-width="2"/>',
    '      <rect x="140" y="73" width="44" height="26" rx="3" fill="#ffe19a"/>',
    '      <g class="winter-train__driver">',
    '        <path d="M153 99 Q155 88 163 88 Q171 88 173 99 Z" fill="#2b5f8a"/>',
    '        <circle cx="163" cy="79" r="8" fill="#f2c6a2"/>',
    '        <path d="M153 76 Q155 67 163 67 Q171 67 173 76 Z" fill="#1d3a54"/>',
    '        <rect x="151" y="74" width="24" height="4" rx="2" fill="#d6e8f8"/>',
    '        <circle cx="160" cy="80" r="1.3" fill="#1e2d3a"/>',
    '        <circle cx="166" cy="80" r="1.3" fill="#1e2d3a"/>',
    '        <path d="M160 85 Q163 87 166 85" fill="none" stroke="#8d5a45" stroke-width="1.2" stroke-linecap="round"/>',
    '        <path d="M171 95 Q178 92 180 86" fill="none" stroke="#2b5f8a" stroke-width="5" stroke-linecap="round"/>',
    '        <circle cx="181" cy="85" r="3" fill="#f2c6a2"/>',
    '      </g>',
    '      <path d="M161 71 V100 M139 86 H185" stroke="#ffe7a8" stroke-width="2" opacity=".65"/>',
    '      <path d="M120 59 Q154 47 196 56 L201 67 H127 Z" fill="#f1f9ff"/>',
    '      <path d="M128 62 Q157 53 191 60" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>',
    '      <rect x="190" y="78" width="130" height="44" rx="22" fill="url(#wLoco)" stroke="#a9cbe8" stroke-width="2"/>',
    '      <rect x="205" y="74" width="92" height="10" rx="5" fill="#f1f9ff" opacity=".9"/>',
    '      <path d="M207 81 Q232 71 258 78 Q280 72 300 80 L300 87 Q250 79 206 88 Z" fill="#ffffff" opacity=".88"/>',
    '      <path d="M232 79 Q236 60 248 60 Q260 60 264 79 Z" fill="#c94848" stroke="#8f2f2f" stroke-width="1.5"/>',
    '      <path d="M237 70 Q248 65 259 70" fill="none" stroke="#f1f9ff" stroke-width="3" stroke-linecap="round" opacity=".85"/>',
    '      <rect x="270" y="44" width="26" height="35" rx="4" fill="#1b4566" stroke="#a9cbe8" stroke-width="2"/>',
    '      <rect x="261" y="37" width="44" height="12" rx="6" fill="#f1f9ff" stroke="#bcd8f1" stroke-width="1.5"/>',
    '      <path d="M263 42 Q283 36 303 42" fill="none" stroke="#ffffff" stroke-width="3" opacity=".9"/>',
    '      <rect x="150" y="116" width="165" height="12" rx="5" fill="#14344d"/>',
    '      <rect x="307" y="69" width="18" height="28" rx="5" fill="#173d5b" stroke="#a9cbe8" stroke-width="1.5"/>',
    '      <circle cx="335" cy="84" r="22" fill="url(#wGlow)" class="winter-train__glow"/>',
    '      <circle cx="335" cy="84" r="11" fill="#ffe9a6" stroke="#b68b35" stroke-width="2"/>',
    '      <circle cx="335" cy="84" r="5" fill="#fffbe8"/>',
    '      <path d="M311 121 L357 132 L357 141 H301 Z" fill="#16364f" stroke="#a9cbe8" stroke-width="1.5" stroke-linejoin="round"/>',
    '      <path d="M318 124 L350 132" stroke="#c94848" stroke-width="4"/>',
    '      <g class="winter-wheel" style="transform-origin:163px 126px">',
    '        <circle cx="163" cy="126" r="24" fill="#102a40" stroke="#d5e6f7" stroke-width="3.5"/>',
    '        <path d="M163 103 V149 M140 126 H186 M147 110 L179 142 M179 110 L147 142" stroke="#8fb4d4" stroke-width="2.4"/>',
    '        <circle cx="163" cy="126" r="6" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:214px 132px">',
    '        <circle cx="214" cy="132" r="17" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M214 117 V147 M199 132 H229 M203 121 L225 143 M225 121 L203 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="214" cy="132" r="4.5" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:254px 132px">',
    '        <circle cx="254" cy="132" r="17" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M254 117 V147 M239 132 H269 M243 121 L265 143 M265 121 L243 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="254" cy="132" r="4.5" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:294px 132px">',
    '        <circle cx="294" cy="132" r="17" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M294 117 V147 M279 132 H309 M283 121 L305 143 M305 121 L283 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="294" cy="132" r="4.5" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:330px 136px">',
    '        <circle cx="330" cy="136" r="12" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <circle cx="330" cy="136" r="4" fill="#e7f3ff"/>',
    '      </g>',
    '      <rect x="153" y="125" width="147" height="4" rx="2" fill="#c9dff5"/>',
    '      <circle cx="163" cy="126" r="3.4" fill="#c94848"/>',
    '      <circle cx="214" cy="129" r="3" fill="#c94848"/>',
    '      <circle cx="254" cy="129" r="3" fill="#c94848"/>',
    '      <circle cx="294" cy="129" r="3" fill="#c94848"/>',
    '    </g>',
    '  </svg>',
    '</div>',
    '<div class="winter-drift winter-drift--front"></div>'
  ].join('');
  document.body.appendChild(scene);

  var trainEl = scene.querySelector('[data-winter-train]');
  var snowmanEl = scene.querySelector('[data-winter-snowman]');
  var buildersEl = scene.querySelector('[data-winter-builders]');
  var chimneyEl = scene.querySelector('[data-winter-chimney]');
  var catEl = scene.querySelector('[data-winter-cat]');
  var puddleEl = scene.querySelector('[data-winter-puddle]');

  /* ------------------------------------------------------------------ */
  /* Santa layer (behind the cards)                                      */
  /* ------------------------------------------------------------------ */

  var santaLayer = null;
  var santaEl = null;
  var santaFlip = null;
  var santaAnchor = null;
  var santaActive = false;
  var santaStart = 0;
  var santaDuration = 15000;
  var santaFromX = 0;
  var santaToX = 0;
  var santaBaseY = 0;
  var santaDir = 1;
  var santaNextAt = 0;
  var santaLastGift = 0;
  var santaGiftEvery = 700;
  var santaWidth = 320;

  if (!reduceMotion && !isLoginPage) {
    santaLayer = document.createElement('div');
    santaLayer.className = 'winter-santa-layer';
    santaLayer.setAttribute('aria-hidden', 'true');
    santaLayer.innerHTML = [
      '<div class="winter-santa" data-winter-santa>',
      '  <div class="winter-santa__flip" data-winter-santa-flip>',
      santaSvg(),
      '    <span class="winter-santa__gift-anchor" data-winter-santa-anchor></span>',
      '  </div>',
      '</div>'
    ].join('');
    document.body.appendChild(santaLayer);
    santaEl = santaLayer.querySelector('[data-winter-santa]');
    santaFlip = santaLayer.querySelector('[data-winter-santa-flip]');
    santaAnchor = santaLayer.querySelector('[data-winter-santa-anchor]');
  }

  function spawnGift() {
    if (!santaLayer || !santaAnchor) {
      return;
    }
    var rect = santaAnchor.getBoundingClientRect();
    var size = 14 + Math.random() * 12;
    var palettes = [
      ['#c43d3d', '#f0c35a'],
      ['#2f7fb8', '#f4e6b0'],
      ['#3f9a68', '#f0c35a'],
      ['#7b4fb0', '#f4e6b0'],
      ['#d97a2b', '#fff2c7']
    ];
    var pal = palettes[Math.floor(Math.random() * palettes.length)];
    var gift = document.createElement('span');
    gift.className = 'winter-gift';
    gift.style.left = (rect.left + rect.width / 2) + 'px';
    gift.style.top = (rect.top + rect.height / 2) + 'px';
    gift.style.setProperty('--s', size.toFixed(1) + 'px');
    gift.style.setProperty('--dx', ((Math.random() - 0.5) * 150 + santaDir * 26).toFixed(1) + 'px');
    gift.style.setProperty('--dy', (window.innerHeight - rect.top + 90).toFixed(1) + 'px');
    gift.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 720) + 'deg');
    gift.style.setProperty('--gift-a', pal[0]);
    gift.style.setProperty('--gift-b', pal[1]);
    santaLayer.appendChild(gift);
    var remove = function () {
      if (gift.parentNode) {
        gift.parentNode.removeChild(gift);
      }
    };
    gift.addEventListener('animationend', remove);
    setTimeout(remove, 3600);
  }

  function startSanta(now) {
    if (!santaEl) {
      return;
    }
    santaActive = true;
    santaStart = now;
    santaWidth = santaEl.offsetWidth || 320;
    santaDuration = 15000 + Math.random() * 4000;
    santaDir = Math.random() < 0.5 ? 1 : -1;
    santaFromX = santaDir === 1 ? -santaWidth - 25 : (window.innerWidth || 1) + 25;
    santaToX = santaDir === 1 ? (window.innerWidth || 1) + 25 : -santaWidth - 25;
    santaBaseY = (window.innerHeight || 1) * (0.07 + Math.random() * 0.25);
    santaFlip.style.transform = 'scaleX(' + santaDir + ')';
    santaLastGift = 0;
    santaGiftEvery = 650 + Math.random() * 450;
    santaEl.style.transform = 'translate3d(' + santaFromX.toFixed(1) + 'px,' + santaBaseY.toFixed(1) + 'px,0)';
    santaEl.classList.add('is-visible');
  }

  function updateSanta(now) {
    if (!santaEl) {
      return;
    }
    if (!santaActive) {
      if (now >= santaNextAt) {
        startSanta(now);
      }
      return;
    }
    var t = (now - santaStart) / santaDuration;
    if (t >= 1) {
      santaActive = false;
      santaEl.classList.remove('is-visible');
      santaEl.style.transform = 'translate3d(' + (-santaWidth - 400) + 'px,0,0)';
      santaNextAt = now + 12000 + Math.random() * 8000;
      return;
    }
    if (t < 0) {
      return;
    }
    var x = santaFromX + (santaToX - santaFromX) * t;
    var bob = Math.sin(t * Math.PI * 7) * 14;
    var y = santaBaseY + bob - Math.sin(t * Math.PI) * 18;
    santaEl.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    if (now - santaLastGift >= santaGiftEvery && t > 0.04 && t < 0.94) {
      santaLastGift = now;
      santaGiftEvery = 620 + Math.random() * 500;
      spawnGift();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Train loop + snowman collision + rebuild                            */
  /* ------------------------------------------------------------------ */

  var travelMs = 13500;
  var pauseMs = 15000;
  var cycleMs = travelMs + pauseMs;
  var startTime = performance.now();
  var lastSmoke = 0;
  var lastCycle = -1;
  var hitDone = false;
  var rebuildTimer = null;
  var finishBuildTimer = null;
  var trainWidth = 0;
  var viewportWidth = 0;
  var snowmanLeft = 0;
  var catWidth = 58;
  var catTargetLeft = 0;
  var catStartX = 200;
  var catExitX = -200;
  var catWalkInMs = 2200;
  var catPeeStartMs = 2200;
  var catPeeEndMs = 8200;
  var catWalkOutMs = 10000;
  var catExitEndMs = 18200;

  function measureScene() {
    viewportWidth = window.innerWidth || 1;
    trainWidth = trainEl.offsetWidth || 360;
    var rect = snowmanEl.getBoundingClientRect();
    snowmanLeft = rect.left;
    if (catEl) {
      catWidth = catEl.offsetWidth || 58;
      catTargetLeft = catEl.offsetLeft || 0;
      catStartX = viewportWidth - catTargetLeft + 40;
      catExitX = -(catTargetLeft + catWidth + 40);
      var distIn = Math.max(40, catStartX);
      var distOut = Math.max(40, -catExitX);
      var speedIn = Math.max(92, viewportWidth * 0.085);
      var speedOut = speedIn * 1.12;
      catWalkInMs = (distIn / speedIn) * 1000;
      catPeeStartMs = catWalkInMs;
      catPeeEndMs = catPeeStartMs + 6000;
      catWalkOutMs = (distOut / speedOut) * 1000;
      catExitEndMs = catPeeEndMs + catWalkOutMs;
    }
  }

  function hideCatAndPuddle() {
    if (catEl) {
      catEl.classList.remove('is-walking', 'is-peeing');
      catEl.style.opacity = '0';
      catEl.style.transform = 'translate3d(' + catStartX.toFixed(1) + 'px, 0, 0)';
    }
    if (puddleEl) {
      puddleEl.classList.remove('is-visible');
    }
  }

  function updateCat(pos, cycle) {
    if (!catEl) {
      return;
    }
    // Cat appears once per ten train passes; on page load cycle = 0 so both appear.
    if (cycle % 10 !== 0) {
      hideCatAndPuddle();
      return;
    }

    var x = catStartX;
    var visible = false;
    var walking = false;
    var peeing = false;

    if (pos < catWalkInMs) {
      var walkIn = pos / catWalkInMs;
      x = catStartX + (0 - catStartX) * walkIn;
      visible = true;
      walking = true;
    } else if (pos < catPeeEndMs) {
      x = 0;
      visible = true;
      peeing = true;
    } else if (pos < catExitEndMs) {
      var walkOut = (pos - catPeeEndMs) / catWalkOutMs;
      x = catExitX * walkOut;
      visible = true;
      walking = true;
    } else if (pos >= catExitEndMs) {
      x = catExitX;
      visible = false;
    }

    catEl.style.transform = 'translate3d(' + x.toFixed(1) + 'px, 0, 0)';
    catEl.style.opacity = visible ? '1' : '0';
    catEl.classList.toggle('is-walking', walking);
    catEl.classList.toggle('is-peeing', peeing);

    if (puddleEl) {
      var puddleVisible = pos >= catPeeStartMs + 1200 && pos < cycleMs;
      puddleEl.classList.toggle('is-visible', puddleVisible);
    }
  }

  function spawnPuff(className, x, y, styles) {
    var puff = document.createElement('span');
    puff.className = className;
    puff.style.left = x + 'px';
    puff.style.top = y + 'px';
    for (var key in styles) {
      if (Object.prototype.hasOwnProperty.call(styles, key)) {
        puff.style.setProperty(key, styles[key]);
      }
    }
    document.body.appendChild(puff);
    var remove = function () {
      if (puff.parentNode) {
        puff.parentNode.removeChild(puff);
      }
    };
    puff.addEventListener('animationend', remove);
    setTimeout(remove, 2800);
  }

  function spawnSmoke(now) {
    if (now - lastSmoke < 135) {
      return;
    }
    lastSmoke = now;
    var rect = chimneyEl.getBoundingClientRect();
    var dx = -24 - Math.random() * 55;
    var dy = -55 - Math.random() * 55;
    var size = 12 + Math.random() * 10;
    spawnPuff('winter-smoke', rect.left + rect.width / 2, rect.top + rect.height / 2, {
      '--dx': dx.toFixed(1) + 'px',
      '--dy': dy.toFixed(1) + 'px',
      '--s': size.toFixed(1) + 'px'
    });
  }

  function spawnSnowBurst() {
    var rect = snowmanEl.getBoundingClientRect();
    var cx = rect.left + rect.width * 0.5;
    var cy = rect.top + rect.height * 0.55;
    for (var i = 0; i < 26; i++) {
      var angle = Math.random() * Math.PI * 2;
      var dist = 40 + Math.random() * 115;
      var size = 4 + Math.random() * 13;
      var cls = i % 3 === 0 ? 'winter-puff winter-chunk' : 'winter-puff';
      spawnPuff(cls, cx + (Math.random() - 0.5) * 34, cy + (Math.random() - 0.5) * 70, {
        '--dx': (Math.cos(angle) * dist).toFixed(1) + 'px',
        '--dy': (Math.sin(angle) * dist * 0.75 - 22).toFixed(1) + 'px',
        '--rot': Math.round((Math.random() * 520 - 260)) + 'deg',
        '--s': size.toFixed(1) + 'px'
      });
    }
  }

  function clearRebuildTimers() {
    if (rebuildTimer) {
      clearTimeout(rebuildTimer);
      rebuildTimer = null;
    }
    if (finishBuildTimer) {
      clearTimeout(finishBuildTimer);
      finishBuildTimer = null;
    }
  }

  function resetSnowmanInstant() {
    clearRebuildTimers();
    snowmanEl.classList.remove('is-hit', 'is-building', 'is-returning');
    if (buildersEl) {
      buildersEl.classList.remove('is-active');
    }
  }

  function startRebuild() {
    rebuildTimer = null;
    snowmanEl.classList.remove('is-hit');
    snowmanEl.classList.remove('is-returning');
    // Force a clean restart of the build animations.
    snowmanEl.classList.remove('is-building');
    void snowmanEl.offsetWidth;
    snowmanEl.classList.add('is-building');
    if (buildersEl) {
      buildersEl.classList.remove('is-active');
      void buildersEl.offsetWidth;
      buildersEl.classList.add('is-active');
    }
    finishBuildTimer = setTimeout(function () {
      finishBuildTimer = null;
      snowmanEl.classList.remove('is-building');
      if (buildersEl) {
        buildersEl.classList.remove('is-active');
      }
    }, 7300);
  }

  function triggerHit() {
    if (hitDone) {
      return;
    }
    hitDone = true;
    clearRebuildTimers();
    if (buildersEl) {
      buildersEl.classList.remove('is-active');
    }
    snowmanEl.classList.remove('is-building', 'is-returning');
    snowmanEl.classList.add('is-hit');
    spawnSnowBurst();
    rebuildTimer = setTimeout(startRebuild, 1900);
  }

  /* ------------------------------------------------------------------ */
  /* Theme toggle with persisted state                                   */
  /* ------------------------------------------------------------------ */

  function clearTransientEffects() {
    var nodes = document.querySelectorAll('.winter-smoke, .winter-puff, .winter-gift');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode) {
        nodes[i].parentNode.removeChild(nodes[i]);
      }
    }
  }

  function setWinterEnabled(enabled, persist) {
    winterEnabled = !!enabled;
    document.body.classList.toggle('winter-theme', winterEnabled);
    if (persist) {
      try {
        window.localStorage.setItem(WINTER_STORAGE_KEY, winterEnabled ? '1' : '0');
      } catch (error) {
        /* localStorage may be unavailable, theme still toggles for this page. */
      }
    }
    updateToggleButton();
    clearTransientEffects();
    resetSnowmanInstant();
    hideCatAndPuddle();
    if (santaEl) {
      santaActive = false;
      santaEl.classList.remove('is-visible');
      santaEl.style.transform = 'translate3d(-9999px,0,0)';
    }
    if (winterEnabled) {
      startTime = performance.now();
      lastFrame = startTime;
      lastCycle = -1;
      lastSmoke = 0;
      santaNextAt = startTime;
      resizeSnow();
      measureScene();
      updateCat(0, 0);
      if (!reduceMotion) {
        drawSnow(0, 0);
      }
    }
  }

  var toggleButton = null;

  function updateToggleButton() {
    if (!toggleButton) {
      return;
    }
    var icon = toggleButton.querySelector('img');
    if (icon) {
      icon.src = winterEnabled ? '/assets/winter_on.svg' : '/assets/winter_off.svg';
      icon.alt = '';
    }
    toggleButton.classList.toggle('is-active', winterEnabled);
    toggleButton.setAttribute('aria-pressed', winterEnabled ? 'true' : 'false');
    toggleButton.setAttribute('aria-label', winterEnabled ? 'Выключить зимнюю тему' : 'Включить зимнюю тему');
    toggleButton.title = winterEnabled ? 'Выключить зимнюю тему' : 'Включить зимнюю тему';
  }

  function setupWinterToggle() {
    var actions = document.querySelector('.page-actions');
    if (!actions || actions.querySelector('#toggle-winter-theme')) {
      return;
    }
    toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.id = 'toggle-winter-theme';
    toggleButton.className = 'icon-button winter-toggle';
    toggleButton.innerHTML = '<img class="icon-button__img" alt="" aria-hidden="true" />';
    actions.appendChild(toggleButton);
    updateToggleButton();
    toggleButton.addEventListener('click', function () {
      setWinterEnabled(!winterEnabled, true);
      toggleButton.blur();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Animation loop                                                      */
  /* ------------------------------------------------------------------ */

  var lastFrame = performance.now();
  var time = 0;

  function frame(now) {
    var dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    time += dt;

    if (!winterEnabled) {
      window.requestAnimationFrame(frame);
      return;
    }

    if (!reduceMotion) {
      drawSnow(dt, time);
      updateSanta(now);

      var elapsed = now - startTime;
      var cycle = Math.floor(elapsed / cycleMs);
      var pos = elapsed - cycle * cycleMs;
      updateCat(pos, cycle);

      if (cycle !== lastCycle) {
        lastCycle = cycle;
        hitDone = false;
        resetSnowmanInstant();
      }

      if (pos < travelMs) {
        var progress = pos / travelMs;
        var x = -trainWidth - 30 + progress * (viewportWidth + trainWidth + 60);
        trainEl.style.transform = 'translate3d(' + x.toFixed(2) + 'px, 0, 0)';
        trainEl.classList.add('is-moving');
        spawnSmoke(now);

        var frontX = x + trainWidth * 0.92;
        if (!hitDone && frontX >= snowmanLeft + 12) {
          triggerHit();
        }
      } else {
        trainEl.classList.remove('is-moving');
        trainEl.style.transform = 'translate3d(' + (-trainWidth - 200) + 'px, 0, 0)';
      }
    }

    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ */
  /* Wiring                                                              */
  /* ------------------------------------------------------------------ */

  resizeSnow();
  measureScene();
  setupWinterToggle();

  var resizeRaf = null;
  window.addEventListener('resize', function () {
    if (resizeRaf) {
      window.cancelAnimationFrame(resizeRaf);
    }
    resizeRaf = window.requestAnimationFrame(function () {
      resizeSnow();
      measureScene();
    });
  });

  if (reduceMotion) {
    trainEl.style.transform = 'translate3d(' + Math.max(20, (window.innerWidth - trainWidth) / 2) + 'px, 0, 0)';
  } else {
    trainEl.style.transform = 'translate3d(' + (-trainWidth - 200) + 'px, 0, 0)';
    updateCat(0, 0);
    drawSnow(0, 0);
    santaNextAt = performance.now();
  }
  window.requestAnimationFrame(frame);
})();
