/*
 * Decorative winter layer: falling snow, a passing steam train and a snowman
 * that gets knocked over once per pass.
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
  document.body.classList.add('winter-theme');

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
  /* Winter scene markup                                                 */
  /* ------------------------------------------------------------------ */

  var scene = document.createElement('div');
  scene.className = 'winter-scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = [
    '<div class="winter-trees">',
    '  <svg class="winter-tree winter-tree--left" viewBox="0 0 110 150" aria-hidden="true">',
    '    <path d="M55 12 L92 62 H73 L101 104 H80 L108 142 H2 L30 104 H9 L37 62 H18 Z" fill="#17364f"/>',
    '    <path d="M55 12 L70 33 Q55 27 40 33 Z" fill="#f1f9ff" opacity=".92"/>',
    '    <path d="M37 62 H73 Q60 54 45 59 Q40 60 37 62 Z" fill="#f1f9ff" opacity=".88"/>',
    '    <path d="M30 104 H80 Q66 95 52 99 Q40 101 30 104 Z" fill="#f1f9ff" opacity=".85"/>',
    '    <rect x="50" y="132" width="10" height="18" rx="3" fill="#3b2a20"/>',
    '  </svg>',
    '  <svg class="winter-tree winter-tree--right" viewBox="0 0 110 150" aria-hidden="true">',
    '    <path d="M55 12 L92 62 H73 L101 104 H80 L108 142 H2 L30 104 H9 L37 62 H18 Z" fill="#1b3f59"/>',
    '    <path d="M55 12 L70 33 Q55 27 40 33 Z" fill="#f1f9ff" opacity=".92"/>',
    '    <path d="M37 62 H73 Q60 54 45 59 Q40 60 37 62 Z" fill="#f1f9ff" opacity=".88"/>',
    '    <path d="M30 104 H80 Q66 95 52 99 Q40 101 30 104 Z" fill="#f1f9ff" opacity=".85"/>',
    '    <rect x="50" y="132" width="10" height="18" rx="3" fill="#3b2a20"/>',
    '  </svg>',
    '</div>',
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
    '    <g class="snowman__part snowman__part--body">',
    '      <circle cx="65" cy="129" r="35" fill="url(#wSnowBody)" stroke="#bfd8f0" stroke-width="2"/>',
    '      <circle cx="65" cy="118" r="3.2" fill="#20364c"/>',
    '      <circle cx="65" cy="133" r="3.2" fill="#20364c"/>',
    '      <path d="M38 141 Q65 154 92 141" fill="none" stroke="#d7eafc" stroke-width="3" opacity=".8"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--arm-left">',
    '      <path d="M40 92 L12 74 M20 79 L11 68 M19 78 L17 89" fill="none" stroke="#5b3a24" stroke-width="4" stroke-linecap="round"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--arm-right">',
    '      <path d="M90 92 L118 78 M108 82 L119 72 M110 83 L114 94" fill="none" stroke="#5b3a24" stroke-width="4" stroke-linecap="round"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--middle">',
    '      <circle cx="65" cy="90" r="26" fill="url(#wSnowBody)" stroke="#bfd8f0" stroke-width="2"/>',
    '      <circle cx="65" cy="84" r="3" fill="#20364c"/>',
    '      <circle cx="65" cy="98" r="3" fill="#20364c"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--scarf">',
    '      <path d="M42 69 Q65 81 88 69 L90 78 Q65 90 41 78 Z" fill="#c94848" stroke="#9f3131" stroke-width="1.5"/>',
    '      <path d="M82 77 Q97 88 91 107 L81 103 Q86 90 74 81 Z" fill="#b83c3c" stroke="#9f3131" stroke-width="1.5"/>',
    '      <path d="M85 93 H94 M84 100 H93" stroke="#f6d7a8" stroke-width="2" opacity=".85"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--head">',
    '      <circle cx="65" cy="54" r="21" fill="url(#wSnowBody)" stroke="#bfd8f0" stroke-width="2"/>',
    '      <circle cx="58" cy="51" r="2.4" fill="#16304a"/>',
    '      <circle cx="72" cy="51" r="2.4" fill="#16304a"/>',
    '      <circle cx="56" cy="56" r="1.3" fill="#16304a" opacity=".55"/>',
    '      <circle cx="74" cy="56" r="1.3" fill="#16304a" opacity=".55"/>',
    '      <path d="M58 63 Q65 68 72 63" fill="none" stroke="#16304a" stroke-width="1.8" stroke-linecap="round"/>',
    '      <rect x="37" y="36" width="56" height="7" rx="3.5" fill="#223a52"/>',
    '      <rect x="46" y="11" width="38" height="28" rx="4" fill="#223a52"/>',
    '      <rect x="46" y="30" width="38" height="6" fill="#c94848"/>',
    '      <path d="M48 12 Q65 5 82 12 L82 15 Q65 10 48 15 Z" fill="#f1f9ff" opacity=".9"/>',
    '      <path d="M40 36 Q65 31 90 36" fill="none" stroke="#f1f9ff" stroke-width="3" stroke-linecap="round" opacity=".75"/>',
    '    </g>',
    '    <g class="snowman__part snowman__part--nose">',
    '      <path d="M59 55 L35 62 L59 64 Z" fill="#ff8a3d" stroke="#dd6c22" stroke-width="1.5" stroke-linejoin="round"/>',
    '    </g>',
    '  </svg>',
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
    '    <g transform="translate(140,36)"><g class="winter-train__puffs">',
    '      <circle r="10" fill="#f6fbff" opacity=".72"/><circle cx="11" cy="-4" r="8" fill="#eaf5ff" opacity=".62"/>',
    '    </g></g>',
    '    <g class="winter-train__car">',
    '      <rect x="6" y="72" width="112" height="50" rx="9" fill="url(#wCar)" stroke="#a9cbe8" stroke-width="2"/>',
    '      <rect x="12" y="86" width="24" height="20" rx="4" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="1.5"/>',
    '      <rect x="44" y="86" width="24" height="20" rx="4" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="1.5"/>',
    '      <rect x="76" y="86" width="24" height="20" rx="4" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="1.5"/>',
    '      <path d="M41 100 H46 M73 100 H78" stroke="#173d5b" stroke-width="2"/>',
    '      <rect x="5" y="65" width="114" height="12" rx="6" fill="#f1f9ff"/>',
    '      <path d="M14 70 Q30 63 52 68 Q70 61 94 68 Q106 64 114 69 L114 74 Q70 68 10 75 Z" fill="#ffffff" opacity=".85"/>',
    '      <circle cx="36" cy="134" r="14" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '      <circle cx="36" cy="134" r="5" fill="#8fb4d4"/>',
    '      <circle cx="86" cy="134" r="14" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '      <circle cx="86" cy="134" r="5" fill="#8fb4d4"/>',
    '    </g>',
    '    <rect x="114" y="105" width="18" height="7" rx="3" fill="#86a8c7"/>',
    '    <g class="winter-train__loco">',
    '      <path d="M126 58 H192 L204 73 V124 H126 Z" fill="url(#wLoco)" stroke="#a9cbe8" stroke-width="2" stroke-linejoin="round"/>',
    '      <rect x="138" y="71" width="46" height="29" rx="5" fill="url(#wWindow)" stroke="#ffe7a8" stroke-width="2"/>',
    '      <path d="M161 72 V99 M139 86 H183" stroke="#ffe7a8" stroke-width="2" opacity=".65"/>',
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
    '      <rect x="196" y="116" width="120" height="12" rx="5" fill="#14344d"/>',
    '      <rect x="307" y="69" width="18" height="28" rx="5" fill="#173d5b" stroke="#a9cbe8" stroke-width="1.5"/>',
    '      <circle cx="335" cy="84" r="22" fill="url(#wGlow)" class="winter-train__glow"/>',
    '      <circle cx="335" cy="84" r="11" fill="#ffe9a6" stroke="#b68b35" stroke-width="2"/>',
    '      <circle cx="335" cy="84" r="5" fill="#fffbe8"/>',
    '      <path d="M311 121 L357 132 L357 141 H301 Z" fill="#16364f" stroke="#a9cbe8" stroke-width="1.5" stroke-linejoin="round"/>',
    '      <path d="M318 124 L350 132" stroke="#c94848" stroke-width="4"/>',
    '      <g class="winter-wheel" style="transform-origin:222px 132px">',
    '        <circle cx="222" cy="132" r="17" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M222 117 V147 M207 132 H237 M211 121 L233 143 M233 121 L211 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="222" cy="132" r="4" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:258px 132px">',
    '        <circle cx="258" cy="132" r="17" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M258 117 V147 M243 132 H273 M247 121 L269 143 M269 121 L247 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="258" cy="132" r="4" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:294px 132px">',
    '        <circle cx="294" cy="132" r="17" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <path d="M294 117 V147 M279 132 H309 M283 121 L305 143 M305 121 L283 143" stroke="#8fb4d4" stroke-width="2"/>',
    '        <circle cx="294" cy="132" r="4" fill="#e7f3ff"/>',
    '      </g>',
    '      <g class="winter-wheel" style="transform-origin:330px 136px">',
    '        <circle cx="330" cy="136" r="12" fill="#102a40" stroke="#d5e6f7" stroke-width="3"/>',
    '        <circle cx="330" cy="136" r="4" fill="#e7f3ff"/>',
    '      </g>',
    '      <rect x="210" y="128" width="122" height="5" rx="2.5" fill="#c9dff5"/>',
    '      <circle cx="222" cy="130" r="3" fill="#c94848"/>',
    '      <circle cx="258" cy="130" r="3" fill="#c94848"/>',
    '      <circle cx="294" cy="130" r="3" fill="#c94848"/>',
    '    </g>',
    '  </svg>',
    '</div>',
    '<div class="winter-drift winter-drift--front"></div>'
  ].join('');
  document.body.appendChild(scene);

  var trainEl = scene.querySelector('[data-winter-train]');
  var snowmanEl = scene.querySelector('[data-winter-snowman]');
  var chimneyEl = scene.querySelector('[data-winter-chimney]');

  /* ------------------------------------------------------------------ */
  /* Train loop + snowman collision                                      */
  /* ------------------------------------------------------------------ */

  var travelMs = 13500;
  var pauseMs = 4200;
  var cycleMs = travelMs + pauseMs;
  var startTime = performance.now();
  var lastSmoke = 0;
  var lastCycle = -1;
  var hitDone = false;
  var resetTimer = null;
  var trainWidth = 0;
  var viewportWidth = 0;
  var snowmanLeft = 0;

  function measureScene() {
    viewportWidth = window.innerWidth || 1;
    trainWidth = trainEl.offsetWidth || 360;
    var rect = snowmanEl.getBoundingClientRect();
    snowmanLeft = rect.left;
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
    setTimeout(remove, 2600);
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
    for (var i = 0; i < 16; i++) {
      var angle = Math.random() * Math.PI * 2;
      var dist = 35 + Math.random() * 95;
      var size = 5 + Math.random() * 12;
      spawnPuff('winter-puff', cx + (Math.random() - 0.5) * 30, cy + (Math.random() - 0.5) * 60, {
        '--dx': (Math.cos(angle) * dist).toFixed(1) + 'px',
        '--dy': (Math.sin(angle) * dist * 0.7 - 18).toFixed(1) + 'px',
        '--rot': Math.round((Math.random() * 360 - 180)) + 'deg',
        '--s': size.toFixed(1) + 'px'
      });
    }
  }

  function resetSnowman() {
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    snowmanEl.classList.remove('is-hit');
    snowmanEl.classList.add('is-returning');
    setTimeout(function () {
      snowmanEl.classList.remove('is-returning');
    }, 900);
  }

  function triggerHit() {
    if (hitDone) {
      return;
    }
    hitDone = true;
    snowmanEl.classList.remove('is-returning');
    snowmanEl.classList.add('is-hit');
    spawnSnowBurst();
    resetTimer = setTimeout(resetSnowman, 3600);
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

    if (!reduceMotion) {
      drawSnow(dt, time);

      var elapsed = now - startTime;
      var cycle = Math.floor(elapsed / cycleMs);
      var pos = elapsed - cycle * cycleMs;

      if (cycle !== lastCycle) {
        lastCycle = cycle;
        hitDone = false;
        if (snowmanEl.classList.contains('is-hit')) {
          resetSnowman();
        }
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
    // Keep the scene static: show the snowman and parked train, no loop.
    trainEl.style.transform = 'translate3d(' + Math.max(20, (window.innerWidth - trainWidth) / 2) + 'px, 0, 0)';
  } else {
    trainEl.style.transform = 'translate3d(' + (-trainWidth - 200) + 'px, 0, 0)';
    drawSnow(0, 0);
    window.requestAnimationFrame(frame);
  }
})();
