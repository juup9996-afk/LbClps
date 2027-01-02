/* 2D actors for the `stage` scene: flat SVG figures in the channel style. Every figure has named parts
   (data-part) that player.js moves frame by frame – legs (walk cycle), body (breathing), head (nod / nuzzle),
   tail, ear (flick) and lid (blink). Pivots are the rotation points of those parts in SVG coordinates.
   A new figure = a new function here with the same part names (parts it lacks are simply not animated).
   Part names player.js knows: legNB/legNF/legFB/legFF (4-leg walk), legL/legR + armL/armR (2-leg walk, wave/point),
   wingL/wingR (flap), body (breathe), head (nod), tail (swish), ear (flick), lid (blink), surface (slides sideways =
   planet rotation, needs `surfaceW`), marker/marker2 (shown with `marker: true`), rays (turn), core/halo (pulse).
   `anchor: 'center'` = x/y of the actor is its centre (planets, sun); default is the bottom (stands on the ground). */
window.ACTORS = (() => {
  const O = '#0a1838';  // outline
  let n = 0;

  const COW = {
    holstein: { body: '#f2f7ff', far: '#cbd8ee', spot: '#13213f', muzzle: '#ffc4d3', nose: '#9c4d66', hoof: '#0d1a36', horn: '#ffe7b8', udder: '#ffb3c6', inner: '#ffb3c6' },
    brown: { body: '#c98a57', far: '#a26a3c', spot: '#f6ead8', muzzle: '#f4cfb0', nose: '#7a3f2a', hoof: '#2a1608', horn: '#fff1cf', udder: '#f5b1a4', inner: '#f4cfb0' },
  };

  function cow(variant) {
    const c = COW[variant] || COW.holstein; const id = 'cow' + (++n);
    const leg = (part, x, fill) => `<g data-part="${part}">
        <rect x="${x}" y="168" width="28" height="104" rx="13" fill="${fill}" stroke="${O}" stroke-width="5"/>
        <rect x="${x - 2}" y="260" width="32" height="26" rx="9" fill="${c.hoof}" stroke="${O}" stroke-width="5"/></g>`;
    const tail = 'M92 122 C 66 138, 60 176, 66 212';
    return {
      w: 430, h: 300,
      pivots: { legFB: [134, 176], legFF: [269, 176], legNB: [114, 176], legNF: [249, 176], tail: [92, 122], head: [290, 130], ear: [322, 94], lid: [352, 94], body: [190, 210] },
      svg: `<svg viewBox="0 0 430 300" width="430" height="300" overflow="visible">
        <defs>
          <clipPath id="${id}b"><rect x="80" y="92" width="222" height="118" rx="56"/></clipPath>
          <clipPath id="${id}h"><rect x="312" y="70" width="84" height="104" rx="40"/></clipPath>
        </defs>
        ${leg('legFB', 120, c.far)}${leg('legFF', 255, c.far)}
        <g data-part="tail">
          <path d="${tail}" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/>
          <path d="${tail}" fill="none" stroke="${c.body}" stroke-width="6" stroke-linecap="round"/>
          <path d="M66 204 q -14 14 -6 32 q 12 -4 16 -18 z" fill="${c.spot}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <g data-part="body">
          <ellipse cx="140" cy="206" rx="27" ry="15" fill="${c.udder}" stroke="${O}" stroke-width="5"/>
          <rect x="80" y="92" width="222" height="118" rx="56" fill="${c.body}"/>
          <g clip-path="url(#${id}b)" fill="${c.spot}">
            <path d="M118 84 c 32 -6 54 14 46 40 c -8 22 -42 26 -56 10 c -12 -14 -8 -44 10 -50z"/>
            <path d="M206 140 c 22 -10 48 2 50 24 c 2 24 -26 40 -48 32 c -20 -8 -24 -46 -2 -56z"/>
            <path d="M262 92 c 16 -4 34 8 30 26 c -4 14 -24 16 -34 6 c -8 -10 -6 -28 4 -32z"/>
            <path d="M80 158 c 16 -2 28 12 22 28 c -6 12 -24 14 -32 2z"/>
          </g>
          <rect x="80" y="92" width="222" height="118" rx="56" fill="none" stroke="${O}" stroke-width="5"/>
        </g>
        ${leg('legNB', 100, c.body)}${leg('legNF', 235, c.body)}
        <g data-part="head">
          <path d="M272 112 C 290 92, 314 90, 328 100 L 324 162 C 306 170, 284 160, 274 146 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <g data-part="ear">
            <path d="M322 94 C 300 76, 280 80, 276 92 C 290 104, 308 106, 322 102 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M313 96 C 300 88, 290 89, 287 94 C 296 100, 305 101, 313 100 Z" fill="${c.inner}"/>
          </g>
          <path d="M338 78 c -4 -14 4 -26 15 -29 c -5 9 -5 18 -1 27z" fill="${c.horn}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M374 76 c 4 -13 -2 -24 -12 -28 c 4 9 3 17 -1 26z" fill="${c.horn}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <rect x="312" y="70" width="84" height="104" rx="40" fill="${c.body}"/>
          <path clip-path="url(#${id}h)" d="M330 66 c 22 -6 42 6 40 26 c -2 16 -26 20 -38 10 c -10 -8 -12 -32 -2 -36z" fill="${c.spot}"/>
          <rect x="312" y="70" width="84" height="104" rx="40" fill="none" stroke="${O}" stroke-width="5"/>
          <ellipse cx="362" cy="150" rx="41" ry="29" fill="${c.muzzle}" stroke="${O}" stroke-width="5"/>
          <ellipse cx="349" cy="150" rx="5" ry="7.5" fill="${c.nose}"/><ellipse cx="376" cy="150" rx="5" ry="7.5" fill="${c.nose}"/>
          <circle cx="352" cy="106" r="12.5" fill="#fff" stroke="${O}" stroke-width="4"/>
          <circle cx="356" cy="107" r="7" fill="${O}"/><circle cx="358.5" cy="103.5" r="2.4" fill="#fff"/>
          <g data-part="lid"><path d="M338 106 a 14 14 0 0 1 28 0 z" fill="${c.body}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
        </g>
      </svg>`,
    };
  }

  /* ---------- planet: rotating surface inside a clipped disc. Parts: surface (slides = rotation), marker ---------- */
  const PLANET = {
    mercury: { base: '#a3abbd', dark: '#727c92', light: '#c9cfdb', kind: 'craters' },
    moon: { base: '#c9cfdb', dark: '#97a0b2', light: '#e6eaf2', kind: 'craters' },
    earth: { base: '#2f7fe0', dark: '#3fbf86', light: '#e9f4ff', kind: 'land' },
    mars: { base: '#d9653b', dark: '#a8452a', light: '#f0a37c', kind: 'craters' },
    venus: { base: '#e8c47a', dark: '#c9a35a', light: '#f6e2b0', kind: 'bands' },
    jupiter: { base: '#e2b98a', dark: '#b9825a', light: '#f6dcbc', kind: 'bands' },
    neptune: { base: '#3d6ff0', dark: '#2a4fc0', light: '#8fb0ff', kind: 'bands' },
    pluto: { base: '#e6c9a0', dark: '#8f4f36', light: '#fff3e0', kind: 'pluto' },
    charon: { base: '#bdb7b0', dark: '#8f8880', light: '#ddd8d2', kind: 'craters' },
  };
  function planet(variant) {
    const c = PLANET[variant] || PLANET.mercury; const id = 'pl' + (++n); const R = 120, D = 2 * R, P = 20;
    // surface pattern is drawn twice side by side (width 2D) so sliding it by D loops seamlessly
    const feat = ox => c.kind === 'land' ? `
        <path d="M${ox + 30} 70 c 30 -20 70 -10 80 20 c 10 30 -20 40 -10 70 c 6 24 -30 40 -50 20 c -22 -20 -50 -30 -40 -70 c 4 -20 10 -34 20 -40z" fill="${c.dark}"/>
        <path d="M${ox + 150} 40 c 30 -6 60 10 56 36 c -4 22 -34 18 -44 40 c -8 18 -30 10 -30 -14 c 0 -26 -4 -56 18 -62z" fill="${c.dark}"/>
        <path d="M${ox + 120} 170 c 26 -6 50 6 46 26 c -4 16 -40 20 -54 8 c -10 -10 -6 -30 8 -34z" fill="${c.dark}"/>
        <path d="M${ox + 10} 130 q 40 -12 80 0" stroke="${c.light}" stroke-width="9" stroke-linecap="round" fill="none" opacity=".7"/>
        <path d="M${ox + 140} 120 q 40 -12 70 4" stroke="${c.light}" stroke-width="8" stroke-linecap="round" fill="none" opacity=".6"/>`
      : c.kind === 'pluto' ? `
        <path d="M${ox - 4} 120 c 20 -22 60 -26 86 -14 c 18 8 22 30 6 40 c -20 12 -50 8 -70 18 c -10 5 -24 -2 -24 -14z" fill="${c.dark}"/>
        <path d="M${ox + 96} 150 c 10 -8 26 -6 30 4 c 4 10 -10 16 -22 14 c -10 -2 -14 -10 -8 -18z" fill="${c.dark}" opacity=".8"/>
        <path d="M${ox + 158} 166 C ${ox + 116} 140, ${ox + 104} 100, ${ox + 128} 86 C ${ox + 144} 78, ${ox + 156} 90, ${ox + 160} 102 C ${ox + 164} 88, ${ox + 178} 78, ${ox + 194} 88 C ${ox + 214} 102, ${ox + 200} 140, ${ox + 158} 166 Z" fill="${c.light}"/>
        <circle cx="${ox + 60}" cy="46" r="12" fill="${c.dark}" opacity=".35"/><circle cx="${ox + 200}" cy="44" r="9" fill="${c.dark}" opacity=".3"/>
        <circle cx="${ox + 40}" cy="196" r="10" fill="${c.dark}" opacity=".3"/>`
      : c.kind === 'bands' ? [30, 75, 120, 165, 205].map((y, i) => `<path d="M${ox} ${y} q ${D / 4} ${i % 2 ? 10 : -10} ${D / 2} 0 t ${D / 2} 0" stroke="${i % 2 ? c.dark : c.light}" stroke-width="${16 + (i % 3) * 6}" fill="none" opacity=".75"/>`).join('')
      : [[40, 60, 22], [110, 140, 30], [170, 50, 16], [60, 180, 18], [190, 160, 24], [140, 95, 11], [20, 120, 13]]
          .map(([x, y, r]) => `<circle cx="${ox + x}" cy="${y}" r="${r}" fill="${c.dark}"/><circle cx="${ox + x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}" fill="${c.base}" opacity=".55"/>`).join('');
    return {
      w: D + 2 * P, h: D + 2 * P, anchor: 'center', surfaceW: D,
      pivots: { surface: [P + R, P + R] },
      svg: `<svg viewBox="0 0 ${D + 2 * P} ${D + 2 * P}" width="${D + 2 * P}" height="${D + 2 * P}" overflow="visible">
        <defs>
          <clipPath id="${id}c"><circle cx="${P + R}" cy="${P + R}" r="${R}"/></clipPath>
          <radialGradient id="${id}g" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
        </defs>
        <circle cx="${P + R}" cy="${P + R}" r="${R}" fill="${c.base}"/>
        <g clip-path="url(#${id}c)"><g transform="translate(${P} ${P})"><g data-part="surface">${feat(0)}${feat(D)}
          <g data-part="marker" style="display:none"><path d="M${D * 0.5} ${R * 0.62} v -54" stroke="#0a1838" stroke-width="8" stroke-linecap="round"/><path d="M${D * 0.5} ${R * 0.62 - 54} l 46 14 l -46 14 z" fill="#ff7aa8" stroke="#0a1838" stroke-width="4" stroke-linejoin="round"/></g>
          <g data-part="marker2" style="display:none"><path d="M${D * 1.5} ${R * 0.62} v -54" stroke="#0a1838" stroke-width="8" stroke-linecap="round"/><path d="M${D * 1.5} ${R * 0.62 - 54} l 46 14 l -46 14 z" fill="#ff7aa8" stroke="#0a1838" stroke-width="4" stroke-linejoin="round"/></g>
        </g></g></g>
        <circle cx="${P + R}" cy="${P + R}" r="${R}" fill="url(#${id}g)"/>
        <circle cx="${P + R}" cy="${P + R}" r="${R}" fill="none" stroke="${O}" stroke-width="6"/>
      </svg>`,
    };
  }

  /* ---------- globe: Earth seen from the side with a tilted axis (23.4°, top leans right), equator and night side.
     variant = which side is in shadow: 'nightright' | 'nightleft' | 'day'. North pole has a small gold "N" cap. ---------- */
  function globe(variant) {
    const id = 'gl' + (++n); const R = 120, P = 56, S = 2 * R + 2 * P, C = S / 2, TILT = 23.4;
    const c = PLANET.earth;
    const night = variant === 'nightleft' ? `M${C} ${C - R} A ${R} ${R} 0 0 0 ${C} ${C + R} Z`
      : variant === 'day' ? '' : `M${C} ${C - R} A ${R} ${R} 0 0 1 ${C} ${C + R} Z`;
    return {
      w: S, h: S, anchor: 'center', pivots: { body: [C, C] },
      svg: `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" overflow="visible">
        <defs>
          <clipPath id="${id}c"><circle cx="${C}" cy="${C}" r="${R}"/></clipPath>
          <radialGradient id="${id}g" cx="38%" cy="34%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
        </defs>
        <g data-part="body">
          <circle cx="${C}" cy="${C}" r="${R}" fill="${c.base}"/>
          <g clip-path="url(#${id}c)">
            <g transform="rotate(${TILT} ${C} ${C})">
              <path d="M${C - 70} ${C - 96} c 34 -18 78 -14 96 6 c 14 18 -6 34 -28 38 c -22 4 -30 22 -52 18 c -26 -4 -44 -40 -16 -62z" fill="${c.dark}"/>
              <path d="M${C + 34} ${C - 52} c 30 -8 62 8 58 34 c -4 22 -30 22 -40 40 c -8 16 -30 8 -30 -16 c 0 -24 -8 -50 12 -58z" fill="${c.dark}"/>
              <path d="M${C - 58} ${C + 22} c 26 -8 52 6 46 30 c -6 24 -12 44 -32 48 c -18 4 -22 -24 -26 -44 c -4 -18 -2 -30 12 -34z" fill="${c.dark}"/>
              <path d="M${C + 38} ${C + 46} c 22 -4 40 8 36 24 c -4 14 -32 18 -44 8 c -10 -10 -6 -28 8 -32z" fill="${c.dark}"/>
              <ellipse cx="${C}" cy="${C - R + 10}" rx="${R * 0.5}" ry="16" fill="#f4f8ff"/>
              <ellipse cx="${C}" cy="${C + R - 10}" rx="${R * 0.5}" ry="16" fill="#f4f8ff"/>
              <path d="M${C - R} ${C} Q ${C} ${C + 22} ${C + R} ${C}" stroke="#ffe08a" stroke-width="5" stroke-dasharray="14 10" fill="none" opacity=".9"/>
            </g>
            ${night ? `<path d="${night}" fill="#061230" opacity=".68"/>` : ''}
          </g>
          <circle cx="${C}" cy="${C}" r="${R}" fill="url(#${id}g)"/>
          <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${O}" stroke-width="6"/>
          <g transform="rotate(${TILT} ${C} ${C})">
            <line x1="${C}" y1="${C - R - 40}" x2="${C}" y2="${C + R + 40}" stroke="#e9f4ff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${R * 2 + 80}" opacity=".95"/>
            <g transform="translate(${C} ${C - R - 40})"><circle r="22" fill="#ffc94d" stroke="${O}" stroke-width="5"/>
              <text x="0" y="9" text-anchor="middle" font-size="26" font-weight="800" font-family="Inter, Arial, sans-serif" fill="${O}" transform="rotate(${-TILT})">N</text></g>
          </g>
        </g>
      </svg>`,
    };
  }

  /* ---------- sun: glowing disc, rotating rays ---------- */
  function sun() {
    const id = 'sun' + (++n); const R = 110, S = 380, C = S / 2;
    const rays = Array.from({ length: 12 }, (_, i) => { const a = i * 30; return `<path d="M${C} ${C - R - 26} l 16 -46 l 16 46 z" transform="rotate(${a} ${C} ${C}) translate(-16 0)" fill="#ffb547"/>`; }).join('');
    return {
      w: S, h: S, anchor: 'center', pivots: { rays: [C, C], core: [C, C] },
      svg: `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" overflow="visible">
        <defs><radialGradient id="${id}g" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffd257"/><stop offset="1" stop-color="#ff9a3c"/></radialGradient>
        <radialGradient id="${id}h" r="50%"><stop offset=".55" stop-color="#ffb547" stop-opacity=".45"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient></defs>
        <circle data-part="halo" cx="${C}" cy="${C}" r="${C}" fill="url(#${id}h)"/>
        <g data-part="rays">${rays}</g>
        <g data-part="core"><circle cx="${C}" cy="${C}" r="${R}" fill="url(#${id}g)" stroke="#e07a1f" stroke-width="5"/></g>
      </svg>`,
    };
  }

  /* ---------- person: friendly flat figure. Parts: legL/legR, armL/armR (swing, wave), head (nod), lid (blink), body ---------- */
  const PERSON = {
    a: { skin: '#f2c7a5', hair: '#3b2a20', shirt: '#3b82f6', pants: '#1e3a8a', shoe: '#0d1a36' },
    b: { skin: '#c68a5e', hair: '#1a1210', shirt: '#22c3a6', pants: '#273a6b', shoe: '#0d1a36', long: true },
    c: { skin: '#8d5a3b', hair: '#0f0a08', shirt: '#f59e0b', pants: '#1f2f57', shoe: '#0d1a36' },
    d: { skin: '#f7d9c0', hair: '#d9a441', shirt: '#ec4899', pants: '#2b3f73', shoe: '#0d1a36', long: true },
    e: { skin: '#e0ac85', hair: '#6b4a32', shirt: '#8b5cf6', pants: '#1e3a8a', shoe: '#0d1a36' },
  };
  function person(variant) {
    const c = PERSON[variant] || PERSON.a;
    const leg = (part, x) => `<g data-part="${part}"><rect x="${x}" y="250" width="30" height="92" rx="14" fill="${c.pants}" stroke="${O}" stroke-width="5"/><path d="M${x - 4} 330 h 40 a 8 8 0 0 1 8 8 v 4 a 6 6 0 0 1 -6 6 h -42 a 6 6 0 0 1 -6 -6 v -6 a 6 6 0 0 1 6 -6z" fill="${c.shoe}" stroke="${O}" stroke-width="4"/></g>`;
    const arm = (part, x) => `<g data-part="${part}"><rect x="${x}" y="158" width="26" height="100" rx="13" fill="${c.shirt}" stroke="${O}" stroke-width="5"/><circle cx="${x + 13}" cy="262" r="15" fill="${c.skin}" stroke="${O}" stroke-width="5"/></g>`;
    return {
      w: 200, h: 352,
      pivots: { legL: [81, 254], legR: [119, 254], armL: [52, 166], armR: [150, 166], head: [101, 140], body: [101, 250], lid: [0, 0] },
      svg: `<svg viewBox="0 0 200 352" width="200" height="352" overflow="visible">
        ${arm('armR', 137)}${leg('legR', 104)}${leg('legL', 66)}
        <g data-part="body"><path d="M56 170 q 0 -22 22 -24 h 46 q 22 2 22 24 v 74 q 0 16 -16 16 h -58 q -16 0 -16 -16z" fill="${c.shirt}" stroke="${O}" stroke-width="5"/>
          <path d="M84 148 q 17 16 34 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
        ${arm('armL', 39)}
        <g data-part="head">
          ${c.long ? `<path d="M48 92 q -4 64 12 70 h 82 q 16 -6 12 -70z" fill="${c.hair}" stroke="${O}" stroke-width="5"/>` : ''}
          <circle cx="101" cy="88" r="52" fill="${c.skin}" stroke="${O}" stroke-width="5"/>
          <path d="M49 84 q 2 -50 52 -50 q 50 0 52 50 q -20 -26 -52 -24 q -34 -2 -52 24z" fill="${c.hair}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <circle cx="83" cy="92" r="6.5" fill="${O}"/><circle cx="119" cy="92" r="6.5" fill="${O}"/>
          <circle cx="85" cy="90" r="2" fill="#fff"/><circle cx="121" cy="90" r="2" fill="#fff"/>
          <g data-part="lid"><rect x="74" y="84" width="18" height="12" rx="6" fill="${c.skin}"/><rect x="110" y="84" width="18" height="12" rx="6" fill="${c.skin}"/><path d="M76 92 h 14 M112 92 h 14" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
          <path d="M88 112 q 13 11 26 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
          <circle cx="72" cy="108" r="7" fill="#ff8fab" opacity=".45"/><circle cx="130" cy="108" r="7" fill="#ff8fab" opacity=".45"/>
        </g>
      </svg>`,
    };
  }

  /* ---------- bird: small songbird / tropical bird, side view facing right.
     Parts: wingL (near wing, flaps – `flap: 0` = perched, `flapSpeed`), wingR (far wing), tail, head (nod), lid, body,
     legL/legR (hop step when it walks). Flying = `motion: "float"` + `moves`; perched = `flap: 0`. ---------- */
  const BIRD = {
    blue: { body: '#3b82f6', belly: '#cfe6ff', wing: '#1e4fbf', far: '#183f99', tail: '#1e4fbf', beak: '#f59e0b', leg: '#f59e0b' },
    teal: { body: '#22c3a6', belly: '#d7fff6', wing: '#13897a', far: '#0f6e62', tail: '#13897a', beak: '#f59e0b', leg: '#f59e0b' },
    red: { body: '#ef4444', belly: '#ffd9cf', wing: '#b91c1c', far: '#8f1515', tail: '#b91c1c', beak: '#fbbf24', leg: '#fbbf24' },
    eagle: { body: '#8a5c38', belly: '#e8c27a', wing: '#5e3d24', far: '#4a2f1b', tail: '#5e3d24', beak: '#ffc94d', leg: '#ffc94d' },
  };
  function bird(variant) {
    const c = BIRD[variant] || BIRD.blue;
    const wing = (fill) => `<path d="M118 96 C 98 84, 62 92, 44 118 C 64 124, 92 128, 116 116 Z" fill="${fill}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
    const leg = (part, x) => `<g data-part="${part}"><path d="M${x} 146 L ${x - 2} 184" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${x} 146 L ${x - 2} 184" stroke="${c.leg}" stroke-width="4" stroke-linecap="round"/>
      <path d="M${x - 16} 188 h 26" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 16} 188 h 26" stroke="${c.leg}" stroke-width="4" stroke-linecap="round"/></g>`;
    return {
      w: 230, h: 196,
      pivots: { wingL: [116, 100], wingR: [120, 92], tail: [66, 118], head: [150, 96], body: [112, 150], legL: [104, 146], legR: [126, 146], lid: [0, 0] },
      svg: `<svg viewBox="0 0 230 196" width="230" height="196" overflow="visible">
        <g data-part="wingR" opacity=".95"><path d="M124 88 C 108 66, 74 64, 54 84 C 74 96, 100 102, 124 98 Z" fill="${c.far}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <g data-part="tail"><path d="M72 112 C 50 118, 22 134, 8 150 C 30 152, 52 144, 78 130 Z" fill="${c.tail}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M70 120 C 50 132, 34 150, 26 166 C 44 160, 62 146, 80 132 Z" fill="${c.tail}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        ${leg('legL', 104)}${leg('legR', 128)}
        <g data-part="body">
          <path d="M64 118 C 62 90, 92 74, 128 76 C 162 78, 178 104, 170 128 C 162 150, 132 160, 104 156 C 80 152, 66 138, 64 118 Z" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <path d="M122 150 C 146 150, 164 138, 168 120 C 160 112, 146 112, 136 120 C 126 130, 112 142, 104 152 C 110 153, 116 152, 122 150 Z" fill="${c.belly}"/>
        </g>
        <g data-part="wingL">${wing(c.wing)}<path d="M104 104 C 88 104, 72 110, 62 118 M108 112 C 94 114, 82 118, 74 122" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>
        <g data-part="head">
          <circle cx="166" cy="70" r="34" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <path d="M152 44 C 150 30, 160 22, 170 24 C 164 30, 166 36, 170 40 C 172 32, 180 28, 188 32 C 180 36, 180 42, 182 46" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M196 62 L 226 72 L 196 82 Z" fill="${c.beak}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M197 72 L 220 72" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="178" cy="64" r="7.5" fill="${O}"/><circle cx="180.5" cy="61.5" r="2.4" fill="#fff"/>
          <g data-part="lid"><circle cx="178" cy="64" r="9" fill="${c.body}"/><path d="M170 65 h 16" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
          <circle cx="166" cy="84" r="7" fill="#ff8fab" opacity=".45"/>
        </g>
      </svg>`,
    };
  }

  /* ---------- maze: square labyrinth seen from above (anchor centre). Part `trail` = golden thread from the entrance
     (bottom) to the centre room, drawn bit by bit with `trail: {at, dur}`. The centre room is free for an icon actor. ---------- */
  function maze() {
    const walls = ['M240 400 H400 V20 H20 V400 H180', 'M180 75 H75 V345 H345 V75 H240', 'M240 290 H290 V130 H130 V290 H180',
      'M345 210 H400', 'M75 210 H130'];
    const wall = d => `<path d="${d}" fill="none" stroke="${O}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
    const top = d => `<path d="${d}" fill="none" stroke="#86aef0" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    return {
      w: 420, h: 420, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 420 420" width="420" height="420" overflow="visible">
        <rect x="4" y="4" width="412" height="412" rx="30" fill="#13224a" stroke="${O}" stroke-width="6"/>
        <rect x="138" y="138" width="144" height="144" rx="10" fill="#1d3166"/>
        <path data-part="trail" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="M210 452 V372 H47 V47 H210 V102 H317 V317 H210 V252"
          fill="none" stroke="#ffc94d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        ${walls.map(wall).join('')}${walls.map(top).join('')}
      </svg>`,
    };
  }


  /* ---------- jar: vacuum bell jar with a beaker of water + pump. Parts: air (dots – fade out with `pump`),
     needle (pressure gauge, turns down with `pump`), bubbles (rise with `boil`), ice (fades in with `freeze`) ---------- */
  function jar() {
    const air = [[80, 90], [130, 70], [205, 62], [262, 84], [300, 130], [92, 150], [160, 120], [236, 132], [284, 196],
      [70, 214], [118, 196], [300, 252], [74, 280], [292, 320], [196, 188]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#86aef0" opacity=".75"/>`).join('');
    const bub = [[140, 9], [162, 6], [184, 8], [205, 5], [226, 9], [150, 5], [196, 7], [236, 6], [172, 5], [214, 7]]
      .map(([x, r]) => `<circle cx="${x}" cy="378" r="${r}" fill="#dcecff" fill-opacity=".25" stroke="#eaf4ff" stroke-width="3" opacity="0"/>`).join('');
    const crystal = (x, y, s) => `<path d="M${x} ${y - s} V${y + s} M${x - s * .87} ${y - s / 2} L${x + s * .87} ${y + s / 2} M${x - s * .87} ${y + s / 2} L${x + s * .87} ${y - s / 2}" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`;
    return { w: 460, h: 440, pivots: { needle: [412, 336] },
      svg: `<svg viewBox="0 0 460 440" width="460" height="440" overflow="visible">
        <rect x="16" y="392" width="338" height="30" rx="9" fill="#2a4a8a" stroke="${O}" stroke-width="5"/>
        <path d="M354 407 H376" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M354 407 H376" stroke="#6f86b8" stroke-width="8" stroke-linecap="round"/>
        <rect x="372" y="300" width="80" height="122" rx="12" fill="#1d3166" stroke="${O}" stroke-width="5"/>
        <circle cx="412" cy="336" r="26" fill="#0f1d40" stroke="#86aef0" stroke-width="4"/>
        <path d="M394 346 A20 20 0 0 1 430 346" fill="none" stroke="#2f4f8f" stroke-width="3"/>
        <g data-part="needle"><path d="M412 336 L432 318" stroke="#ffc94d" stroke-width="5" stroke-linecap="round"/></g>
        <circle cx="412" cy="336" r="5" fill="#ffc94d"/>
        <rect x="390" y="376" width="44" height="30" rx="6" fill="#13224a" stroke="#86aef0" stroke-width="3"/>
        <path d="M120 250 V378 Q120 392 134 392 H236 Q250 392 250 378 V250" fill="#13224a" fill-opacity=".55" stroke="${O}" stroke-width="10"/>
        <path d="M126 300 H244 V378 Q244 386 236 386 H134 Q126 386 126 378 Z" fill="#3d8bff"/>
        <path d="M126 300 H244" stroke="#9cc6ff" stroke-width="5"/>
        <g data-part="bubbles">${bub}</g>
        <g data-part="ice" opacity="0">
          <path d="M126 286 H244 V322 Q214 330 185 322 Q156 314 126 324 Z" fill="#dff1ff" stroke="#ffffff" stroke-width="3"/>
          <path d="M140 296 L152 312 M196 292 L206 308 M226 298 L232 314" stroke="#9cc6ff" stroke-width="3" stroke-linecap="round"/>
          ${crystal(160, 262, 12)}${crystal(214, 248, 10)}
        </g>
        <path d="M120 250 V378 Q120 392 134 392 H236 Q250 392 250 378 V250" fill="none" stroke="#86aef0" stroke-width="5"/>
        <g data-part="air">${air}</g>
        <path d="M46 392 V176 A139 139 0 0 1 324 176 V392" fill="#86aef0" fill-opacity=".1" stroke="${O}" stroke-width="12"/>
        <path d="M46 392 V176 A139 139 0 0 1 324 176 V392" fill="none" stroke="#9cc0f5" stroke-width="6"/>
        <path d="M78 330 V180 A108 108 0 0 1 132 86" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="9" stroke-linecap="round"/>
        <rect x="170" y="22" width="30" height="20" rx="6" fill="#2a4a8a" stroke="${O}" stroke-width="5"/>
      </svg>` };
  }

  /* ---------- pterosaur: flying reptile, side view facing right, wings up. Parts: wingL (near wing) + wingF (far wing)
     flap together (`flap`, `flapSpeed` like the bird), head (nod), finger (the long wing finger – shown brighter with
     `finger: <time>`). Variants: teal, blue, sand ---------- */
  const PTERO = {
    teal: { body: '#2bb3a3', belly: '#bff3e8', wing: '#3d8bff', far: '#2559b8', crest: '#ff8a3d', beak: '#f6d27a' },
    blue: { body: '#4c7fe0', belly: '#d6e4ff', wing: '#22c3a6', far: '#14806f', crest: '#ffc94d', beak: '#f6d27a' },
    sand: { body: '#c99a5b', belly: '#f6e3c4', wing: '#d97a3a', far: '#9c5424', crest: '#3d8bff', beak: '#f6e3c4' },
  };
  function pterosaur(variant) {
    const c = PTERO[variant] || PTERO.teal;
    return {
      w: 440, h: 250,
      pivots: { wingL: [236, 152], wingF: [222, 150], head: [300, 128], body: [210, 170] },
      svg: `<svg viewBox="0 0 440 250" width="440" height="250" overflow="visible">
        <g data-part="wingF"><path d="M226 148 L 200 96 L 156 66 L 70 34 C 98 78, 136 122, 172 168 Z" fill="${c.far}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <path d="M162 186 C 148 200, 132 210, 116 214 M176 188 C 166 204, 152 218, 138 224" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
        <path d="M162 186 C 148 200, 132 210, 116 214 M176 188 C 166 204, 152 218, 138 224" fill="none" stroke="${c.body}" stroke-width="5" stroke-linecap="round"/>
        <path d="M262 158 C 284 148, 296 138, 306 124" fill="none" stroke="${O}" stroke-width="30" stroke-linecap="round"/>
        <path d="M262 158 C 284 148, 296 138, 306 124" fill="none" stroke="${c.body}" stroke-width="20" stroke-linecap="round"/>
        <g data-part="body">
          <path d="M138 174 C 146 152, 196 142, 246 146 C 278 150, 292 164, 284 178 C 270 196, 204 200, 164 192 C 148 188, 136 182, 138 174 Z" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <path d="M170 186 C 206 192, 252 190, 276 178 C 262 186, 214 194, 170 186 Z" fill="${c.belly}"/>
          <path d="M142 172 L 112 168 L 140 180 Z" fill="${c.body}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <g data-part="head">
          <path d="M298 108 C 282 82, 258 62, 228 52 C 254 82, 276 104, 292 122 Z" fill="${c.crest}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M292 116 C 304 100, 332 98, 350 108 L 432 126 L 350 132 C 330 140, 302 138, 292 126 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M350 110 L 432 126 L 350 131 Z" fill="${c.beak}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M346 121 L 420 126" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="322" cy="114" r="7" fill="${O}"/><circle cx="324.5" cy="111.5" r="2.3" fill="#fff"/>
        </g>
        <g data-part="wingL">
          <path d="M240 152 L 216 90 L 172 56 L 60 14 C 92 70, 132 124, 164 182 Z" fill="${c.wing}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M200 132 C 168 104, 130 76, 92 52 M188 160 C 160 128, 130 98, 104 74" fill="none" stroke="${O}" stroke-width="2.5" opacity=".35" stroke-linecap="round"/>
          <path d="M240 152 L 216 90 L 172 56" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M240 152 L 216 90 L 172 56" fill="none" stroke="${c.body}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <g data-part="finger"><path d="M172 56 L 60 14" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
            <path data-part="fingerGlow" data-c="${c.body}" d="M172 56 L 60 14" fill="none" stroke="${c.body}" stroke-width="4.5" stroke-linecap="round"/></g>
          <path d="M172 56 l 6 -16 M172 56 l 14 -8 M172 56 l 16 2" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        </g>
      </svg>`,
    };
  }

  /* ---------- reindeer: side view facing right (like the cow). Parts: legs (walk), tail, body, head, ear, lid,
     iris + eyeGlow (eye shine: `eyes: "gold"|"blue"` or {from, to, at, dur} – the tapetum changes colour with the season),
     antlers (`shed: <time>` = antlers drop off and fade). Variants: brown, grey ---------- */
  const DEER = {
    brown: { body: '#9a6a45', dark: '#6f4a2f', mane: '#eadcc6', far: '#7d5537', hoof: '#3a2a20', antler: '#ecdcb8', nose: '#2b201a' },
    grey: { body: '#a89a8a', dark: '#7c6f62', mane: '#f2ece2', far: '#8a7d70', hoof: '#3a2f28', antler: '#f1e6cc', nose: '#2b201a' },
  };
  function reindeer(variant) {
    const c = DEER[variant] || DEER.brown;
    const leg = (part, x, fill) => `<g data-part="${part}">
        <rect x="${x}" y="176" width="20" height="98" rx="9" fill="${fill}" stroke="${O}" stroke-width="5"/>
        <rect x="${x - 3}" y="262" width="26" height="20" rx="7" fill="${c.hoof}" stroke="${O}" stroke-width="5"/></g>`;
    const ant = (d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="${c.antler}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return {
      w: 430, h: 300,
      pivots: { legFB: [128, 180], legFF: [262, 180], legNB: [110, 180], legNF: [244, 180], tail: [88, 124], head: [300, 128], ear: [326, 92], lid: [354, 96], body: [190, 196] },
      svg: `<svg viewBox="0 0 430 300" width="430" height="300" overflow="visible">
        ${leg('legFB', 118, c.far)}${leg('legFF', 252, c.far)}
        <g data-part="tail"><path d="M90 122 C 74 116, 64 126, 68 140 C 80 142, 90 134, 92 128 Z" fill="${c.mane}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
        <g data-part="body">
          <rect x="82" y="102" width="214" height="94" rx="47" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <path d="M112 186 C 160 196, 220 196, 262 186" fill="none" stroke="${c.dark}" stroke-width="6" stroke-linecap="round" opacity=".55"/>
          <path d="M250 110 C 286 112, 304 140, 300 176 C 292 196, 278 206, 266 210 L 262 198 L 252 208 L 248 194 L 238 202 C 236 170, 238 132, 250 110 Z" fill="${c.mane}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        </g>
        ${leg('legNB', 100, c.body)}${leg('legNF', 234, c.body)}
        <g data-part="head">
          <path d="M262 132 C 272 108, 292 86, 314 80 L 332 126 C 314 138, 292 150, 272 160 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <g data-part="antlers">
            ${ant('M342 78 C 336 54, 322 34, 300 18 M330 50 C 316 44, 302 46, 292 52 M318 34 C 322 20, 318 8, 312 -2 M300 18 C 290 10, 280 8, 270 10')}
            ${ant('M356 76 C 356 50, 350 28, 338 10 M354 48 C 364 40, 372 32, 376 22 M346 26 C 338 18, 332 14, 324 14')}
          </g>
          <g data-part="ear"><path d="M330 90 C 314 72, 298 70, 292 76 C 300 90, 316 96, 330 96 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M322 90 C 312 82, 304 81, 300 84 C 306 90, 314 92, 322 92 Z" fill="${c.mane}"/></g>
          <path d="M314 88 C 326 72, 352 70, 368 82 L 400 110 C 412 122, 406 142, 388 144 L 352 144 C 330 142, 314 126, 310 106 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M372 128 C 384 134, 396 134, 404 128" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
          <ellipse cx="400" cy="114" rx="10" ry="8.5" fill="${c.nose}"/>
          <circle data-part="eyeGlow" cx="354" cy="98" r="19" fill="#ffc94d" opacity=".25"/>
          <circle cx="354" cy="98" r="11" fill="${O}"/>
          <circle data-part="iris" cx="355" cy="98" r="6.5" fill="#ffc94d"/>
          <circle cx="357.5" cy="95" r="2.3" fill="#fff"/>
          <g data-part="lid"><path d="M342 98 a 12 12 0 0 1 24 0 z" fill="${c.body}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
        </g>
      </svg>`,
    };
  }


  /* ---------- penguin: Adélie-style penguin, side view facing right (black head with white eye-ring, white belly).
     Parts: legL/legR (feet, waddle walk – the whole body rocks), armL/armR (flippers: swing, `wave` = flap up),
     head (nod), body, lid (blink), stone (pebble in the beak, shown with `carry: <time> | {at, until} | [...]`).
     Variants: adelie, blue (lighter back) ---------- */
  const PENGUIN = {
    adelie: { back: '#1b2a55', far: '#132046', belly: '#eef4ff', foot: '#ff9a6b', beak: '#2a3150', beakTip: '#ff8a5c' },
    blue: { back: '#2f5fb4', far: '#244b91', belly: '#eef4ff', foot: '#ff9a6b', beak: '#2a3150', beakTip: '#ff8a5c' },
  };
  function penguin(variant) {
    const c = PENGUIN[variant] || PENGUIN.adelie;
    const foot = (part, x) => `<g data-part="${part}"><rect x="${x}" y="246" width="15" height="26" rx="7" fill="${c.foot}" stroke="${O}" stroke-width="4"/>
        <path d="M${x - 2} 268 h 34 a 6 6 0 0 1 0 12 h -34 a 6 6 0 0 1 0 -12 z" fill="${c.foot}" stroke="${O}" stroke-width="4"/></g>`;
    return {
      w: 220, h: 282, waddle: true,
      pivots: { legL: [104, 250], legR: [126, 250], armL: [104, 124], armR: [96, 120], head: [120, 104], body: [112, 268], lid: [0, 0] },
      svg: `<svg viewBox="0 0 220 282" width="220" height="282" overflow="visible">
        <g data-part="armR"><path d="M98 116 C 78 132, 68 178, 70 216 C 82 208, 98 172, 108 130 Z" fill="${c.far}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
        ${foot('legR', 120)}${foot('legL', 96)}
        <g data-part="body">
          <path d="M72 118 C 64 72, 90 44, 120 44 C 152 44, 170 74, 166 120 C 176 178, 172 236, 152 260 C 132 276, 92 276, 76 260 C 56 236, 60 178, 72 118 Z" fill="${c.back}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M124 110 C 150 118, 164 156, 162 198 C 160 234, 148 254, 130 262 C 114 266, 102 260, 98 250 C 114 212, 114 150, 124 110 Z" fill="${c.belly}"/>
        </g>
        <g data-part="armL"><path d="M106 120 C 86 140, 80 188, 86 226 C 102 214, 116 172, 118 132 Z" fill="${c.back}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <g data-part="head">
          <circle cx="124" cy="72" r="44" fill="${c.back}" stroke="${O}" stroke-width="5"/>
          <path d="M120 112 C 134 116, 150 112, 160 104" fill="none" stroke="${c.back}" stroke-width="9"/>
          <path d="M156 66 C 174 66, 192 72, 202 80 C 192 86, 174 92, 156 92 Z" fill="${c.beak}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M158 72 C 166 72, 170 74, 172 76 L 172 84 C 168 86, 164 88, 158 88 Z" fill="${c.beakTip}"/>
          <g data-part="stone" style="display:none"><ellipse cx="206" cy="84" rx="13" ry="10" fill="#9fb2cf" stroke="${O}" stroke-width="4"/><ellipse cx="202" cy="80" rx="4" ry="2.6" fill="#dfe8f6"/></g>
          <circle cx="140" cy="62" r="12" fill="#fff" stroke="${O}" stroke-width="3"/>
          <circle cx="143" cy="62" r="6" fill="${O}"/><circle cx="145" cy="60" r="2" fill="#fff"/>
          <g data-part="lid"><circle cx="140" cy="62" r="11" fill="${c.back}"/><path d="M130 63 h 20" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
          <circle cx="152" cy="86" r="5" fill="#ff8fab" opacity=".35"/>
        </g>
      </svg>`,
    };
  }

  /* ---------- nest: a mound of pebbles (Adélie penguin nest), bottom anchor. Parts: st0…st25 (single stones –
     `count` = how many are there at the start, `stones: [{at, n}]` = later the nest has n stones: new ones pop in,
     missing ones vanish; `{at, take: i}` = stone i (0–10 bottom row left→right, 11–19 middle, 20–25 top) is taken away), eggs (shown with `eggs: true`), melt (meltwater flowing around the nest: `melt: {at, dur}`) ---------- */
  function nest() {
    const rows = [[92, 40, 22, 11], [72, 62, 22, 9], [54, 90, 24, 6]];
    const cols = ['#8ea3c4', '#a9bad6', '#7a90b4', '#b7c6df'];
    let st = '', i = 0;
    for (const [y, x0, dx, k] of rows) for (let j = 0; j < k; j++, i++) {
      const x = x0 + j * dx + ((i * 7) % 5) - 2, rx = 13 + (i % 3), ry = 10 + ((i * 5) % 3);
      st += `<g data-part="st${i}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${cols[i % 4]}" stroke="${O}" stroke-width="3.5"/><ellipse cx="${x - 4}" cy="${y - 4}" rx="4" ry="2.4" fill="#e6eef9" opacity=".8"/></g>`;
    }
    return {
      w: 300, h: 110, stones: i, pivots: {},
      svg: `<svg viewBox="0 0 300 110" width="300" height="110" overflow="visible">
        <g data-part="melt" style="opacity:0"><path d="M-90 104 C -60 96, -30 112, 0 104 S 60 96, 90 104 S 150 112, 210 104 S 270 96, 300 104 S 360 112, 390 104" fill="none" stroke="#4fb3ff" stroke-width="9" stroke-linecap="round" stroke-dasharray="26 16"/></g>
        ${st}
        <g data-part="eggs" style="display:none"><ellipse cx="134" cy="34" rx="16" ry="20" fill="#eef4ff" stroke="${O}" stroke-width="4"/><ellipse cx="166" cy="36" rx="16" ry="20" fill="#e2ecfb" stroke="${O}" stroke-width="4"/></g>
      </svg>`,
    };
  }

  /* ---------- shark: side view facing right, friendly. Parts: tail (caudal fin, swishes fast – `swim: true`), body,
     fin (pectoral). Variants: blue, grey, ancient (teal, for early shark-like fish). Use in `water` with `shadow: false`. ---------- */
  const SHARK = {
    blue: { body: '#5b86cf', belly: '#eaf2ff', fin: '#4670b8' },
    grey: { body: '#8ea2c4', belly: '#eef3fb', fin: '#7489ad' },
    ancient: { body: '#3f9aa6', belly: '#dff5f3', fin: '#2f7f8a' },
  };
  function shark(variant) {
    const c = SHARK[variant] || SHARK.blue;
    return {
      w: 460, h: 200, swim: true,
      pivots: { tail: [96, 100], body: [260, 100], fin: [286, 126] },
      svg: `<svg viewBox="0 0 460 200" width="460" height="200" overflow="visible">
        <g data-part="tail"><path d="M104 96 C 84 74, 62 46, 34 22 C 44 54, 52 80, 60 100 C 54 120, 46 140, 40 160 C 64 142, 86 124, 104 108 Z" fill="${c.fin}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <path d="M236 64 C 246 38, 260 18, 282 6 C 282 28, 290 48, 304 64 Z" fill="${c.fin}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M134 86 L 146 62 L 160 84 Z" fill="${c.fin}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M150 116 L 156 138 L 176 122 Z" fill="${c.fin}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <g data-part="body">
          <path d="M92 100 C 132 70, 220 54, 300 58 C 362 62, 412 80, 436 100 C 412 122, 354 138, 292 138 C 212 140, 134 126, 92 104 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M124 112 C 204 128, 332 132, 426 106 C 404 124, 352 136, 292 136 C 214 138, 160 128, 124 112 Z" fill="${c.belly}"/>
          <path d="M338 84 C 332 96, 332 108, 338 118 M350 82 C 344 94, 344 108, 350 118 M362 82 C 356 94, 356 106, 362 116" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
          <circle cx="388" cy="88" r="8" fill="${O}"/><circle cx="390.6" cy="85.4" r="2.6" fill="#fff"/>
          <path d="M366 116 C 382 124, 402 122, 418 110" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
          <path d="M376 119 l 4 7 l 4 -6 M390 120 l 4 7 l 4 -7 M404 116 l 3 6 l 4 -7" fill="#fff" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
        </g>
        <g data-part="fin"><path d="M300 124 C 290 150, 270 170, 244 180 C 254 160, 266 142, 274 126 Z" fill="${c.fin}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
      </svg>`,
    };
  }

  /* ---------- tree: `fern` = one of the first trees (Wattieza, ~385 million years ago: straight trunk, crown of fern-like
     branches, no leaves), `leafy` = a modern round tree. The crown (part head) sways gently. Grow it with
     `scale` small + `moves: [{at, scale}]` (it stands on its base). ---------- */
  function tree(variant) {
    if (variant === 'bare') return bareTree();
    const fern = variant !== 'leafy';
    let crown = '';
    if (fern) {
      const angs = [-100, -72, -46, -20, 6, 32, 58, 84, -126, 110];
      for (const a of angs) {
        const r = Math.PI * (a - 90) / 180, L = a < -100 || a > 100 ? 92 : 118;
        const ex = 120 + Math.cos(r) * L, ey = 112 + Math.sin(r) * L * 0.8 + (Math.abs(a) > 60 ? 26 : 0);
        const mx = 120 + Math.cos(r) * L * 0.5, my = 112 + Math.sin(r) * L * 0.5 - 18;
        const d = `M120 112 Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        crown += `<path d="${d}" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3cc0a8" stroke-width="6" stroke-linecap="round"/>`;
        for (let k = 0.45; k < 1; k += 0.18) {
          const px = (1 - k) * (1 - k) * 120 + 2 * (1 - k) * k * mx + k * k * ex, py = (1 - k) * (1 - k) * 112 + 2 * (1 - k) * k * my + k * k * ey;
          crown += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} l ${(Math.cos(r + 0.9) * 16).toFixed(1)} ${(Math.sin(r + 0.9) * 16).toFixed(1)} M${px.toFixed(1)} ${py.toFixed(1)} l ${(Math.cos(r - 0.9) * 16).toFixed(1)} ${(Math.sin(r - 0.9) * 16).toFixed(1)}" stroke="#2a9c88" stroke-width="5" stroke-linecap="round"/>`;
        }
      }
    } else {
      crown = `<circle cx="84" cy="110" r="58" fill="#2a9c88" stroke="${O}" stroke-width="5"/><circle cx="158" cy="104" r="60" fill="#2a9c88" stroke="${O}" stroke-width="5"/>
        <circle cx="120" cy="66" r="66" fill="#3cc0a8" stroke="${O}" stroke-width="5"/><circle cx="104" cy="52" r="14" fill="#7fe0cc" opacity=".55"/>`;
    }
    const trunk = fern
      ? `<path d="M108 116 C 106 220, 104 320, 96 380 C 88 398, 80 408, 72 414 L 168 414 C 160 408, 152 398, 144 380 C 136 320, 134 220, 132 116 Z" fill="#6f5a48" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
         <path d="M114 150 L 126 162 M112 210 L 126 222 M112 270 L 128 284 M110 330 L 128 344" stroke="${O}" stroke-width="3" opacity=".35" stroke-linecap="round"/>`
      : `<path d="M104 140 C 102 260, 98 360, 86 414 L 154 414 C 142 360, 138 260, 136 140 Z" fill="#6f5a48" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
    return {
      w: 240, h: 420,
      pivots: { head: [120, 116] },
      svg: `<svg viewBox="0 0 240 420" width="240" height="420" overflow="visible">${trunk}<g data-part="head">${crown}</g></svg>`,
    };
  }

  /* ---------- bare tree (tree variant `bare`): winter tree without leaves, 520 × 600, stands on its base. Forks for
     mistletoe balls (SVG coords, base centre = 260/600): A 170/252, B 352/248, C 264/210, D 122/220, E 410/206, F 266/160.
     Stage position of a fork with tree at x, scale s: x·1000 + (fx − 260)·s px, ground − (600 − fy)·s px. ---------- */
  function bareTree() {
    const big = ['M252 350 C 226 300, 190 262, 120 218', 'M268 350 C 296 296, 342 256, 410 206', 'M260 345 C 258 280, 262 200, 268 110'];
    const mid = ['M170 252 C 150 210, 132 170, 120 120', 'M122 220 C 96 206, 70 200, 36 196', 'M352 248 C 368 210, 380 170, 384 112',
      'M410 206 C 440 190, 466 186, 494 178', 'M264 210 C 240 180, 214 150, 196 104', 'M266 160 C 290 128, 316 100, 340 64'];
    const twig = ['M120 120 L 104 84', 'M120 120 L 140 86', 'M36 196 L 14 178', 'M384 112 L 372 76', 'M384 112 L 410 84', 'M494 178 L 512 156',
      'M196 104 L 184 70', 'M340 64 L 336 34', 'M340 64 L 366 48', 'M268 110 L 262 60', 'M268 110 L 286 70', 'M120 218 L 100 246', 'M410 206 L 432 236'];
    const set = [[big, 22], [mid, 13], [twig, 6]];
    const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const outl = set.map(([ds, w]) => ds.map(d => line(d, w + 9, O)).join('')).join('');
    const fill = set.map(([ds, w]) => ds.map(d => line(d, w, '#6f5a48')).join('')).join('');
    return {
      w: 520, h: 600, pivots: {},
      svg: `<svg viewBox="0 0 520 600" width="520" height="600" overflow="visible">${outl}
        <path d="M222 600 C 234 520, 240 430, 244 340 L 276 340 C 280 430, 286 520, 298 600 Z" fill="#6f5a48" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        ${fill}<path d="M252 420 L 262 432 M254 500 L 266 514" stroke="${O}" stroke-width="3" opacity=".35" stroke-linecap="round"/></svg>`,
    };
  }

  /* ---------- mistletoe: evergreen ball of forked twigs with paired leaves and white berries, 240 × 240, anchor centre.
     Put it on a fork of tree `bare` (see there). Parts: body (breathes), berries. ---------- */
  function mistletoe() {
    const cx = 120, cy = 120, f = v => v.toFixed(1);
    const at = (a, r, x, y) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
    let stems = '', leaves = '', berries = '';
    for (let k = 0; k < 9; k++) {
      const a = (k * 40 + (k % 2 ? 12 : -6)) * Math.PI / 180, [fx, fy] = at(a, 40, cx, cy);
      stems += `M${cx} ${cy} L${f(fx)} ${f(fy)} `;
      for (const sg of [-0.45, 0.45]) {
        const b = a + sg, [tx, ty] = at(b, 30, fx, fy);
        stems += `M${f(fx)} ${f(fy)} L${f(tx)} ${f(ty)} `;
        for (const l of [-0.5, 0.5]) {
          const c = b + l, [lx, ly] = at(c, 18, tx, ty);
          leaves += `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="19" ry="8" transform="rotate(${f(c * 180 / Math.PI)} ${f(lx)} ${f(ly)})" fill="${(k + (l > 0)) % 2 ? '#3cc0a8' : '#2a9c88'}" stroke="${O}" stroke-width="4"/>`;
        }
      }
      for (const j of [-1, 1]) { const [bx, by] = at(a + j * 0.9, 8, fx, fy); berries += `<circle cx="${f(bx)}" cy="${f(by)}" r="7.5" fill="#f4f8ff" stroke="${O}" stroke-width="3"/>`; }
    }
    return {
      w: 240, h: 240, anchor: 'center', pivots: { body: [120, 120] },
      svg: `<svg viewBox="0 0 240 240" width="240" height="240" overflow="visible"><g data-part="body">
        <path d="${stems}" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="${stems}" fill="none" stroke="#8fdcae" stroke-width="4" stroke-linecap="round"/>
        ${leaves}<g data-part="berries">${berries}</g></g></svg>`,
    };
  }

  /* ---------- berry: white mistletoe berry (60 × 60, anchor centre); variant `seed` = sticky seed with golden glue threads
     (viscin). Let it fall from a bird's beak onto a branch with `moves`. ---------- */
  function berry(variant) {
    const seed = variant === 'seed';
    return {
      w: 60, h: 60, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 60 60" width="60" height="60" overflow="visible">
        ${seed ? '<path d="M14 36 C 6 44, 8 52, 3 60 M46 36 C 54 44, 51 52, 57 60 M30 50 C 31 55, 28 58, 30 64" fill="none" stroke="#ffd76a" stroke-width="3.5" opacity=".9" stroke-linecap="round"/>' : ''}
        <circle cx="30" cy="30" r="20" fill="${seed ? '#e9f7d4' : '#f4f8ff'}" stroke="${O}" stroke-width="4"/>
        <ellipse cx="23" cy="22" rx="6" ry="4" fill="#fff" opacity=".9"/>
        ${seed ? `<ellipse cx="31" cy="32" rx="9" ry="6" fill="#3cc0a8" stroke="${O}" stroke-width="2.5"/>` : `<circle cx="37" cy="37" r="2.6" fill="${O}" opacity=".6"/>`}</svg>`,
    };
  }

  /* ---------- branch: cut-open branch with mistletoe on top, 860 × 440, anchor centre. Bark outside, wood with 3 water
     pipes (xylem, y 250/292/334). Parts: sinker (the mistletoe's root wedge, grows down with `sink: {at, dur}`),
     flow (water drops run along the pipes and up through the sinker into the plant with `flow: {at, until?, speed?}`),
     plant (mistletoe sprig above the bark, x 430, y 60–196). ---------- */
  function branch() {
    const pipes = [250, 292, 334];
    const tips = [[392, 84, -128], [470, 82, -52], [384, 140, -165], [478, 132, -15], [430, 108, -90]];
    let leaves = '';
    for (const [x, y, d] of tips) for (const o of [-28, 28]) {
      const c = (d + o) * Math.PI / 180, lx = x + Math.cos(c) * 22, ly = y + Math.sin(c) * 22;
      leaves += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="24" ry="10" transform="rotate(${d + o} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="${o > 0 ? '#3cc0a8' : '#2a9c88'}" stroke="${O}" stroke-width="4"/>`;
    }
    const stem = 'M430 196 L430 108 M430 132 L392 84 M430 132 L470 82 M430 164 L384 140 M430 158 L478 132';
    const berries = [[419, 124], [441, 124], [430, 116], [421, 156], [439, 152]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#f4f8ff" stroke="${O}" stroke-width="3"/>`).join('');
    const drop = 'fill="none" stroke="#8fd3ff" stroke-width="9" stroke-linecap="round" stroke-dasharray="10 34"';
    return {
      w: 860, h: 440, anchor: 'center', pivots: { sinker: [430, 196], plant: [430, 196] },
      svg: `<svg viewBox="0 0 860 440" width="860" height="440" overflow="visible">
        <rect x="20" y="190" width="820" height="200" rx="34" fill="#6f5a48" stroke="${O}" stroke-width="6"/>
        <path d="M70 204 q 40 -6 80 0 M220 378 q 50 6 100 0 M600 205 q 50 -6 90 0 M700 377 q 40 6 80 0" stroke="${O}" stroke-width="3" opacity=".35" fill="none"/>
        <rect x="48" y="222" width="764" height="140" rx="14" fill="#b98a5e" stroke="${O}" stroke-width="4"/>
        ${pipes.map(y => `<rect x="56" y="${y - 12}" width="748" height="24" rx="12" fill="#244a80" stroke="${O}" stroke-width="3"/>`).join('')}
        <g data-part="sinker"><path d="M394 192 L 466 192 L 452 328 Q 430 356 408 328 Z" fill="#3cc0a8" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <g data-part="plant"><path d="${stem}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="${stem}" fill="none" stroke="#8fdcae" stroke-width="6" stroke-linecap="round"/>${leaves}${berries}</g>
        <g data-part="flow" style="opacity:0">${pipes.map(y => `<path d="M60 ${y} H 800" ${drop}/>`).join('')}<path d="M430 336 V 112" ${drop}/></g>
      </svg>`,
    };
  }

  /* ---------- bee: honeybee, side view facing right, wings up. Parts: wingL (near wing) + wingR (far wing) flap –
     hovering = `motion: "float"` + `flapSpeed` 30–45 (buzz), sitting = `flap: 0`; body (breathe), head (nod), lid.
     Variants: honey (gold + navy stripes), teal. ---------- */
  const BEE = {
    honey: { body: '#fbbf24', thorax: '#f59e0b', stripe: '#1c2f5e', head: '#26407a' },
    teal: { body: '#5eead4', thorax: '#2cc3a8', stripe: '#1c2f5e', head: '#26407a' },
  };
  function bee(variant) {
    const c = BEE[variant] || BEE.honey; const id = 'bee' + (++n);
    const wing = (d, op) => `<path d="${d}" fill="rgba(214,236,255,${op})" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
    return {
      w: 230, h: 170,
      pivots: { wingL: [124, 66], wingR: [116, 62], body: [100, 110], head: [170, 96], lid: [0, 0] },
      svg: `<svg viewBox="0 0 230 170" width="230" height="170" overflow="visible">
        <defs><clipPath id="${id}a"><ellipse cx="84" cy="104" rx="60" ry="44"/></clipPath></defs>
        <g data-part="wingR">${wing('M116 62 C 104 30, 76 8, 52 14 C 40 30, 64 56, 116 66 Z', 0.55)}</g>
        <path d="M128 124 l -8 30 M146 124 l 0 32 M162 120 l 10 28" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
        <g data-part="body">
          <path d="M30 108 L 6 116 L 28 120 Z" fill="${O}"/>
          <ellipse cx="84" cy="104" rx="60" ry="44" fill="${c.body}"/>
          <g clip-path="url(#${id}a)"><rect x="48" y="50" width="18" height="110" fill="${c.stripe}"/><rect x="84" y="50" width="18" height="110" fill="${c.stripe}"/>
            <rect x="20" y="50" width="12" height="110" fill="${c.stripe}"/><ellipse cx="74" cy="80" rx="40" ry="10" fill="#fff" opacity=".22"/></g>
          <ellipse cx="84" cy="104" rx="60" ry="44" fill="none" stroke="${O}" stroke-width="5"/>
          <circle cx="146" cy="98" r="30" fill="${c.thorax}" stroke="${O}" stroke-width="5"/>
          <path d="M128 82 q 6 -6 12 0 M144 76 q 6 -6 12 0 M136 96 q 6 -6 12 0" fill="none" stroke="${O}" stroke-width="2.5" opacity=".35" stroke-linecap="round"/>
        </g>
        <g data-part="head">
          <path d="M184 72 C 184 50, 192 36, 204 30 M196 76 C 200 56, 212 46, 224 44" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
          <circle cx="204" cy="30" r="6" fill="${O}"/><circle cx="224" cy="44" r="6" fill="${O}"/>
          <circle cx="186" cy="98" r="26" fill="${c.head}" stroke="${O}" stroke-width="5"/>
          <circle cx="194" cy="90" r="9" fill="#fff"/><circle cx="196" cy="90" r="5" fill="${O}"/><circle cx="197.6" cy="88.2" r="1.8" fill="#fff"/>
          <g data-part="lid"><circle cx="194" cy="90" r="10" fill="${c.head}"/><path d="M185 91 h 18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
          <path d="M194 108 q 7 6 14 -1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          <circle cx="180" cy="106" r="5" fill="#ff8fab" opacity=".55"/>
        </g>
        <g data-part="wingL">${wing('M124 66 C 118 28, 96 0, 66 0 C 50 18, 74 56, 124 70 Z', 0.8)}
          <path d="M116 58 C 104 40, 92 26, 78 18" fill="none" stroke="${O}" stroke-width="2.5" opacity=".35" stroke-linecap="round"/></g>
      </svg>`,
    };
  }

  /* ---------- honey: glass jar of golden honey with a blue lid and a hexagon label (bottom anchor). Part body
     (breathe). Make it shine with `highlight`. ---------- */
  function honey() {
    const id = 'hny' + (++n);
    return {
      w: 220, h: 270,
      pivots: { body: [110, 250] },
      svg: `<svg viewBox="0 0 220 270" width="220" height="270" overflow="visible">
        <defs><clipPath id="${id}j"><rect x="22" y="62" width="176" height="200" rx="40"/></clipPath></defs>
        <g data-part="body">
          <rect x="22" y="62" width="176" height="200" rx="40" fill="rgba(190,220,255,.16)"/>
          <g clip-path="url(#${id}j)">
            <path d="M0 104 q 28 -12 55 0 t 55 0 t 55 0 t 55 0 V 280 H 0 Z" fill="#f59e0b"/>
            <path d="M0 104 q 28 -12 55 0 t 55 0 t 55 0 t 55 0 V 122 q -28 -10 -55 0 t -55 0 t -55 0 t -55 0 Z" fill="#fcd34d" opacity=".9"/>
            <ellipse cx="150" cy="200" rx="22" ry="40" fill="#fde68a" opacity=".35"/>
          </g>
          <path d="M80 150 l 30 -17 l 30 17 v 34 l -30 17 l -30 -17 Z" fill="#fff4cf" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M98 160 l 12 -7 l 12 7 v 14 l -12 7 l -12 -7 Z" fill="#f59e0b" opacity=".8"/>
          <rect x="22" y="62" width="176" height="200" rx="40" fill="none" stroke="${O}" stroke-width="5"/>
          <rect x="40" y="86" width="14" height="140" rx="7" fill="#fff" opacity=".28"/>
        </g>
        <rect x="34" y="30" width="152" height="40" rx="12" fill="#3b82f6" stroke="${O}" stroke-width="5"/>
        <path d="M54 40 v 20 M78 40 v 20 M102 40 v 20 M126 40 v 20 M150 40 v 20" stroke="${O}" stroke-width="3" opacity=".3" stroke-linecap="round"/>
      </svg>`,
    };
  }

  /* ---------- comb: honeycomb, a patch of hexagon cells (bottom anchor). Some cells are open (golden honey),
     some capped with pale wax. No moving parts – bees fan over it, droplets rise with fx particles. ---------- */
  function comb() {
    const r = 34, dx = r * Math.sqrt(3), dy = r * 1.5;
    let cells = '';
    const capped = new Set([1, 4, 8, 9, 13, 16, 20]);
    let k = 0;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const cx = 50 + col * dx + (row % 2 ? dx / 2 : 0), cy = 44 + row * dy;
        let pts = '';
        for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30); pts += (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1) + ' '; }
        const cap = capped.has(k++);
        cells += `<polygon points="${pts.trim()}" fill="${cap ? '#fde68a' : '#f59e0b'}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
        cells += cap ? `<path d="M${cx - 12} ${cy - 4} q 12 -8 24 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`
                     : `<circle cx="${(cx - 8).toFixed(1)}" cy="${(cy - 9).toFixed(1)}" r="7" fill="#fcd34d" opacity=".9"/>`;
      }
    }
    return {
      w: 420, h: 236,
      pivots: {},
      svg: `<svg viewBox="0 0 420 236" width="420" height="236" overflow="visible">${cells}</svg>`,
    };
  }

  /* ---------- mountain: snowy peak (Everest-like) with rock layers and a sand-coloured "yellow band" near the top.
     Stands on the ground (bottom anchor). Parts: marker (summit flag, shown with `marker: true`).
     Grows with `moves: [{scale}]`, rises from behind the horizon with `behind: true` + `y` below the ground ---------- */
  const MOUNTAIN = {
    everest: { far: '#1d3a78', rock: '#3d5fa8', shade: '#2c4a8e', band: '#d9c493' },
    dusk: { far: '#1a2f63', rock: '#34528f', shade: '#273f77', band: '#c9b383' },
  };
  function mountain(variant) {
    const c = MOUNTAIN[variant] || MOUNTAIN.everest; const id = 'mtn' + (++n);
    const peak = 'M60 420 L230 170 L270 190 L310 40 L360 150 L400 135 L550 420 Z';
    const layer = y => `<path d="M0 ${y} C 120 ${y - 14}, 220 ${y + 12}, 320 ${y - 6} S 520 ${y + 10}, 600 ${y - 4}" fill="none" stroke="#9fc0ff" stroke-opacity=".16" stroke-width="5"/>`;
    return {
      w: 600, h: 420, pivots: {},
      svg: `<svg viewBox="0 0 600 420" width="600" height="420" overflow="visible">
        <defs><clipPath id="${id}c"><path d="${peak}"/></clipPath></defs>
        <path d="M10 420 L150 235 L225 300 L330 160 L430 285 L485 225 L595 420 Z" fill="${c.far}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="${peak}" fill="${c.rock}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <g clip-path="url(#${id}c)">
          <path d="M310 40 L360 150 L400 135 L550 420 L370 420 L330 230 Z" fill="${c.shade}"/>
          ${[250, 300, 350, 395].map(layer).join('')}
          <path d="M0 118 C 150 104, 260 130, 330 112 S 520 124, 600 110 L600 146 C 520 158, 420 140, 330 150 S 150 138, 0 152 Z" fill="${c.band}" opacity=".85"/>
        </g>
        <path d="M310 40 L283 140 L298 128 L312 146 L328 126 L341 142 L355 139 Z" fill="#eef5ff" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="${peak}" fill="none" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <g data-part="marker" style="display:none"><line x1="310" y1="44" x2="310" y2="-14" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
          <path d="M311 -12 l 40 11 l -40 11 z" fill="#ffc94d" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
      </svg>`,
    };
  }

  /* ---------- plate: a slab of Earth's crust seen from the side (cross-section), `india` (teal) / `asia` (blue).
     Bottom anchor; push it with `moves: [{at, x}]` ---------- */
  const PLATE = { india: { top: '#22c3a6', mid: '#178f7c', low: '#0f5f56' }, asia: { top: '#4f8ff7', mid: '#2f63c4', low: '#1d3f86' } };
  function plate(variant) {
    const c = PLATE[variant] || PLATE.asia;
    return {
      w: 460, h: 140, pivots: {},
      svg: `<svg viewBox="0 0 460 140" width="460" height="140" overflow="visible">
        <rect x="4" y="4" width="452" height="132" rx="18" fill="${c.low}" stroke="${O}" stroke-width="6"/>
        <rect x="4" y="4" width="452" height="80" rx="18" fill="${c.mid}" stroke="${O}" stroke-width="6"/>
        <rect x="4" y="4" width="452" height="36" rx="16" fill="${c.top}" stroke="${O}" stroke-width="6"/>
        <path d="M30 110 h70 M140 104 h90 M270 112 h60 M370 106 h56" stroke="#ffffff" stroke-opacity=".15" stroke-width="6" stroke-linecap="round"/>
      </svg>`,
    };
  }

  /* ---------- skin: cross-section of human skin (goosebumps), centre anchor. Three hairs, each with its follicle,
     a tiny arrector-pili muscle (coral) and a gold nerve. `bristle: <time> | {at, dur, until}` = the muscles tighten,
     the follicles tilt up, the hairs stand on end and a goosebump rises around each hair (parts in `bristle`) ---------- */
  function skin() {
    const c = { epi: '#f8d9c4', derm: '#efb39b', fib: '#e39a82', fol: '#d98670', bulb: '#c4644f', hair: '#f6cf6e', mus: '#ff5d73', musHi: '#ffa0ad', nerve: '#ffc94d', cell: '#f1c4a8' };
    const id = 'skin' + (++n), W = 580, top = 132, epiB = 170, bot = 340, d2r = Math.PI / 180;
    const L = 150, att = 95, th0 = 35, th1 = 14, bristle = [];
    let nerves = '', mus = '', fol = '', bumps = '', hairs = '';
    [130, 300, 470].forEach((x, i) => {
      const fx = x - L * Math.sin(th0 * d2r), fy = top + L * Math.cos(th0 * d2r);
      fol += `<g data-part="fol${i}"><line x1="${x}" y1="${top - 20}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="${O}" stroke-width="34" stroke-linecap="round"/>
        <line x1="${x}" y1="${top - 20}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="${c.fol}" stroke-width="24" stroke-linecap="round"/>
        <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="21" fill="${c.bulb}" stroke="${O}" stroke-width="5"/>
        <line x1="${x}" y1="${top - 20}" x2="${(fx + 4 * Math.sin(th0 * d2r)).toFixed(1)}" y2="${(fy - 14).toFixed(1)}" stroke="${O}" stroke-width="11" stroke-linecap="round"/>
        <line x1="${x}" y1="${top - 20}" x2="${(fx + 4 * Math.sin(th0 * d2r)).toFixed(1)}" y2="${(fy - 14).toFixed(1)}" stroke="${c.hair}" stroke-width="5" stroke-linecap="round"/></g>`;
      bristle.push({ part: 'fol' + i, pivot: [x, top], rot: [0, th0 - th1 > 0 ? -(th0 - th1) : 0] });
      const F = th => [x - att * Math.sin(th * d2r), top + att * Math.cos(th * d2r)], A = [x + 50, epiB + 8];
      const [f0x, f0y] = F(th0), [f1x, f1y] = F(th1);
      const L0 = Math.hypot(f0x - A[0], f0y - A[1]), L1 = Math.hypot(f1x - A[0], f1y - A[1]);
      const a0 = Math.atan2(f0y - A[1], f0x - A[0]) / d2r, a1 = Math.atan2(f1y - A[1], f1x - A[0]) / d2r;
      mus += `<g transform="translate(${A[0]} ${A[1]}) rotate(${a0.toFixed(2)})"><g data-part="mus${i}">
        <path d="M0 0 C ${(L0 * 0.3).toFixed(1)} -12, ${(L0 * 0.7).toFixed(1)} -12, ${L0.toFixed(1)} 0 C ${(L0 * 0.7).toFixed(1)} 12, ${(L0 * 0.3).toFixed(1)} 12, 0 0 Z" fill="${c.mus}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M${(L0 * 0.25).toFixed(1)} -3 C ${(L0 * 0.45).toFixed(1)} -6, ${(L0 * 0.6).toFixed(1)} -6, ${(L0 * 0.75).toFixed(1)} -3" fill="none" stroke="${c.musHi}" stroke-width="3" stroke-linecap="round"/></g></g>`;
      bristle.push({ part: 'mus' + i, pivot: [0, 0], rot: [0, a1 - a0], scale: [[1, 1], [L1 / L0, 1.55]] });
      const mx = (A[0] + f0x) / 2, my = (A[1] + f0y) / 2;
      nerves += `<path d="M${x + 95} ${bot} C ${x + 90} ${bot - 50}, ${(mx + 40).toFixed(1)} ${(my + 60).toFixed(1)}, ${mx.toFixed(1)} ${(my + 4).toFixed(1)}" fill="none" stroke="${c.nerve}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${mx.toFixed(1)}" cy="${(my + 4).toFixed(1)}" r="5" fill="${c.nerve}"/>`;
      bumps += `<g data-part="bump${i}"><path d="M${x - 50} ${top + 3} C ${x - 32} ${top - 32}, ${x + 46} ${top - 32}, ${x + 64} ${top + 3} Z" fill="${c.epi}"/>
        <path d="M${x - 50} ${top} C ${x - 32} ${top - 35}, ${x + 46} ${top - 35}, ${x + 64} ${top}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/></g>`;
      bristle.push({ part: 'bump' + i, pivot: [x + 7, top + 3], scale: [[1, 0.03], [1, 1]], op: [0, 1] });
      hairs += `<g data-part="hair${i}"><line x1="${x}" y1="${top + 2}" x2="${x}" y2="${top - 104}" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
        <line x1="${x}" y1="${top + 2}" x2="${x}" y2="${top - 104}" stroke="${c.hair}" stroke-width="6" stroke-linecap="round"/></g>`;
      bristle.push({ part: 'hair' + i, pivot: [x, top], rot: [66, 6], shift: [[0, 0], [0, -21]] });
    });
    bristle.push({ part: 'nerve', op: [0.35, 1] });
    let cells = '';
    for (let k = 0; k < 13; k++) cells += `<ellipse cx="${32 + k * 42 + (k % 2) * 8}" cy="${top + 12 + (k % 3) * 9}" rx="11" ry="6" fill="${c.cell}"/>`;
    let fib = '';
    for (let k = 0; k < 5; k++) fib += `<path d="M10 ${205 + k * 27} C 140 ${190 + k * 27}, 260 ${222 + k * 27}, 380 ${203 + k * 27} S 520 ${214 + k * 27}, 580 ${200 + k * 27}" fill="none" stroke="${c.fib}" stroke-width="3" opacity=".45"/>`;
    return {
      w: W, h: 350, anchor: 'center', bristle,
      pivots: {},
      svg: `<svg viewBox="0 0 ${W} 350" width="${W}" height="350" overflow="visible">
        <defs><clipPath id="${id}c"><rect x="10" y="${top}" width="${W - 20}" height="${bot - top}" rx="26"/></clipPath>
          <clipPath id="${id}f"><rect x="0" y="${top}" width="${W}" height="${bot - top + 40}"/></clipPath></defs>
        <rect x="10" y="${top}" width="${W - 20}" height="${bot - top}" rx="26" fill="${c.derm}"/>
        <g clip-path="url(#${id}c)">
          ${fib}
          <rect x="0" y="${top}" width="${W}" height="${epiB - top}" fill="${c.epi}"/>${cells}
          <path d="M0 ${epiB} C 60 ${epiB + 8}, 120 ${epiB - 6}, 190 ${epiB + 4} S 330 ${epiB - 6}, 400 ${epiB + 5} S 520 ${epiB - 4}, 580 ${epiB + 2}" fill="none" stroke="${c.fib}" stroke-width="4"/>
          <g data-part="nerve">${nerves}</g>
          ${mus}
        </g>
        <g clip-path="url(#${id}f)">${fol}</g>
        <rect x="10" y="${top}" width="${W - 20}" height="${bot - top}" rx="26" fill="none" stroke="${O}" stroke-width="6"/>
        ${bumps}${hairs}
      </svg>`,
    };
  }

  /* ---------- cat: friendly cat from the side (like the cow), `orange` / `grey`; bottom anchor, walks in with `from`.
     `bristle: <time> | {at, dur, until}` = puffs up: fur stands on end along the back, ruff around the head,
     bushy tail, wide pupils ---------- */
  const CAT = {
    orange: { fur: '#f2a35e', far: '#cf8240', stripe: '#c0662a', belly: '#fff1dc', nose: '#ff8fab', eye: '#9be15d', inner: '#ffb3c6' },
    grey: { fur: '#9fb2d6', far: '#7d91b8', stripe: '#647aa3', belly: '#e6eef9', nose: '#ff8fab', eye: '#ffd34d', inner: '#ffb3c6' },
  };
  function cat(variant) {
    const c = CAT[variant] || CAT.orange;
    const leg = (part, x, fill) => `<g data-part="${part}"><rect x="${x}" y="178" width="24" height="78" rx="11" fill="${fill}" stroke="${O}" stroke-width="5"/>
        <ellipse cx="${x + 14}" cy="${254}" rx="17" ry="9" fill="${fill}" stroke="${O}" stroke-width="5"/></g>`;
    const spiky = (cx, cy, rx, ry, a0, a1, k, out, inn) => {
      let d = '';
      for (let i = 0; i <= k * 2; i++) {
        const a = (a0 + (a1 - a0) * i / (k * 2)) * Math.PI / 180, r = i % 2 ? inn : out;
        d += (i ? ' L ' : 'M ') + (cx + rx * r * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * r * Math.sin(a)).toFixed(1);
      }
      return d + ` L ${cx} ${cy} Z`;
    };
    const tailPts = [[78, 140], [60, 128], [48, 108], [44, 84], [50, 60], [58, 44]];
    const tailPuff = tailPts.map(([x, y], i) => `<path d="${spiky(x, y, 1, 1, 0, 360, 7, 24 - i, 15 - i * 0.6)}" fill="${c.fur}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`).join('')
      + tailPts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${15 - i * 0.6}" fill="${c.fur}"/>`).join('');
    const tail = 'M84 142 C 52 134, 38 100, 54 50';
    return {
      w: 380, h: 266,
      pivots: { legFB: [112, 182], legFF: [236, 182], legNB: [130, 182], legNF: [254, 182], tail: [84, 142], head: [270, 128], ear: [318, 58], lid: [0, 0], body: [180, 200] },
      bristle: [
        { part: 'fluff', pivot: [182, 172], scale: [[0.86, 0.8], [1, 1]], op: [0, 1] },
        { part: 'ruff', pivot: [298, 112], scale: [[0.8, 0.8], [1, 1]], op: [0, 1] },
        { part: 'tailPuff', pivot: [84, 142], scale: [[0.55, 0.55], [1, 1]], op: [0, 1] },
        { part: 'pupL', pivot: [292, 100], scale: [[1, 1], [2.6, 1.05]] },
        { part: 'pupR', pivot: [322, 100], scale: [[1, 1], [2.6, 1.05]] },
      ],
      svg: `<svg viewBox="0 0 380 266" width="380" height="266" overflow="visible">
        ${leg('legFB', 100, c.far)}${leg('legFF', 224, c.far)}
        <g data-part="tail">
          <g data-part="tailPuff" style="opacity:0">${tailPuff}</g>
          <path d="${tail}" fill="none" stroke="${O}" stroke-width="22" stroke-linecap="round"/>
          <path d="${tail}" fill="none" stroke="${c.fur}" stroke-width="12" stroke-linecap="round"/>
          <path d="M42 86 l 22 -6 M44 66 l 20 -2" stroke="${c.stripe}" stroke-width="6" stroke-linecap="round"/>
        </g>
        <g data-part="body">
          <g data-part="fluff" style="opacity:0"><path d="${spiky(182, 172, 122, 74, 160, 380, 15, 1, 0.84)}" fill="${c.fur}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
          <rect x="78" y="118" width="208" height="84" rx="42" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
          <ellipse cx="196" cy="190" rx="74" ry="11" fill="${c.belly}"/>
          <path d="M140 120 v 22 M172 119 v 26 M204 119 v 24" stroke="${c.stripe}" stroke-width="7" stroke-linecap="round"/>
        </g>
        ${leg('legNB', 118, c.fur)}${leg('legNF', 242, c.fur)}
        <g data-part="head">
          <g data-part="ruff" style="opacity:0"><path d="${spiky(298, 112, 66, 64, 0, 360, 13, 1, 0.84)}" fill="${c.fur}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
          <path d="M262 82 L 266 30 L 300 64 Z" fill="${c.fur}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M270 70 L 272 44 L 289 62 Z" fill="${c.inner}"/>
          <g data-part="ear"><path d="M312 62 L 344 28 L 346 80 Z" fill="${c.fur}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M322 62 L 338 44 L 338 70 Z" fill="${c.inner}"/></g>
          <circle cx="304" cy="106" r="50" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
          <path d="M268 84 l 12 6 M266 100 l 12 2" stroke="${c.stripe}" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="292" cy="100" rx="10" ry="12" fill="${c.eye}" stroke="${O}" stroke-width="3"/>
          <ellipse cx="322" cy="100" rx="10" ry="12" fill="${c.eye}" stroke="${O}" stroke-width="3"/>
          <g data-part="pupL"><ellipse cx="292" cy="100" rx="3" ry="9" fill="${O}"/></g>
          <g data-part="pupR"><ellipse cx="322" cy="100" rx="3" ry="9" fill="${O}"/></g>
          <circle cx="295" cy="95" r="2.4" fill="#fff"/><circle cx="325" cy="95" r="2.4" fill="#fff"/>
          <g data-part="lid" style="display:none"><ellipse cx="292" cy="100" rx="11" ry="13" fill="${c.fur}"/><ellipse cx="322" cy="100" rx="11" ry="13" fill="${c.fur}"/>
            <path d="M282 101 h 20 M312 101 h 20" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>
          <path d="M330 116 l 12 0 l -6 8 z" fill="${c.nose}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M336 124 q -4 8 -12 6 M336 124 q 4 8 12 6" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
          <path d="M346 118 l 30 -8 M348 126 l 30 2" stroke="#eaf2ff" stroke-width="3" stroke-linecap="round" opacity=".85"/>
          <circle cx="318" cy="126" r="7" fill="#ff8fab" opacity=".35"/>
        </g>
      </svg>`,
    };
  }


  /* ---------- rocket: tall generic Moon rocket (bottom anchor), white with dark bands, blue fins, escape tower.
     `fire: <time> | {at, until}` lights the engine flame (part `flame`, flickers); lift off with `moves: [{at, y: -0.6, dur}]`. ---------- */
  function rocket() {
    const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round"`;
    return {
      w: 150, h: 500, pivots: { flame: [75, 492] },
      svg: `<svg viewBox="0 0 150 500" width="150" height="500" overflow="visible">
        <g data-part="flame">
          <path d="M42 488 C 36 540, 60 572, 75 604 C 90 572, 114 540, 108 488 Z" fill="#ff9a3c" opacity=".92"/>
          <path d="M54 488 C 52 530, 66 556, 75 580 C 84 556, 98 530, 96 488 Z" fill="#ffd257"/>
          <path d="M65 488 C 65 514, 71 532, 75 548 C 79 532, 85 514, 85 488 Z" fill="#fff3b0"/>
        </g>
        <path d="M30 396 L 4 466 L 4 494 L 32 480 Z" fill="#3b82f6" ${S}/>
        <path d="M120 396 L 146 466 L 146 494 L 118 480 Z" fill="#3b82f6" ${S}/>
        <path d="M46 470 L 40 494 L 72 494 L 66 470 Z" fill="#33415e" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M84 470 L 78 494 L 110 494 L 104 470 Z" fill="#33415e" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="28" y="250" width="94" height="224" rx="6" fill="#f2f7ff"/>
        <rect x="28" y="296" width="94" height="26" fill="#13213f"/>
        <rect x="28" y="428" width="47" height="34" fill="#13213f"/>
        <rect x="56" y="340" width="38" height="70" rx="6" fill="#dbe6f7"/>
        <rect x="28" y="250" width="94" height="224" rx="6" fill="none" stroke="${O}" stroke-width="5"/>
        <path d="M44 210 L 28 250 L 122 250 L 106 210 Z" fill="#dbe6f7" ${S}/>
        <rect x="44" y="110" width="62" height="102" rx="4" fill="#f2f7ff"/>
        <rect x="44" y="150" width="62" height="14" fill="#3b82f6"/>
        <rect x="44" y="110" width="62" height="102" rx="4" fill="none" stroke="${O}" stroke-width="5"/>
        <path d="M50 112 L 75 56 L 100 112 Z" fill="#cbd8ee" ${S}/>
        <circle cx="75" cy="94" r="7" fill="#4fb3ff" stroke="${O}" stroke-width="3"/>
        <path d="M75 58 L 75 22" stroke="${O}" stroke-width="6"/>
        <path d="M68 34 L 75 6 L 82 34 Z" fill="#ff7a59" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      </svg>`,
    };
  }

  /* ---------- storm: thunder cloud with a lightning bolt (bottom anchor = tip of the bolt, 560 × 820). Parts: `glow`
     (cloud lights up), `bolt` (zigzag, flashes with `strike`), `boom` (shock rings round the channel = thunder). ---------- */
  function storm() {
    const id = 'storm' + (++n);
    const puffs = [[140, 128, 88], [250, 92, 104], [372, 100, 94], [452, 150, 70], [92, 170, 56]];
    const outl = puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${O}" stroke="${O}" stroke-width="10"/>`).join('')
      + `<rect x="80" y="130" width="410" height="96" rx="46" fill="${O}" stroke="${O}" stroke-width="10"/>`;
    const fill = puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a4a6e"/>`).join('')
      + `<rect x="80" y="130" width="410" height="96" rx="46" fill="#3a4a6e"/>`;
    const path = 'M330 196 L 290 334 L 348 354 L 278 520 L 332 540 L 266 700 L 302 712 L 280 820';
    const br1 = 'M290 334 L 226 428 L 236 470', br2 = 'M278 520 L 352 604 L 344 640';
    return {
      w: 560, h: 820, pivots: { boom: [296, 500] },
      svg: `<svg viewBox="0 0 560 820" width="560" height="820" overflow="visible">
        <defs><radialGradient id="${id}g" r="50%"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".6" stop-color="#ffd257" stop-opacity=".45"/><stop offset="1" stop-color="#ffd257" stop-opacity="0"/></radialGradient></defs>
        <g data-part="boom" opacity="0">
          <ellipse cx="296" cy="500" rx="120" ry="210" fill="none" stroke="#8fd3ff" stroke-width="10" stroke-dasharray="26 18"/>
          <ellipse cx="296" cy="500" rx="175" ry="265" fill="none" stroke="#8fd3ff" stroke-width="8" stroke-dasharray="22 22" opacity=".7"/>
          <ellipse cx="296" cy="500" rx="230" ry="315" fill="none" stroke="#8fd3ff" stroke-width="6" stroke-dasharray="18 26" opacity=".45"/>
        </g>
        <g data-part="bolt" opacity="0">
          <path d="${path}" fill="none" stroke="#ffd257" stroke-width="46" stroke-linejoin="round" stroke-linecap="round" opacity=".5"/>
          <path d="${br1}" fill="none" stroke="#ffd257" stroke-width="20" stroke-linejoin="round" stroke-linecap="round" opacity=".45"/>
          <path d="${br2}" fill="none" stroke="#ffd257" stroke-width="20" stroke-linejoin="round" stroke-linecap="round" opacity=".45"/>
          <path d="${br1}" fill="none" stroke="#fff6c8" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="${br2}" fill="none" stroke="#fff6c8" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="${path}" fill="none" stroke="#fffbe6" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>
        </g>
        <g data-part="body">${outl}${fill}
          <ellipse cx="290" cy="206" rx="196" ry="22" fill="#2b3856"/>
          <path d="M150 74 C 176 40, 222 30, 250 40" fill="none" stroke="#56688f" stroke-width="8" stroke-linecap="round"/>
        </g>
        <ellipse data-part="glow" cx="280" cy="140" rx="230" ry="120" fill="url(#${id}g)" opacity="0"/>
      </svg>`,
    };
  }

  /* ---------- phone: generic smartphone, front view (centre anchor). Glowing frame (part `halo`), lightning bolt on
     the screen, app tiles. No logos. ---------- */
  function phone() {
    const id = 'phn' + (++n);
    const tiles = [0, 1].map(r => [0, 1, 2].map(c => `<rect x="${44 + c * 46}" y="${262 + r * 46}" width="34" height="34" rx="9" fill="${['#9fd0ff', '#5eead4', '#7aa8ff', '#fde68a'][(r * 3 + c) % 4]}" opacity=".88"/>`).join('')).join('');
    return {
      w: 210, h: 410, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 210 410" width="210" height="410" overflow="visible">
        <defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4ed8"/><stop offset="1" stop-color="#0e7490"/></linearGradient></defs>
        <rect data-part="halo" x="-6" y="-6" width="222" height="422" rx="40" fill="none" stroke="#4fb3ff" stroke-width="12" opacity=".6"/>
        <rect x="8" y="8" width="194" height="394" rx="34" fill="#13213f" stroke="${O}" stroke-width="6"/>
        <rect x="20" y="22" width="170" height="366" rx="24" fill="url(#${id}g)"/>
        <rect x="84" y="32" width="42" height="12" rx="6" fill="${O}"/>
        <circle cx="105" cy="150" r="70" fill="#4fb3ff" opacity=".22"/>
        <path d="M118 86 L 76 160 L 104 160 L 92 214 L 138 136 L 108 136 Z" fill="#ffc94d" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        ${tiles}
        <rect x="80" y="366" width="50" height="6" rx="3" fill="#cfe3ff" opacity=".7"/>
      </svg>`,
    };
  }

  /* ---------- lander: generic Moon lander (bottom anchor = footpads): gold descent stage with 2 legs, silver crew cabin,
     antenna. `fire: <time> | {at, until}` = descent engine flame; `alarm: {at, until}` = red warning lamp blinks
     and the lander shakes a little. ---------- */
  function lander() {
    const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round"`;
    return {
      w: 360, h: 326, pivots: { flame: [180, 282] },
      svg: `<svg viewBox="0 0 360 326" width="360" height="326" overflow="visible">
        <g data-part="flame">
          <path d="M156 282 C 150 330, 168 370, 180 410 C 192 370, 210 330, 204 282 Z" fill="#ff9a3c" opacity=".9"/>
          <path d="M166 282 C 164 318, 174 346, 180 370 C 186 346, 196 318, 194 282 Z" fill="#ffd257"/>
        </g>
        <path d="M96 196 L 34 300 M 116 248 L 46 300 M 264 196 L 326 300 M 244 248 L 314 300" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
        <path d="M96 196 L 34 300 M 116 248 L 46 300 M 264 196 L 326 300 M 244 248 L 314 300" stroke="#cbd8ee" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="34" cy="312" rx="28" ry="9" fill="#cbd8ee" ${S}/>
        <ellipse cx="326" cy="312" rx="28" ry="9" fill="#cbd8ee" ${S}/>
        <path d="M160 250 L 150 284 L 210 284 L 200 250 Z" fill="#33415e" ${S}/>
        <path d="M92 152 L 268 152 L 286 176 L 286 228 L 268 252 L 92 252 L 74 228 L 74 176 Z" fill="#f5b942" ${S}/>
        <path d="M108 168 l 22 30 l -14 30 M 160 160 l -10 40 l 22 36 M 214 166 l 20 26 l -8 40 M 252 170 l -14 34 l 18 26" fill="none" stroke="#c98417" stroke-width="4" stroke-linecap="round" opacity=".8"/>
        <path d="M112 152 L 112 98 L 140 64 L 220 64 L 248 98 L 248 152 Z" fill="#dfe7f3" ${S}/>
        <path d="M112 120 L 248 120" stroke="${O}" stroke-width="3" opacity=".35"/>
        <path d="M146 98 L 162 78 L 178 98 Z" fill="#4fb3ff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M182 98 L 198 78 L 214 98 Z" fill="#4fb3ff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="166" y="48" width="28" height="18" rx="4" fill="#cbd8ee" ${S}/>
        <rect x="96" y="104" width="16" height="22" rx="3" fill="#94a3b8" stroke="${O}" stroke-width="4"/>
        <rect x="248" y="104" width="16" height="22" rx="3" fill="#94a3b8" stroke="${O}" stroke-width="4"/>
        <path d="M234 70 L 258 40" stroke="${O}" stroke-width="5"/>
        <path d="M246 30 a 16 16 0 0 0 26 18 z" fill="#cbd8ee" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <g data-part="alarm" style="display:none">
          <circle cx="140" cy="52" r="26" fill="#ff5b5b" opacity=".35"/>
          <circle cx="140" cy="52" r="11" fill="#ff5b5b" stroke="${O}" stroke-width="4"/>
        </g>
      </svg>`,
    };
  }

  /* ---------- rope: core rope memory diagram (centre anchor) – three magnetic rings, a copper wire threads THROUGH
     ring 1 and 3 (= 1) and goes AROUND ring 2 (= 0). `trail: {at, dur}` draws the wire. Labels 1/0/1 via stage labels
     at x ≈ .5 ± .29 of the actor width. ---------- */
  function rope() {
    const ring = (cx, half) => {
      const d = `M${cx} 78 A 30 72 0 0 ${half === 'front' ? 0 : 1} ${cx} 222`;
      return `<path d="${d}" fill="none" stroke="${O}" stroke-width="32" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6b7a99" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#a9b8d6" stroke-width="5" stroke-linecap="round" opacity=".7" transform="translate(${half === 'front' ? -4 : 4} 0)"/>`;
    };
    const wire = 'M10 150 L 300 150 C 340 150, 330 272, 400 272 C 470 272, 460 150, 500 150 L 790 150';
    return {
      w: 800, h: 300, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 800 300" width="800" height="300" overflow="visible">
        ${ring(170, 'back')}${ring(630, 'back')}${ring(400, 'back')}${ring(400, 'front')}
        <path d="${wire}" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round" opacity=".25"/>
        <path data-part="trail" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="${wire}" fill="none" stroke="#f59e0b" stroke-width="10" stroke-linecap="round"/>
        ${ring(170, 'front')}${ring(630, 'front')}
      </svg>`,
    };
  }

  /* ---------- wombat: stout side-view wombat like the cow/cat (bottom anchor), `brown`/`grey`; walks with from/moves.
     scat: one cube of wombat poo (bottom anchor, 70 × 70) – pops in with `enter`, stack/line them up on the ground or a rock.
     rock: grey boulder with a flat top (bottom anchor, 280 × 140). ---------- */
  const WOMBAT = {
    brown: { fur: '#9c7656', far: '#7a5a40', belly: '#c9a786', stripe: '#6e5039', nose: '#2a1d16', inner: '#e9a6a0' },
    grey: { fur: '#8e93a3', far: '#6d7283', belly: '#b8bdcb', stripe: '#5f6475', nose: '#1d2233', inner: '#e9a6b8' },
  };
  function wombat(variant) {
    const c = WOMBAT[variant] || WOMBAT.brown;
    const leg = (part, x, fill) => `<g data-part="${part}"><rect x="${x}" y="176" width="30" height="56" rx="13" fill="${fill}" stroke="${O}" stroke-width="5"/>
        <ellipse cx="${x + 17}" cy="230" rx="19" ry="9" fill="${fill}" stroke="${O}" stroke-width="5"/>
        <path d="M${x + 24} 232 l 8 4 M${x + 30} 228 l 8 3" stroke="#f3e6d3" stroke-width="3" stroke-linecap="round"/></g>`;
    return {
      w: 370, h: 240,
      pivots: { legFB: [99, 180], legFF: [241, 180], legNB: [119, 180], legNF: [261, 180], tail: [48, 150], head: [270, 150], ear: [312, 86], lid: [0, 0], body: [174, 210] },
      svg: `<svg viewBox="0 0 370 240" width="370" height="240" overflow="visible">
        ${leg('legFB', 84, c.far)}${leg('legFF', 226, c.far)}
        <g data-part="tail"><ellipse cx="44" cy="150" rx="13" ry="10" fill="${c.fur}" stroke="${O}" stroke-width="5"/></g>
        <g data-part="body">
          <rect x="40" y="76" width="268" height="136" rx="66" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
          <path d="M74 96 C 130 74, 226 72, 286 98" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".13"/>
          <ellipse cx="182" cy="198" rx="98" ry="10" fill="${c.belly}"/>
          <path d="M112 104 l 9 -11 M152 96 l 9 -11 M192 95 l 9 -11 M232 98 l 9 -11 M96 140 l 9 -10 M136 132 l 9 -10" stroke="${c.stripe}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
        </g>
        ${leg('legNB', 104, c.fur)}${leg('legNF', 246, c.fur)}
        <g data-part="head">
          <path d="M262 96 C 248 72, 260 52, 278 62 C 286 68, 286 84, 280 94 Z" fill="${c.far}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <ellipse cx="304" cy="132" rx="62" ry="56" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
          <g data-part="ear"><path d="M298 84 C 292 60, 310 46, 324 58 C 330 68, 324 82, 314 90 Z" fill="${c.fur}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M304 80 C 302 66, 312 58, 318 64 C 321 70, 318 78, 312 82 Z" fill="${c.inner}"/></g>
          <circle cx="318" cy="118" r="6.5" fill="${O}"/><circle cx="345" cy="116" r="6" fill="${O}"/>
          <circle cx="320" cy="115.5" r="2" fill="#fff"/><circle cx="347" cy="113.5" r="1.8" fill="#fff"/>
          <g data-part="lid" style="display:none"><circle cx="318" cy="118" r="8" fill="${c.fur}"/><circle cx="345" cy="116" r="7.5" fill="${c.fur}"/>
            <path d="M311 119 h 14 M338 117 h 14" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>
          <rect x="336" y="126" width="34" height="28" rx="12" fill="${c.nose}" stroke="${O}" stroke-width="4"/>
          <path d="M346 134 q 4 -3 8 0" stroke="#5b4a40" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
          <path d="M354 158 q -8 9 -20 5" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="322" cy="148" r="8" fill="#ff8fab" opacity=".3"/>
        </g>
      </svg>`,
    };
  }

  function scat() {
    return {
      w: 70, h: 70, pivots: {},
      svg: `<svg viewBox="0 0 70 70" width="70" height="70" overflow="visible">
        <path d="M6 24 L 22 8 L 64 8 L 48 24 Z" fill="#a0714a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M48 24 L 64 8 L 64 50 L 48 66 Z" fill="#5e3f26" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="6" y="24" width="42" height="42" rx="3" fill="#7e5534" stroke="${O}" stroke-width="4"/>
        <path d="M14 36 l 6 2 M30 50 l 7 -2 M18 56 l 4 -4 M34 32 l 5 3" stroke="#5e3f26" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
    };
  }

  function rock() {
    return {
      w: 280, h: 140, pivots: {},
      svg: `<svg viewBox="0 0 280 140" width="280" height="140" overflow="visible">
        <path d="M12 138 C 4 100, 22 60, 62 46 L 96 32 L 196 30 L 232 44 C 262 58, 278 100, 270 138 Z" fill="#5f6e8c" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M70 48 L 98 36 L 194 34 L 226 48 C 200 56, 110 58, 70 48 Z" fill="#8494b4"/>
        <path d="M196 62 l -10 22 l 8 18 l -6 20" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>
        <path d="M40 118 C 60 108, 84 112, 100 104" fill="none" stroke="#4a5875" stroke-width="5" stroke-linecap="round"/>
      </svg>`,
    };
  }

  /* ---------- gut: cross-section of the wombat's intestine (centre anchor, 420 × 420) – two STIFF wall patches (blue, left/right)
     and two STRETCHY patches (teal, top/bottom) around a round lump of poo. `squeeze: {at, dur}` = the walls squeeze in pulses
     (stiff ones harder) and the lump turns from round into a cube (rounded square). Label the patches with stage labels. ---------- */
  function gut() {
    const C = 210, R = 190, r = 128;
    const pt = (a, rad) => `${(C + rad * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(C + rad * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    const sector = (a0, a1, fill) => `<path d="M${pt(a0, R)} A ${R} ${R} 0 0 1 ${pt(a1, R)} L ${pt(a1, r)} A ${r} ${r} 0 0 0 ${pt(a0, r)} Z" fill="${fill}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
    const ribs = (a0, a1, col, step) => { let d = ''; for (let a = a0 + step / 2; a < a1; a += step) d += `M${pt(a, r + 10)} L ${pt(a, R - 10)} `; return `<path d="${d}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`; };
    const waves = (a0, a1) => { let s = ''; for (const rad of [r + 20, (r + R) / 2, R - 20]) { let d = ''; for (let a = a0 + 4; a <= a1 - 4; a += 3) d += (d ? ' L ' : 'M') + pt(a, rad + 5 * Math.sin(a * 0.35)); s += `<path d="${d}" fill="none" stroke="#2bb3a3" stroke-width="4" stroke-linecap="round"/>`; } return s; };
    return {
      w: 420, h: 420, anchor: 'center', pivots: {}, blob: [90, 22], center: [C, C],
      svg: `<svg viewBox="0 0 420 420" width="420" height="420" overflow="visible">
        <circle cx="${C}" cy="${C}" r="${r + 2}" fill="#0b1530"/>
        <rect data-part="blob" x="${C - 90}" y="${C - 90}" width="180" height="180" rx="90" ry="90" fill="#8a5c38" stroke="${O}" stroke-width="5"/>
        <g opacity=".7"><circle cx="${C - 30}" cy="${C - 22}" r="7" fill="#6b4529"/><circle cx="${C + 28}" cy="${C + 12}" r="6" fill="#6b4529"/><circle cx="${C - 8}" cy="${C + 34}" r="5" fill="#6b4529"/><circle cx="${C + 22}" cy="${C - 34}" r="4" fill="#a87a52"/></g>
        <g data-part="soft">${sector(45, 135, '#7fe3d3')}${sector(225, 315, '#7fe3d3')}${waves(45, 135)}${waves(225, 315)}</g>
        <g data-part="stiff">${sector(-45, 45, '#3f6fd6')}${sector(135, 225, '#3f6fd6')}${ribs(-45, 45, '#1e3a8a', 15)}${ribs(135, 225, '#1e3a8a', 15)}</g>
      </svg>`,
    };
  }

  /* ---------- tower: lattice iron tower like the Eiffel Tower, side view (bottom anchor, 300 × 640), `iron` (brown) / `blue`.
     Everything sits in `frame`: `lean: [{at, deg, dur}]` = tilts around the base (+ = right), `grow: [{at, k, dur}]` = stretches
     upwards (k = 1.05 → 5 % taller, exaggerate and say so), `heat: {at, dur, until, side: "all"|"left"|"right"}` (or a list) = the
     iron glows warm on that side, `antenna: false` hides the antenna on top, `antenna: {at, dur}` lets it grow. ---------- */
  const TOWER = { iron: { fill: '#a8754c', dark: '#6f4a2c', deck: '#c99566' }, blue: { fill: '#4f8ff7', dark: '#2f5fb8', deck: '#8fb8ff' } };
  function tower(variant) {
    const c = TOWER[variant] || TOWER.iron, id = 'twr' + (++n);
    const base = 'M8 640 C 38 566, 66 506, 90 458 L 210 458 C 234 506, 262 566, 292 640 L 236 640 C 220 598, 188 566, 150 560 C 112 566, 80 598, 64 640 Z';
    const mid = 'M98 444 L 202 444 L 184 334 L 116 334 Z';
    const top = 'M122 322 L 178 322 L 160 104 L 140 104 Z';
    const cap = 'M137 104 L 163 104 L 159 82 L 141 82 Z';
    const shapes = [base, mid, top, cap];
    const decks = `<rect x="78" y="444" width="144" height="16" rx="3" fill="${c.deck}" stroke="${O}" stroke-width="5"/>
        <rect x="106" y="322" width="88" height="13" rx="3" fill="${c.deck}" stroke="${O}" stroke-width="5"/>
        <rect x="132" y="96" width="36" height="10" rx="3" fill="${c.deck}" stroke="${O}" stroke-width="4"/>`;
    const fills = (fill, extra = '') => shapes.map(d => `<path d="${d}" fill="${fill}" ${extra}/>`).join('');
    const hot = side => `<g data-part="hot${side}" style="opacity:0" clip-path="url(#${id}${side})">${fills('#ff8a3d')}${fills(`url(#${id}h)`)}</g>`;
    return {
      w: 300, h: 640, pivots: { frame: [150, 640], antenna: [150, 84] }, tower: true,
      svg: `<svg viewBox="0 0 300 640" width="300" height="640" overflow="visible">
        <defs><pattern id="${id}p" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0 L20 20 M20 0 L0 20" stroke="${c.dark}" stroke-width="2.6"/></pattern>
          <pattern id="${id}h" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0 L20 20 M20 0 L0 20" stroke="#c4521c" stroke-width="2.6"/></pattern>
          <clipPath id="${id}L"><rect x="-40" y="-40" width="190" height="720"/></clipPath><clipPath id="${id}R"><rect x="150" y="-40" width="190" height="720"/></clipPath>
          <clipPath id="${id}all"><rect x="-40" y="-40" width="380" height="720"/></clipPath></defs>
        <g data-part="frame">
          <g data-part="antenna"><line x1="150" y1="84" x2="150" y2="14" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
            <line x1="150" y1="84" x2="150" y2="16" stroke="#dfe8f7" stroke-width="3" stroke-linecap="round"/>
            <rect x="143" y="40" width="14" height="16" rx="3" fill="#dfe8f7" stroke="${O}" stroke-width="3.5"/></g>
          ${fills(c.fill)}${fills(`url(#${id}p)`, 'opacity=".75"')}
          ${hot('L')}${hot('R')}
          ${shapes.map(d => `<path d="${d}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`).join('')}
          ${decks}
        </g>
      </svg>`,
    };
  }

  /* balance: a big beam balance (720 × 440, bottom anchor). `tilt: [{at, deg, dur}]` tips the beam (+ = right side down),
     `tiltFrom` = start angle. The pans hang level from the beam ends; put the things being weighed on them as separate actors
     (pan surface = 170 px above the bottom; one end moves ±270·sin(deg) px – see CLAUDE.md). */
  const BAL = {
    blue: { beam: '#8fb8ff', post: '#4f8ff7', base: '#2f5fb8', pan: '#cfe0ff', cap: '#ffc94d' },
    teal: { beam: '#7fe0d0', post: '#2fb3a0', base: '#1d7f73', pan: '#d2f5ef', cap: '#ffc94d' },
  };
  function balance(variant) {
    const c = BAL[variant] || BAL.blue;
    const pan = (part, cx) => `<g data-part="${part}">
        <line x1="${cx}" y1="112" x2="${cx - 84}" y2="272" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
        <line x1="${cx}" y1="112" x2="${cx + 84}" y2="272" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
        <line x1="${cx}" y1="112" x2="${cx - 84}" y2="272" stroke="${c.pan}" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="${cx}" y1="112" x2="${cx + 84}" y2="272" stroke="${c.pan}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M${cx - 96} 270 L ${cx + 96} 270 Q ${cx + 86} 318, ${cx} 320 Q ${cx - 86} 318, ${cx - 96} 270 Z" fill="${c.pan}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${cx - 70} 286 Q ${cx} 300, ${cx + 70} 286" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>`;
    return {
      w: 720, h: 440, pivots: { beam: [360, 112] }, balance: true, arm: 270,
      svg: `<svg viewBox="0 0 720 440" width="720" height="440" overflow="visible">
        <rect x="345" y="112" width="30" height="306" rx="8" fill="${c.post}" stroke="${O}" stroke-width="6"/>
        <path d="M270 440 L 296 404 L 424 404 L 450 440 Z" fill="${c.base}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        ${pan('panL', 90)}${pan('panR', 630)}
        <g data-part="beam">
          <rect x="78" y="101" width="564" height="22" rx="11" fill="${c.beam}" stroke="${O}" stroke-width="6"/>
          <circle cx="90" cy="112" r="12" fill="${c.cap}" stroke="${O}" stroke-width="5"/>
          <circle cx="630" cy="112" r="12" fill="${c.cap}" stroke="${O}" stroke-width="5"/>
          <path d="M360 101 L 360 62" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
          <path d="M360 101 L 360 64" stroke="${c.cap}" stroke-width="3" stroke-linecap="round"/>
        </g>
        <circle cx="360" cy="112" r="19" fill="${c.cap}" stroke="${O}" stroke-width="6"/>
      </svg>`,
    };
  }

  /* ---------- college: old university building like an Oxford college, front view (bottom anchor, 640 × 520), `stone` (honey-
     coloured) / `blue`. Two wings with battlements, a gate tower with a pointed gate and a big tracery window, two slim corner
     turrets and a small spired lantern on top; windows glow warm. Parts b0 (wings), b1 (gate tower), b2 (turrets + lantern) –
     `build: {at, dur}` lets it rise layer by layer like the temple. ---------- */
  const COLLEGE = {
    stone: { wall: '#d9b77a', dark: '#a8844e', roof: '#3f5384', win: '#ffd257', door: '#2a1c10' },
    blue: { wall: '#8fb8ff', dark: '#4f7fd6', roof: '#2f4a8a', win: '#ffd257', door: '#0d1a36' },
  };
  function college(variant) {
    const c = COLLEGE[variant] || COLLEGE.stone;
    const cren = (x0, x1, y) => { let r = ''; for (let x = x0; x <= x1 - 22; x += 36) r += `<rect x="${x}" y="${y - 22}" width="22" height="24" fill="${c.wall}" stroke="${O}" stroke-width="5"/>`; return r; };
    const win = (cx, y, w, hh) => `<path d="M${cx - w / 2} ${y + hh} V ${y + w * 0.45} Q ${cx - w / 2} ${y}, ${cx} ${y - w * 0.4} Q ${cx + w / 2} ${y}, ${cx + w / 2} ${y + w * 0.45} V ${y + hh} Z" fill="${c.win}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M${cx} ${y - w * 0.3} V ${y + hh}" stroke="${O}" stroke-width="3" opacity=".7"/>`;
    const wing = x0 => `<rect x="${x0}" y="262" width="220" height="258" fill="${c.wall}" stroke="${O}" stroke-width="5"/>${cren(x0, x0 + 220, 262)}
        <path d="M${x0} 362 H ${x0 + 220}" stroke="${c.dark}" stroke-width="6"/>
        ${[50, 110, 170].map(dx => win(x0 + dx, 296, 34, 52) + win(x0 + dx, 400, 34, 64)).join('')}`;
    const turret = x0 => `<rect x="${x0}" y="112" width="30" height="408" fill="${c.wall}" stroke="${O}" stroke-width="5"/>
        <path d="M${x0 - 4} 114 L ${x0 + 15} 58 L ${x0 + 34} 114 Z" fill="${c.roof}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="${x0 + 15}" cy="54" r="6" fill="#ffc94d" stroke="${O}" stroke-width="3"/>`;
    return {
      w: 640, h: 520, pivots: {},
      svg: `<svg viewBox="0 0 640 520" width="640" height="520" overflow="visible">
        <g data-part="b0">${wing(16)}${wing(404)}</g>
        <g data-part="b1"><rect x="236" y="150" width="168" height="370" fill="${c.wall}" stroke="${O}" stroke-width="5"/>${cren(242, 404, 150)}
          <path d="M236 352 H 404" stroke="${c.dark}" stroke-width="6"/>
          ${win(320, 214, 66, 104)}<circle cx="320" cy="226" r="12" fill="none" stroke="${O}" stroke-width="3.5" opacity=".7"/>
          <path d="M278 520 V 430 Q 278 392, 320 376 Q 362 392, 362 430 V 520 Z" fill="${c.door}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M290 520 V 434 Q 290 404, 320 392 Q 350 404, 350 434 V 520" fill="none" stroke="#ffc94d" stroke-width="3" opacity=".7"/></g>
        <g data-part="b2">${turret(222)}${turret(388)}
          <rect x="292" y="92" width="56" height="58" fill="${c.wall}" stroke="${O}" stroke-width="5"/>
          ${win(320, 110, 20, 30)}
          <path d="M286 94 L 320 30 L 354 94 Z" fill="${c.roof}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <circle cx="320" cy="25" r="7" fill="#ffc94d" stroke="${O}" stroke-width="3"/></g>
        <rect x="4" y="510" width="632" height="10" rx="3" fill="${c.dark}" stroke="${O}" stroke-width="4"/>
      </svg>`,
    };
  }

  /* ---------- temple: stepped pyramid with a double staircase and twin shrines on top (like the Aztec Templo Mayor), front view
     (bottom anchor, 560 × 470), `stone` / `teal`. Left shrine blue-white, right shrine red. Parts b0–b3 (tiers, bottom to top) and
     b4 (shrines): `build: {at, dur}` = the pyramid rises tier by tier. ---------- */
  const TEMPLE = {
    stone: { fill: '#c9b48a', band: '#a38d63', stair: '#e6d8b6', line: '#8f7a55' },
    teal: { fill: '#7fd6c6', band: '#3fa696', stair: '#c9f2ea', line: '#2c7f73' },
  };
  function temple(variant) {
    const c = TEMPLE[variant] || TEMPLE.stone;
    const tier = (i, x0, x1, y0, y1) => {
      let steps = ''; for (let y = y0 + 12; y < y1; y += 12) steps += `M210 ${y} H 274 M286 ${y} H 350 `;
      return `<g data-part="b${i}"><path d="M${x0} ${y1} L ${x0 + 12} ${y0} L ${x1 - 12} ${y0} L ${x1} ${y1} Z" fill="${c.fill}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M${x0 + 10} ${y0 + 16} H ${x1 - 10}" stroke="${c.band}" stroke-width="7"/>
        <rect x="204" y="${y0}" width="152" height="${y1 - y0}" fill="${c.stair}" stroke="${O}" stroke-width="4"/>
        <path d="${steps}" stroke="${c.line}" stroke-width="3"/>
        <rect x="274" y="${y0}" width="12" height="${y1 - y0}" fill="${c.band}" stroke="${O}" stroke-width="3"/></g>`;
    };
    const shrine = (x0, body, roof, dots) => `<rect x="${x0}" y="74" width="112" height="76" fill="${body}" stroke="${O}" stroke-width="5"/>
        <rect x="${x0 + 38}" y="106" width="36" height="44" rx="4" fill="#1a1230" stroke="${O}" stroke-width="4"/>
        <rect x="${x0 - 6}" y="44" width="124" height="32" fill="${roof}" stroke="${O}" stroke-width="5"/>
        ${dots}`;
    let stripes = ''; for (let x = 154; x < 274; x += 20) stripes += `<rect x="${x}" y="46" width="10" height="28" fill="#eaf2ff"/>`;
    let skulls = ''; for (let x = 298; x < 412; x += 24) skulls += `<circle cx="${x}" cy="60" r="6" fill="#fff4e6" stroke="${O}" stroke-width="2.5"/>`;
    return {
      w: 560, h: 470, pivots: {},
      svg: `<svg viewBox="0 0 560 470" width="560" height="470" overflow="visible">
        ${tier(0, 16, 544, 384, 470)}${tier(1, 56, 504, 300, 384)}${tier(2, 96, 464, 222, 300)}${tier(3, 136, 424, 150, 222)}
        <g data-part="b4">${shrine(154, '#4f8ff7', '#2f63c4', stripes)}${shrine(292, '#e0533d', '#a8321f', skulls)}
          <rect x="${154 - 6}" y="44" width="124" height="32" fill="none" stroke="${O}" stroke-width="5"/>
          <rect x="${292 - 6}" y="44" width="124" height="32" fill="none" stroke="${O}" stroke-width="5"/></g>
      </svg>`,
    };
  }

  /* ---------- cactus: prickly-pear cactus (nopal) with flat pads and pink fruits (bottom anchor, 240 × 300). The top of the
     upper pad (≈ 262·scale px above the ground) is a perch – e.g. a `bird` variant `eagle` with `flap: 0`. ---------- */
  function cactus() {
    const pad = (cx, cy, rx, ry, rot = 0) => {
      let sp = ''; for (const [dx, dy] of [[-0.45, -0.3], [0.4, -0.45], [-0.2, 0.25], [0.35, 0.2], [0, -0.7], [-0.5, 0.55], [0.45, 0.6]]) sp += `<circle cx="${(cx + dx * rx).toFixed(1)}" cy="${(cy + dy * ry).toFixed(1)}" r="3.2" fill="#d7fff0"/>`;
      return `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2fb37a" stroke="${O}" stroke-width="5"/>
        <ellipse cx="${cx - rx * 0.3}" cy="${cy - ry * 0.2}" rx="${rx * 0.35}" ry="${ry * 0.55}" fill="#4fd093" opacity=".6"/>${sp}</g>`;
    };
    const fruit = (cx, cy, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="10" ry="14" transform="rotate(${rot} ${cx} ${cy})" fill="#ff6b8a" stroke="${O}" stroke-width="4"/>`;
    return {
      w: 240, h: 300, pivots: {},
      svg: `<svg viewBox="0 0 240 300" width="240" height="300" overflow="visible">
        ${pad(120, 222, 56, 76)}${pad(64, 134, 38, 54, -28)}${pad(176, 134, 38, 54, 28)}
        ${fruit(40, 86, -30)}${fruit(200, 86, 30)}
        ${pad(120, 96, 40, 58)}
      </svg>`,
    };
  }

  /* ---------- pineapple: `plant` (default, bottom anchor, 360 × 420) = spiky leaf rosette b0/b1, flower stalk with purple
     flowers b2, ripe golden fruit with crown b3 – with `build` the plant grows in that order (time-lapse);
     `fruit` (bottom anchor, 300 × 420) = close-up of one fruit, every diamond ("eye") is a fused flower; `bloom` = the same
     with a small purple flower in every diamond – put `bloom` on top of `fruit` and let it `exit`: the flowers "fuse". ---------- */
  function pineapple(variant) {
    const id = 'pine' + (++n);
    const leaf = (ang, L, w, x = 180, y = 410, fill = '#2fb37a') => `<path transform="translate(${x} ${y}) rotate(${ang})"
        d="M${-w / 2} 0 Q ${-w * 0.42} ${-L * 0.6} 0 ${-L} Q ${w * 0.42} ${-L * 0.6} ${w / 2} 0 Z" fill="${fill}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
    const fruitBody = (cx, cy, rx, ry, cid, flowers) => {
      let grid = '';
      for (let k = -8; k <= 8; k++) grid += `M${cx + k * rx * 0.34 - ry * 1.2} ${cy - ry * 1.2} l ${ry * 2.4} ${ry * 2.4} M${cx + k * rx * 0.34 + ry * 1.2} ${cy - ry * 1.2} l ${-ry * 2.4} ${ry * 2.4} `;
      let eyes = '', fl = '';
      for (let iy = -4; iy <= 4; iy++) for (let ix = -4; ix <= 4; ix++) {
        const ex = cx + (ix + (iy % 2 ? 0.5 : 0)) * rx * 0.34, ey = cy + iy * rx * 0.34;
        if (((ex - cx) / (rx * 0.92)) ** 2 + ((ey - cy) / (ry * 0.92)) ** 2 > 1) continue;
        eyes += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${(rx * 0.045).toFixed(1)}" fill="#8a5a14"/>`;
        fl += `<g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="${-rx * 0.06}" rx="${rx * 0.04}" ry="${rx * 0.065}" transform="rotate(${a})" fill="#c08bff" stroke="${O}" stroke-width="1.5"/>`).join('')}<circle r="${rx * 0.03}" fill="#ffe27a"/></g>`;
      }
      return { body: `<defs><clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f5b83d"/>
        <g clip-path="url(#${cid})"><ellipse cx="${cx - rx * 0.35}" cy="${cy - ry * 0.15}" rx="${rx * 0.4}" ry="${ry * 0.7}" fill="#ffd36b" opacity=".7"/>
          <path d="${grid}" stroke="#c98a1e" stroke-width="${(rx * 0.05).toFixed(1)}"/>${eyes}</g>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${O}" stroke-width="5"/>`, flowers: fl };
    };
    if (variant === 'fruit' || variant === 'bloom') {
      const f = fruitBody(150, 270, 110, 140, id + 'f');
      let crown = ''; for (const [a, L] of [[-38, 120], [38, 120], [-20, 150], [20, 150], [0, 170]]) crown += leaf(a, L, 34, 150, 140);
      return {
        w: 300, h: 420, pivots: {},
        svg: `<svg viewBox="0 0 300 420" width="300" height="420" overflow="visible">${crown}${f.body}
          ${variant === 'bloom' ? `<g data-part="flowers">${f.flowers}</g>` : ''}</svg>`,
      };
    }
    let low = '', high = '', crown = '';
    for (const [a, L] of [[-74, 165], [74, 165], [-58, 190], [58, 190], [-44, 200], [44, 200]]) low += leaf(a, L, 30);
    for (const [a, L] of [[-30, 215], [30, 215], [-16, 225], [16, 225], [-4, 205], [6, 210]]) high += leaf(a, L, 28, 180, 410, '#4fd093');
    for (const [a, L] of [[-34, 62], [34, 62], [-16, 78], [16, 78], [0, 88]]) crown += leaf(a, L, 18, 180, 106);
    let buds = ''; for (const [dx, dy] of [[-18, -26], [14, -30], [-24, 4], [22, 0], [-6, 26], [16, 30], [0, -2]]) buds += `<circle cx="${180 + dx}" cy="${196 + dy}" r="8" fill="#b36bff" stroke="${O}" stroke-width="2.5"/>`;
    const f = fruitBody(180, 178, 58, 76, id + 'f');
    return {
      w: 360, h: 420, pivots: {},
      svg: `<svg viewBox="0 0 360 420" width="360" height="420" overflow="visible">
        <g data-part="b0">${low}</g>
        <g data-part="b1">${high}</g>
        <g data-part="b2"><rect x="172" y="230" width="16" height="170" rx="6" fill="#3aa36b" stroke="${O}" stroke-width="4"/>
          <ellipse cx="180" cy="196" rx="34" ry="44" fill="#e8846a" stroke="${O}" stroke-width="4"/>${buds}</g>
        <g data-part="b3">${crown}${f.body}</g>
      </svg>`,
    };
  }

  /* ---------- sloth (three-toed, friendly face mask): variant `swim` (side view facing right, 440 × 220 – front arm and back leg
     paddle in turns via wingL/wingR; use `motion: "float"`, `shadow: false`, `flapSpeed` 3–5) and `hang` (hangs belly-up under its
     own branch, 480 × 330, centre anchor: x/y = middle of the figure, the branch runs along the top). ---------- */
  const SLOTH = { fur: '#a9875f', far: '#86684a', light: '#c9a97c', face: '#f1e2c4', mask: '#4a3524', nose: '#2b1d12', algae: '#7fae6a' };
  function slothFace(cx, cy, r) {
    const c = SLOTH;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
      <path d="M${cx - r * 0.7} ${cy - r * 0.55} q ${r * 0.3} -${r * 0.25} ${r * 0.6} -${r * 0.1} M${cx + r * 0.1} ${cy - r * 0.65} q ${r * 0.3} -${r * 0.15} ${r * 0.55} ${r * 0.05}" stroke="${c.light}" stroke-width="5" stroke-linecap="round" fill="none"/>
      <ellipse cx="${cx}" cy="${cy + r * 0.1}" rx="${r * 0.82}" ry="${r * 0.68}" fill="${c.face}"/>
      <path d="M${cx - r * 0.78} ${cy - r * 0.02} C ${cx - r * 0.6} ${cy - r * 0.3}, ${cx - r * 0.2} ${cy - r * 0.24}, ${cx - r * 0.12} ${cy + r * 0.02} C ${cx - r * 0.2} ${cy + r * 0.22}, ${cx - r * 0.6} ${cy + r * 0.22}, ${cx - r * 0.78} ${cy - r * 0.02} Z" fill="${c.mask}"/>
      <path d="M${cx + r * 0.78} ${cy - r * 0.02} C ${cx + r * 0.6} ${cy - r * 0.3}, ${cx + r * 0.2} ${cy - r * 0.24}, ${cx + r * 0.12} ${cy + r * 0.02} C ${cx + r * 0.2} ${cy + r * 0.22}, ${cx + r * 0.6} ${cy + r * 0.22}, ${cx + r * 0.78} ${cy - r * 0.02} Z" fill="${c.mask}"/>
      <circle cx="${cx - r * 0.36}" cy="${cy}" r="${r * 0.12}" fill="#0a0a12"/><circle cx="${cx + r * 0.36}" cy="${cy}" r="${r * 0.12}" fill="#0a0a12"/>
      <circle cx="${cx - r * 0.32}" cy="${cy - r * 0.04}" r="${r * 0.04}" fill="#fff"/><circle cx="${cx + r * 0.4}" cy="${cy - r * 0.04}" r="${r * 0.04}" fill="#fff"/>
      <g data-part="lid" style="display:none"><circle cx="${cx - r * 0.36}" cy="${cy}" r="${r * 0.15}" fill="${c.mask}"/><circle cx="${cx + r * 0.36}" cy="${cy}" r="${r * 0.15}" fill="${c.mask}"/></g>
      <ellipse cx="${cx}" cy="${cy + r * 0.3}" rx="${r * 0.17}" ry="${r * 0.12}" fill="${c.nose}"/>
      <path d="M${cx - r * 0.24} ${cy + r * 0.46} q ${r * 0.24} ${r * 0.2} ${r * 0.48} 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="${cx - r * 0.58}" cy="${cy + r * 0.38}" r="${r * 0.12}" fill="#ff8fab" opacity=".35"/><circle cx="${cx + r * 0.58}" cy="${cy + r * 0.38}" r="${r * 0.12}" fill="#ff8fab" opacity=".35"/>`;
  }
  const claws = (x, y, dir = 1, col = '#efe3c8') => `<path d="M${x} ${y} q ${10 * dir} 4 ${14 * dir} 16 M${x - 7} ${y + 2} q ${8 * dir} 5 ${10 * dir} 17 M${x + 7} ${y - 2} q ${11 * dir} 3 ${16 * dir} 14" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/>
      <path d="M${x} ${y} q ${10 * dir} 4 ${14 * dir} 16 M${x - 7} ${y + 2} q ${8 * dir} 5 ${10 * dir} 17 M${x + 7} ${y - 2} q ${11 * dir} 3 ${16 * dir} 14" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
  function sloth(variant) {
    const c = SLOTH;
    const limb = (d, col) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`;
    const furLines = (pts) => pts.map(([x, y]) => `<path d="M${x} ${y} q 6 10 2 20" fill="none" stroke="${c.far}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`).join('');
    if (variant === 'hang') {
      return {
        w: 480, h: 330, anchor: 'center',
        pivots: { body: [236, 190], head: [372, 170] },
        svg: `<svg viewBox="0 0 480 330" width="480" height="330" overflow="visible">
          <rect x="-40" y="18" width="560" height="28" rx="14" fill="#7a5634" stroke="${O}" stroke-width="5"/>
          <path d="M-20 26 h 120 M190 38 h 90 M360 26 h 130" stroke="#9c7350" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="40" cy="12" rx="26" ry="11" fill="#3fbf7f" stroke="${O}" stroke-width="4" transform="rotate(-20 40 12)"/>
          <ellipse cx="452" cy="10" rx="24" ry="10" fill="#3fbf7f" stroke="${O}" stroke-width="4" transform="rotate(18 452 10)"/>
          ${limb('M150 176 L 128 44', c.far)}${limb('M320 172 L 338 44', c.far)}
          ${claws(128, 30, -1)}${claws(338, 30, 1)}
          <g data-part="body">
            <ellipse cx="236" cy="192" rx="160" ry="64" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
            <path d="M100 210 C 170 246, 300 248, 380 206" fill="none" stroke="${c.light}" stroke-width="8" stroke-linecap="round" opacity=".6"/>
            <path d="M120 170 q 30 -14 60 -4 M210 160 q 26 -10 52 0 M150 200 q 20 -8 40 0" fill="none" stroke="${c.algae}" stroke-width="7" stroke-linecap="round" opacity=".55"/>
            ${furLines([[110, 222], [160, 240], [220, 248], [280, 244], [330, 232]])}
          </g>
          ${limb('M182 172 L 176 44', c.fur)}${limb('M292 168 L 290 44', c.fur)}
          ${claws(176, 30, -1)}${claws(290, 30, 1)}
          <g data-part="head">${slothFace(384, 214, 56)}</g>
        </svg>`,
      };
    }
    // swim: side view, head above the arms, facing right
    return {
      w: 440, h: 220, swim: true,
      pivots: { body: [200, 120], head: [350, 110], wingL: [300, 132], wingR: [110, 126] },
      svg: `<svg viewBox="0 0 440 220" width="440" height="220" overflow="visible">
        <g data-part="wingR">${limb('M110 126 L 40 168', c.far)}${claws(36, 170, -1)}</g>
        <g data-part="body">
          <ellipse cx="200" cy="120" rx="140" ry="58" fill="${c.fur}" stroke="${O}" stroke-width="5"/>
          <path d="M80 140 C 150 172, 260 174, 330 140" fill="none" stroke="${c.light}" stroke-width="8" stroke-linecap="round" opacity=".6"/>
          <path d="M110 96 q 30 -14 60 -4 M200 86 q 26 -10 52 0" fill="none" stroke="${c.algae}" stroke-width="7" stroke-linecap="round" opacity=".55"/>
          ${furLines([[90, 150], [140, 166], [200, 172], [260, 168]])}
        </g>
        <g data-part="head">${slothFace(352, 96, 52)}</g>
        <g data-part="wingL">${limb('M300 132 L 400 176', c.fur)}${claws(404, 178, 1)}</g>
      </svg>`,
    };
  }

  /* ---------- torso: schematic inside view of a body hanging head-down (centre anchor, 320 × 400): organs (liver, stomach) on top,
     diaphragm, lungs below (they breathe; `breathe` = amplitude, default 0.05). Variant `loose` = no anchors: with
     `bristle: <time>` the organs sag onto the lungs and squash them. Variant `anchored` = golden straps tie the organs to the lower
     ribs: `bristle: <time>` makes the straps appear (before that they are hidden). ---------- */
  function torso(variant) {
    const loose = variant !== 'anchored';
    const ribs = [250, 286, 322, 356].map((y, i) => `<path d="M${46 + i * 6} ${y} Q 160 ${y + 26} ${274 - i * 6} ${y}" fill="none" stroke="#dfe8ff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`).join('');
    return {
      w: 320, h: 400, anchor: 'center', breathe: loose ? 0.025 : 0.06,
      pivots: { lungs: [160, 300] },
      bristle: loose ? [
        { part: 'organs', shift: [[0, 0], [0, 52]] },
        { part: 'dia', shift: [[0, 0], [0, 50]] },
        { part: 'squash', pivot: [160, 372], scale: [[1, 1], [1.08, 0.66]] },
        { part: 'warn', op: [0, 1] },
      ] : [{ part: 'straps', op: [0, 1] }],
      svg: `<svg viewBox="0 0 320 400" width="320" height="400" overflow="visible">
        <path d="M60 18 C 20 60, 16 150, 22 230 C 26 320, 60 386, 160 390 C 260 386, 294 320, 298 230 C 304 150, 300 60, 260 18 Z" fill="#12234a" stroke="${O}" stroke-width="6"/>
        <g data-part="squash"><g data-part="lungs">
          <path d="M152 238 C 120 226, 62 240, 56 300 C 52 352, 104 372, 150 356 Z" fill="#7fd4f5" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M168 238 C 200 226, 258 240, 264 300 C 268 352, 216 372, 170 356 Z" fill="#7fd4f5" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M160 226 V 300 M160 270 l -40 30 M160 270 l 40 30" stroke="#3f8fd0" stroke-width="5" stroke-linecap="round" fill="none"/>
        </g></g>
        ${ribs}
        <g data-part="dia"><path d="M34 226 Q 160 262 286 226" fill="none" stroke="#ff8fab" stroke-width="7" stroke-linecap="round"/></g>
        <g data-part="organs">
          <path d="M70 90 C 90 60, 230 56, 252 88 C 268 112, 250 130, 226 126 C 200 140, 120 140, 96 126 C 70 128, 56 110, 70 90 Z" fill="#e98c6a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M96 100 q 20 -12 40 0 t 40 0 t 40 0" fill="none" stroke="#c4664a" stroke-width="5" stroke-linecap="round"/>
          <path d="M44 196 C 40 150, 90 132, 150 146 C 172 152, 170 206, 150 214 C 110 226, 50 226, 44 196 Z" fill="#b8503d" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <ellipse cx="220" cy="178" rx="60" ry="44" fill="#f2b45f" stroke="${O}" stroke-width="5"/>
          <path d="M196 170 q 24 -14 48 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
        </g>
        ${loose ? `<g data-part="warn" style="opacity:0"><circle cx="160" cy="300" r="30" fill="#ff5c7a" opacity=".85" stroke="${O}" stroke-width="4"/><path d="M160 284 v 18 M160 312 v 2" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`
        : `<g data-part="straps">
          <path d="M60 206 L 52 250 M110 220 L 96 258 M202 220 L 222 258 M262 196 L 268 250" stroke="${O}" stroke-width="13" stroke-linecap="round"/>
          <path d="M60 206 L 52 250 M110 220 L 96 258 M202 220 L 222 258 M262 196 L 268 250" stroke="#ffc94d" stroke-width="7" stroke-linecap="round"/>
          <circle cx="52" cy="250" r="7" fill="#ffc94d" stroke="${O}" stroke-width="3"/><circle cx="96" cy="258" r="7" fill="#ffc94d" stroke="${O}" stroke-width="3"/>
          <circle cx="222" cy="258" r="7" fill="#ffc94d" stroke="${O}" stroke-width="3"/><circle cx="268" cy="250" r="7" fill="#ffc94d" stroke="${O}" stroke-width="3"/></g>`}
      </svg>`,
    };
  }

  /* ---------- starship: giant stainless-steel rocket (bottom anchor). Variant `stack` (default, 110 × 560: Ship with heat-shield
     tiles and flaps on top of the Super Heavy booster with grid fins – proportions fit next to `rocket` at the same scale ≈ 123 m vs
     111 m) and `booster` (booster alone, 110 × 300: grid fins at the top, their underside 42 px below the top edge).
     `fire: <time> | {at, until}` = big engine flame (part `flame`), lift off with `moves`, `shadow: false`. ---------- */
  function starship(variant) {
    const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round"`, id = 'shp' + (++n);
    const steel = `<linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#9fb0c8"/><stop offset=".35" stop-color="#eef4ff"/><stop offset=".6" stop-color="#cfdbec"/><stop offset="1" stop-color="#8d9fba"/></linearGradient>`;
    const flame = (y, big) => `<g data-part="flame">
          <path d="M${big ? 6 : 14} ${y} C ${big ? -10 : 2} ${y + 70}, 30 ${y + 120}, 55 ${y + (big ? 190 : 150)} C 80 ${y + 120}, ${big ? 120 : 108} ${y + 70}, ${big ? 104 : 96} ${y} Z" fill="#ff9a3c" opacity=".92"/>
          <path d="M22 ${y} C 18 ${y + 50}, 40 ${y + 92}, 55 ${y + (big ? 140 : 112)} C 70 ${y + 92}, 92 ${y + 50}, 88 ${y} Z" fill="#ffd257"/>
          <path d="M38 ${y} C 38 ${y + 34}, 48 ${y + 58}, 55 ${y + 78} C 62 ${y + 58}, 72 ${y + 34}, 72 ${y} Z" fill="#fff3b0"/>
        </g>`;
    const grid = y => [6, 104].map(cx => `<rect x="${cx - 6}" y="${y}" width="12" height="28" rx="2" fill="#5b6f91" ${S}/>
          <path d="M${cx - 6} ${y + 9} h12 M${cx - 6} ${y + 18} h12" stroke="${O}" stroke-width="2"/>`).join('');
    const engines = y => `<path d="M24 ${y} L 20 ${y + 20} L 90 ${y + 20} L 86 ${y} Z" fill="#33415e" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M34 ${y + 4} v12 M48 ${y + 4} v12 M62 ${y + 4} v12 M76 ${y + 4} v12" stroke="#7f8fb0" stroke-width="3"/>`;
    const booster = (y0, y1) => `<rect x="17" y="${y0}" width="76" height="${y1 - y0}" fill="url(#${id}g)"/>
          <rect x="17" y="${y0}" width="76" height="12" fill="#3a4766"/>
          <path d="M17 ${y0 + 4} h76" stroke="#6f7fa0" stroke-width="2" stroke-dasharray="5 4"/>
          <path d="M17 ${Math.round(y0 + (y1 - y0) * 0.45)} h76 M17 ${Math.round(y0 + (y1 - y0) * 0.75)} h76" stroke="#9fb0c8" stroke-width="2" opacity=".8"/>
          <path d="M17 ${y1 - 30} Q 55 ${y1 - 18}, 93 ${y1 - 30} L 93 ${y1} L 17 ${y1} Z" fill="#6c7894" opacity=".55"/>
          <rect x="17" y="${y0}" width="76" height="${y1 - y0}" fill="none" stroke="${O}" stroke-width="5"/>
          ${grid(y0 + 14)}`;
    if (variant === 'booster') {
      return {
        w: 110, h: 300, pivots: { flame: [55, 296] },
        svg: `<svg viewBox="0 0 110 300" width="110" height="300" overflow="visible"><defs>${steel}</defs>
          ${flame(296, true)}
          ${engines(280)}
          ${booster(0, 282)}
        </svg>`,
      };
    }
    return {
      w: 110, h: 560, pivots: { flame: [55, 556] },
      svg: `<svg viewBox="0 0 110 560" width="110" height="560" overflow="visible"><defs>${steel}
          <pattern id="${id}t" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 H10 M0 0 V10" stroke="#33415e" stroke-width="1.4"/></pattern></defs>
        ${flame(556, true)}
        ${engines(540)}
        ${booster(262, 542)}
        <path d="M17 70 Q 18 18, 55 4 Q 92 18, 93 70 L 93 262 L 17 262 Z" fill="url(#${id}g)"/>
        <path d="M17 70 Q 18 18, 55 4 L 55 262 L 17 262 Z" fill="#1d2944"/>
        <path d="M17 70 Q 18 18, 55 4 L 55 262 L 17 262 Z" fill="url(#${id}t)" opacity=".7"/>
        <path d="M17 70 Q 18 18, 55 4 Q 92 18, 93 70 L 93 262 L 17 262 Z" fill="none" ${S}/>
        <path d="M17 40 L 2 70 L 4 96 L 17 92 Z" fill="#1d2944" ${S}/>
        <path d="M93 40 L 108 70 L 106 96 L 93 92 Z" fill="#c4d1e6" ${S}/>
        <path d="M17 200 L 0 222 L 0 258 L 17 258 Z" fill="#1d2944" ${S}/>
        <path d="M93 200 L 110 222 L 110 258 L 93 258 Z" fill="#c4d1e6" ${S}/>
        <path d="M60 30 Q 80 50, 84 120" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>
      </svg>`,
    };
  }

  /* ---------- launchtower: launch-and-catch tower (bottom anchor, 300 × 700): steel lattice column on the left, a carriage with
     two big catch arms ("chopsticks") pointing right. **`catch: {at, dur}`** = the arms swing from open (upper arm up, lower arm
     down) to closed around a rocket. Arms hinge at x 112, closed at heights 254 (upper) / 274 (lower); a `starship` `booster` at the
     same scale with its centre at tower x + 50·scale px hangs with its grid fins on the upper arm when its foot is 197·scale px
     above the tower foot. `catchFrom` = opening angle (default 38°). Put the booster on a higher `z`. ---------- */
  function launchtower() {
    const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round"`, id = 'ltw' + (++n);
    let brace = '';
    for (let y = 60; y < 650; y += 56) brace += `<path d="M34 ${y} L 108 ${y + 56} M108 ${y} L 34 ${y + 56}" stroke="#4f6a9c" stroke-width="4"/><path d="M34 ${y} H108" stroke="#4f6a9c" stroke-width="5"/>`;
    const arm = (part, y) => `<g data-part="${part}">
          <rect x="104" y="${y - 9}" width="190" height="18" rx="5" fill="#6d8fc9" ${S}/>
          <path d="M116 ${y} H 284" stroke="#dbe6f7" stroke-width="3" stroke-dasharray="14 10"/>
          <rect x="276" y="${y - 12}" width="18" height="24" rx="4" fill="#ffc94d" stroke="${O}" stroke-width="4"/>
        </g>`;
    return {
      w: 300, h: 700, pivots: { armU: [112, 254], armL: [112, 274] }, chop: true,
      svg: `<svg viewBox="0 0 300 700" width="300" height="700" overflow="visible">
        <defs><clipPath id="${id}c"><rect x="34" y="40" width="74" height="626"/></clipPath></defs>
        <rect x="60" y="6" width="22" height="40" rx="4" fill="#33415e" ${S}/>
        <line x1="71" y1="6" x2="71" y2="-26" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        <rect x="34" y="40" width="74" height="626" fill="#22355e"/>
        <g clip-path="url(#${id}c)">${brace}</g>
        <rect x="34" y="40" width="74" height="626" fill="none" ${S}/>
        <rect x="26" y="34" width="90" height="16" rx="4" fill="#4f6a9c" ${S}/>
        ${arm('armL', 274)}
        ${arm('armU', 254)}
        <rect x="22" y="232" width="98" height="64" rx="8" fill="#4f6a9c" ${S}/>
        <circle cx="112" cy="254" r="8" fill="#ffc94d" stroke="${O}" stroke-width="4"/>
        <circle cx="112" cy="274" r="8" fill="#ffc94d" stroke="${O}" stroke-width="4"/>
        <rect x="0" y="660" width="170" height="40" rx="6" fill="#6b7a99" ${S}/>
      </svg>`,
    };
  }

  /* ---------- pairs: 23 people (round tokens) in a ring, a line for every pair (birthday paradox) – centre anchor, 700 × 700.
     `pop: {at, dur}` = the people pop in one after another; `link: {at, dur}` = the pair lines draw in (person 1's lines first,
     then person 2's …); `match: <time>` = two people + their line glow gold. Variant `all` (default) = all 253 lines,
     `you` = person 1 (top) is gold „you“: only its 22 lines draw (gold), the other 231 pairs stay faint. ---------- */
  function pairs(variant) {
    const N = 23, R = 290, C = 350, you = variant === 'you';
    const pt = i => { const a = (-90 + i * 360 / N) * Math.PI / 180; return [C + R * Math.cos(a), C + R * Math.sin(a)]; };
    const fills = ['#5fb4ff', '#3dd6c6', '#8fa8ff', '#7dd3fc', '#a5b4fc'];
    let links = '', faint = '', nodes = '';
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const [x1, y1] = pt(i), [x2, y2] = pt(j);
      const ln = (st, w, op) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
      if (you && i === 0) links += ln('#ffc94d', 4.5, 0);
      else if (you) faint += ln('#5f7fb8', 1.6, 0.32);
      else links += ln('#5fb4ff', 1.8, 0);
    }
    for (let i = 0; i < N; i++) {
      const [x, y] = pt(i), f = you && i === 0 ? '#ffc94d' : fills[i % fills.length];
      nodes += `<g class="nd" style="transform-box:fill-box;transform-origin:center">
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="27" fill="#13264d" stroke="${you && i === 0 ? '#ffc94d' : '#2c4a85'}" stroke-width="4"/>
          <circle cx="${x.toFixed(1)}" cy="${(y - 8).toFixed(1)}" r="9.5" fill="${f}" stroke="${O}" stroke-width="3"/>
          <path d="M${(x - 15).toFixed(1)} ${(y + 17).toFixed(1)} a 15 13 0 0 1 30 0 z" fill="${f}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>`;
    }
    const [ax, ay] = pt(4), [bx, by] = pt(15);
    const match = you ? '' : `<g data-part="match" opacity="0">
          <line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
          <line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/>
          <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="36" fill="none" stroke="#ffc94d" stroke-width="6"/>
          <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="36" fill="none" stroke="#ffc94d" stroke-width="6"/></g>`;
    return {
      w: 700, h: 700, anchor: 'center', pivots: {}, pairs: true,
      svg: `<svg viewBox="0 0 700 700" width="700" height="700" overflow="visible">
        <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#2c4a85" stroke-width="3" stroke-dasharray="6 12"/>
        <g>${faint}</g><g data-part="links">${links}</g>${match}<g data-part="nodes">${nodes}</g>
      </svg>`,
    };
  }

  /* ---------- eyeview: what you see through your own eyes (centre anchor, 800 × 640). Top: your two eyes (parts lidL/lidR =
     eyelids). Below: the field of view as a wide eye-shaped window with sky, sun, hills and trees (part `scene`), a bird
     (`flyer`), a blind spot (`spot`), your nose as a soft wedge at the bottom (`nose`, both eyes open), the bigger one-eye
     view of the nose (`noseOne`) and a dashed "selection" box around the nose (`marquee`). player.js: `hide`, `mark`,
     `wink`, `blink`, `fly`, `spot` – see CLAUDE.md. ---------- */
  function eyeview() {
    const id = 'ev' + (++n), SK = '#f1b48e', SH = '#d68d68';
    const lens = 'M20 365 C 120 20, 680 20, 780 365 C 680 710, 120 710, 20 365 Z';
    const eye = (cx, part) => {
      const cy = 52, al = `M${cx - 46} ${cy} Q ${cx} ${cy - 36} ${cx + 46} ${cy} Q ${cx} ${cy + 36} ${cx - 46} ${cy} Z`;
      return `<clipPath id="${id}${part}"><path d="${al}"/></clipPath>
        <path d="${al}" fill="#eef5ff"/>
        <g clip-path="url(#${id}${part})"><circle cx="${cx}" cy="${cy}" r="16" fill="#3b82f6" stroke="${O}" stroke-width="3"/>
          <circle cx="${cx}" cy="${cy}" r="7.5" fill="${O}"/><circle cx="${cx + 5}" cy="${cy - 5}" r="3" fill="#fff"/>
          <g data-part="${part}" transform="translate(0 ${cy - 30}) scale(1 0) translate(0 ${-(cy - 30)})">
            <rect x="${cx - 50}" y="${cy - 30}" width="100" height="62" fill="${SK}"/></g></g>
        <path d="${al}" fill="none" stroke="${O}" stroke-width="5"/>`;
    };
    return {
      w: 800, h: 640, anchor: 'center', pivots: {}, eyeview: true,
      svg: `<svg viewBox="0 0 800 640" width="800" height="640" overflow="visible">
        <defs><clipPath id="${id}v"><path d="${lens}"/></clipPath>
          <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5"/></filter>
          <linearGradient id="${id}n" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9a27e"/><stop offset=".45" stop-color="#f7c4a2"/><stop offset="1" stop-color="#d4896a"/></linearGradient>
          <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f63b8"/><stop offset="1" stop-color="#86bdf0"/></linearGradient></defs>
        ${eye(330, 'lidL')}${eye(470, 'lidR')}
        <g clip-path="url(#${id}v)">
          <g data-part="scene">
            <rect x="-40" y="0" width="880" height="460" fill="url(#${id}s)"/>
            <circle cx="315" cy="200" r="64" fill="#ffe7a3" opacity=".28"/><circle cx="315" cy="200" r="40" fill="#ffc94d" stroke="${O}" stroke-width="4"/>
            <path d="M-40 405 Q 120 330 290 392 T 600 380 T 840 372 V 640 H -40 Z" fill="#25a08e" stroke="${O}" stroke-width="4"/>
            <path d="M-40 462 Q 200 418 400 450 T 840 440 V 640 H -40 Z" fill="#1b7f72" stroke="${O}" stroke-width="4"/>
            <rect x="176" y="380" width="22" height="66" rx="6" fill="#7a4a2a" stroke="${O}" stroke-width="4"/>
            <circle cx="187" cy="352" r="50" fill="#34c3a4" stroke="${O}" stroke-width="5"/><circle cx="170" cy="338" r="14" fill="#5fe0c2" opacity=".6"/>
            <rect x="655" y="392" width="16" height="46" rx="5" fill="#7a4a2a" stroke="${O}" stroke-width="4"/>
            <circle cx="663" cy="372" r="32" fill="#2fb397" stroke="${O}" stroke-width="5"/>
            <g data-part="spot" opacity="0"><circle cx="520" cy="300" r="40" fill="#050b1c"/>
              <circle cx="520" cy="300" r="50" fill="none" stroke="#ffc94d" stroke-width="4" stroke-dasharray="10 8"/></g>
            <g data-part="flyer" opacity="0"><path d="M-26 0 q 13 -16 26 0 q 13 -16 26 0" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M-26 0 q 13 -16 26 0 q 13 -16 26 0" fill="none" stroke="#eef5ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
          </g>
          <g data-part="nose" filter="url(#${id}f)"><path d="M285 670 C 300 560, 340 452, 400 446 C 460 452, 500 560, 515 670 Z" fill="url(#${id}n)" stroke="#b86f52" stroke-width="4"/>
            <path d="M388 470 C 380 540, 376 600, 372 660" fill="none" stroke="#ffe0cb" stroke-width="12" stroke-linecap="round" opacity=".75"/></g>
          <g data-part="noseOne" opacity="0" filter="url(#${id}f)"><path d="M80 680 C 190 600, 300 470, 410 424 C 448 430, 462 560, 474 680 Z" fill="url(#${id}n)" stroke="#b86f52" stroke-width="4"/>
            <path d="M180 625 C 260 560, 330 492, 400 456" fill="none" stroke="#ffe0cb" stroke-width="13" stroke-linecap="round" opacity=".7"/></g>
          <rect data-part="marquee" opacity="0" x="270" y="404" width="260" height="250" rx="18" fill="none" stroke="#ffc94d" stroke-width="5" stroke-dasharray="16 10"/>
        </g>
        <path d="${lens}" fill="none" stroke="${O}" stroke-width="9"/><path d="${lens}" fill="none" stroke="#5fb4ff" stroke-width="3" opacity=".8"/>
      </svg>`,
    };
  }

  /* ---------- flamingo: side view facing right, 320 × 540 (stands on long legs). Its colour comes from food: every
     tinted shape has a grey-white (`data-c0`) and a pink colour (`data-c1`) – player.js mixes them with `pink` (0–1).
     Parts: legL/legR (walk), upper (body + neck, tilts forward while feeding), body (breathes), neck (bends down to feed
     upside down / back to the tail gland to preen), head (nod), lid (blink), milk (red crop-milk drops from the beak).
     Variant `chick` = fluffy grey chick with a straight beak, 170 × 180 (no colour change). ---------- */
  function flamingo(variant) {
    const tint = (c0, c1, attr = 'fill') => `data-c0="${c0}" data-c1="${c1}" data-tint="${attr}" ${attr}="${c1}"`;
    if (variant === 'chick') {
      const leg = (part, x) => `<g data-part="${part}"><path d="M${x} 128 L ${x} 168" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
        <path d="M${x} 128 L ${x} 168" stroke="#8b95a8" stroke-width="6" stroke-linecap="round"/>
        <path d="M${x - 8} 172 h 22" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M${x - 8} 172 h 22" stroke="#8b95a8" stroke-width="5" stroke-linecap="round"/></g>`;
      return {
        w: 170, h: 180,
        pivots: { legL: [70, 128], legR: [92, 128], body: [80, 170], head: [108, 78], lid: [0, 0] },
        svg: `<svg viewBox="0 0 170 180" width="170" height="180" overflow="visible">
          ${leg('legR', 92)}${leg('legL', 70)}
          <g data-part="body">
            <path d="M34 112 C 30 80, 56 62, 82 64 C 112 66, 128 90, 124 116 C 120 142, 98 156, 76 154 C 52 152, 36 136, 34 112 Z" fill="#c9d0dc" stroke="${O}" stroke-width="5"/>
            <path d="M36 104 l -12 -4 l 8 12 M40 128 l -12 4 l 12 6 M60 150 l -4 10 l 12 -6" fill="#c9d0dc" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M58 96 C 70 88, 90 88, 104 98" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".3"/>
          </g>
          <g data-part="head">
            <circle cx="112" cy="58" r="28" fill="#d6dce7" stroke="${O}" stroke-width="5"/>
            <path d="M98 32 l -2 -12 l 10 8 l 4 -12 l 4 14" fill="#d6dce7" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M136 48 L 162 58 L 136 70 Z" fill="#3b4458" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
            <circle cx="122" cy="52" r="6" fill="${O}"/><circle cx="124" cy="50" r="2" fill="#fff"/>
            <g data-part="lid"><circle cx="122" cy="52" r="7.5" fill="#d6dce7"/><path d="M115 53 h 14" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/></g>
          </g>
        </svg>`,
      };
    }
    const LEG0 = '#aeb8cb', LEG1 = '#ff6f9c', B0 = '#eef1f7', B1 = '#ff8fb6', W0 = '#d3dae8', W1 = '#ff5c8f';
    const leg = (part, x) => `<g data-part="${part}">
        <path d="M${x} 296 L ${x + 6} 420 L ${x - 2} 526" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M${x} 296 L ${x + 6} 420 L ${x - 2} 526" fill="none" ${tint(LEG0, LEG1, 'stroke')} stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${x + 6}" cy="420" r="7" ${tint(LEG0, LEG1)} stroke="${O}" stroke-width="3.5"/>
        <path d="M${x - 4} 527 C ${x + 6} 519, ${x + 20} 519, ${x + 32} 530 L ${x - 4} 533 Z" ${tint(LEG0, LEG1)} stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>`;
    const neckD = 'M214 238 C 240 204, 240 170, 214 140 C 188 110, 190 80, 218 66';
    return {
      w: 320, h: 540, flamingo: true, neckPv: [214, 232], hip: [142, 292], tip: [281, 110],
      pivots: { legL: [132, 296], legR: [154, 296], body: [150, 292], head: [222, 66], lid: [0, 0] },
      svg: `<svg viewBox="0 0 320 540" width="320" height="540" overflow="visible">
        ${leg('legR', 154)}${leg('legL', 132)}
        <g data-part="upper">
          <g data-part="body">
            <path d="M86 238 C 66 240, 48 248, 34 260 C 52 264, 72 262, 90 254 Z" ${tint(W0, B1)} stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M72 246 C 78 206, 140 192, 196 208 C 236 220, 250 254, 232 284 C 212 312, 150 320, 110 306 C 86 298, 70 276, 72 246 Z" ${tint(B0, B1)} stroke="${O}" stroke-width="5"/>
            <path d="M114 262 C 92 272, 66 272, 40 264 C 60 250, 88 244, 118 246 Z" fill="#1a2242" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M96 236 C 124 212, 186 210, 220 236 C 206 262, 158 274, 110 268 C 92 262, 88 246, 96 236 Z" ${tint(W0, W1)} stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M120 250 C 150 256, 180 252, 204 240 M116 260 C 146 266, 172 262, 190 256" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".3"/>
          </g>
          <g data-part="neck">
            <path d="${neckD}" fill="none" stroke="${O}" stroke-width="27" stroke-linecap="round"/>
            <path d="${neckD}" fill="none" ${tint(B0, B1, 'stroke')} stroke-width="16" stroke-linecap="round"/>
            <g data-part="head">
              <circle cx="226" cy="60" r="21" ${tint(B0, B1)} stroke="${O}" stroke-width="5"/>
              <path d="M240 46 C 262 44, 278 56, 282 76 L 270 86 C 262 78, 252 76, 242 76 C 236 68, 236 56, 240 46 Z" fill="#f6efe2" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
              <path d="M282 76 C 287 88, 287 100, 281 112 C 272 104, 268 94, 270 86 Z" fill="#1a2242" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
              <circle cx="230" cy="54" r="5.5" fill="#ffd166" stroke="${O}" stroke-width="2"/><circle cx="230.5" cy="54" r="2.4" fill="${O}"/>
              <g data-part="lid"><circle cx="230" cy="54" r="7.5" ${tint(B0, B1)}/><path d="M223 55 h 14" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>
            </g>
          </g>
          <ellipse cx="210" cy="232" rx="15" ry="13" ${tint(B0, B1)}/>
        </g>
        <g data-part="milk" opacity="0">${[0, 1, 2].map(() => `<circle r="6" cx="0" cy="0" fill="#e8304f" stroke="${O}" stroke-width="2"/>`).join('')}</g>
      </svg>`,
    };
  }

  /* ---------- shrimp: brine shrimp / krill, side view facing right, 140 × 80, centre anchor, coral-red (carotenoids).
     The little legs paddle via `flapSpeed` (part wingL); swim with `motion: "float"` + `moves`, `shadow: false`. ---------- */
  function shrimp() {
    return {
      w: 140, h: 80, anchor: 'center',
      pivots: { wingL: [72, 52] },
      svg: `<svg viewBox="0 0 140 80" width="140" height="80" overflow="visible">
        <path d="M116 30 C 128 18, 134 12, 140 4 M110 28 C 116 14, 118 8, 120 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
        <g data-part="wingL"><path d="M50 54 l -4 14 M64 56 l -2 14 M78 56 l 0 14 M92 54 l 2 13" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
        <path d="M24 46 L 4 30 L 9 50 L 4 68 Z" fill="#ff9a7a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M20 46 C 30 26, 70 18, 104 26 C 118 30, 124 40, 120 48 C 102 58, 60 60, 20 46 Z" fill="#ff7a59" stroke="${O}" stroke-width="4.5"/>
        <path d="M48 30 C 52 40, 52 50, 48 56 M66 26 C 70 36, 70 48, 66 57 M84 26 C 88 36, 88 48, 84 56" fill="none" stroke="${O}" stroke-width="2.5" opacity=".35"/>
        <circle cx="113" cy="33" r="5.5" fill="${O}"/><circle cx="114.5" cy="31.5" r="1.8" fill="#fff"/>
      </svg>`,
    };
  }

  /* ---------- onion: red onion (bottom anchor). Variant `half` (default, 420 × 300) = halved onion on a cutting board, the cut face
     with its nested rings towards the viewer, plus a chef's knife (part `knife`; `knife: false` hides it). `cut: {at, until?, speed?}`
     = the knife chops; with every chop part `mist` bursts out as a fan of tiny droplets (`spray: false` = without). Variant `whole`
     (240 × 260) = whole onion with papery purple skin, sprout tip and roots. ---------- */
  function onion(variant) {
    const SKIN = '#8e3fb8', SKD = '#6a2a8c', RING = '#c98ade', FL = '#f7ecfb';
    if (variant === 'whole') {
      return {
        w: 240, h: 260, pivots: { body: [120, 250] },
        svg: `<svg viewBox="0 0 240 260" width="240" height="260" overflow="visible">
          <path d="M104 236 l -14 20 M116 238 l -4 22 M128 238 l 6 21 M138 234 l 14 18" stroke="#d8c7a0" stroke-width="5" stroke-linecap="round"/>
          <g data-part="body">
            <path d="M120 22 C 118 46, 112 62, 92 76 C 40 104, 18 148, 30 190 C 44 232, 92 246, 120 244 C 148 246, 196 232, 210 190 C 222 148, 200 104, 148 76 C 128 62, 122 46, 120 22 Z" fill="${SKIN}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M120 40 C 108 96, 70 130, 70 186 M120 40 C 132 96, 170 130, 170 186 M120 40 C 120 110, 120 160, 120 236" fill="none" stroke="${SKD}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
            <path d="M58 136 C 52 160, 56 186, 70 204" fill="none" stroke="#c98ade" stroke-width="7" stroke-linecap="round" opacity=".7"/>
            <path d="M120 22 C 122 12, 126 6, 132 2" fill="none" stroke="#d8c7a0" stroke-width="6" stroke-linecap="round"/>
          </g>
        </svg>`,
      };
    }
    const cx = 190, by = 256, R = 120, H = 158;
    const arch = (k, fill, stroke, sw) => { const r = R - k * 19, hh = H - k * 24;
      return `<path d="M${cx - r} ${by} C ${cx - r} ${by - hh * 0.62}, ${cx - r * 0.5} ${by - hh}, ${cx} ${by - hh} C ${cx + r * 0.5} ${by - hh}, ${cx + r} ${by - hh * 0.62}, ${cx + r} ${by} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`; };
    let rings = arch(0, SKIN, O, 5) + arch(0.35, FL, 'none', 0);
    for (let k = 1; k <= 5; k++) rings += arch(k, k % 2 ? '#fbf3fd' : FL, RING, 3.5);
    const drops = Array.from({ length: 24 }, (_, i) => `<circle cx="0" cy="0" r="${(5 + (i * 7) % 5).toFixed(1)}" fill="${i % 3 ? '#cfe8ff' : '#efd2fa'}" stroke="${O}" stroke-width="2" opacity="0"/>`).join('');
    return {
      w: 420, h: 300, pivots: {}, onion: true, cutAt: [200, 112],
      svg: `<svg viewBox="0 0 420 300" width="420" height="300" overflow="visible">
        <rect x="8" y="256" width="404" height="34" rx="10" fill="#c99a62" stroke="${O}" stroke-width="5"/>
        <path d="M30 272 H 200 M240 276 H 380" stroke="#a87a45" stroke-width="3" stroke-linecap="round"/>
        ${rings}
        <path d="M${cx} ${by - H} C ${cx + 2} ${by - H - 14}, ${cx + 8} ${by - H - 22}, ${cx + 14} ${by - H - 26}" fill="none" stroke="#d8c7a0" stroke-width="6" stroke-linecap="round"/>
        <path d="M${cx - 34} ${by} C ${cx - 30} ${by - 30}, ${cx + 30} ${by - 30}, ${cx + 34} ${by} Z" fill="#efe2c2" stroke="${RING}" stroke-width="3"/>
        <g data-part="mist">${drops}</g>
        <g data-part="knife">
          <path d="M60 92 C 120 98, 220 100, 300 94 L 300 52 C 230 52, 140 60, 60 92 Z" fill="#dfe6f2" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M80 86 C 150 90, 230 90, 296 86" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
          <rect x="298" y="56" width="16" height="40" rx="4" fill="#9aa7bf" stroke="${O}" stroke-width="4"/>
          <rect x="312" y="60" width="96" height="32" rx="12" fill="#1d3b7a" stroke="${O}" stroke-width="5"/>
          <circle cx="338" cy="76" r="4" fill="#9fd0ff"/><circle cx="380" cy="76" r="4" fill="#9fd0ff"/>
        </g>
      </svg>`,
    };
  }

  /* ---------- eye: one big human eye, close-up (centre anchor, 360 × 250) with the tear gland above its outer corner (part `gland`).
     `sting: {at, until?}` = the eye squints, red veins show, it trembles a little; `alarm: <time>` = a golden nerve signal runs from
     the eye to the gland, the gland glows and tears start; `tear: {at, until?}` = tears roll down (also without alarm);
     `blink: [times]`. ---------- */
  function eye() {
    const id = 'eye' + (++n), SK = '#f1b48e';
    const al = 'M40 130 Q 180 20 320 130 Q 180 230 40 130 Z';
    const drops = [0, 1, 2].map(i => `<path d="M0 -14 C 6 -4, 10 2, 10 7 A 10 10 0 0 1 -10 7 C -10 2, -6 -4, 0 -14 Z" fill="#9fd0ff" stroke="${O}" stroke-width="3" opacity="0"/>`).join('');
    return {
      w: 360, h: 250, anchor: 'center', pivots: {}, eyeball: true,
      svg: `<svg viewBox="0 0 360 250" width="360" height="250" overflow="visible">
        <defs><clipPath id="${id}c"><path d="${al}"/></clipPath>
          <filter id="${id}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>
        <path d="M30 128 Q 180 -2 330 128" fill="none" stroke="#c98a66" stroke-width="7" stroke-linecap="round" opacity=".5"/>
        <g data-part="glandGlow" opacity="0"><ellipse cx="286" cy="52" rx="44" ry="30" fill="#ffd166" filter="url(#${id}f)"/></g>
        <g data-part="gland"><path d="M252 58 C 256 32, 300 24, 322 42 C 332 54, 318 70, 296 70 C 276 72, 252 70, 252 58 Z" fill="#f6b9c9" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M270 52 q 8 -8 16 0 q 8 8 16 0" fill="none" stroke="#e58aa6" stroke-width="3" stroke-linecap="round"/></g>
        <path d="${al}" fill="#f4f8ff"/>
        <g clip-path="url(#${id}c)">
          <g data-part="veins" opacity="0"><path d="M44 130 C 70 124, 84 132, 104 122 M52 146 C 74 150, 90 144, 108 150 M316 128 C 290 122, 276 132, 258 124 M306 146 C 286 150, 268 142, 252 150" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/></g>
          <circle cx="180" cy="126" r="52" fill="#3b82f6" stroke="${O}" stroke-width="4"/>
          <circle cx="180" cy="126" r="40" fill="none" stroke="#60a5fa" stroke-width="6" opacity=".7"/>
          <circle cx="180" cy="126" r="24" fill="${O}"/><circle cx="196" cy="110" r="9" fill="#fff"/>
          <path data-part="wet" d="M60 150 Q 180 226 300 150" fill="none" stroke="#bfe3ff" stroke-width="8" stroke-linecap="round" opacity="0"/>
          <g data-part="lid" transform="translate(0 20) scale(1 0) translate(0 -20)"><rect x="30" y="20" width="300" height="200" fill="${SK}"/>
            <path d="M30 218 H 330" stroke="${O}" stroke-width="5"/></g>
        </g>
        <path d="${al}" fill="none" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M84 84 l -10 -16 M120 62 l -6 -18 M160 52 l -2 -18 M200 52 l 2 -18 M240 62 l 6 -18 M276 84 l 10 -16" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        <path data-part="nerve" d="M214 100 C 236 84, 250 76, 268 64" fill="none" stroke="#ffd166" stroke-width="7" stroke-linecap="round" stroke-dasharray="10 12" opacity="0"/>
        <g data-part="tears">${drops}</g>
      </svg>`,
    };
  }

  /* ---------- plutomap: Pluto's whole surface "unrolled" into an equal-area (Mollweide) map – ellipse 2:1, center anchor.
     At scale 1 it has the same px-per-km² as `countrymap` (Pluto ≈ 17.7 million km², NASA diameter 2,377 km);
     scale 0.969 = the old pre-2015 estimate (≈ 16.6 million km²). ---------- */
  function plutomap() {
    const id = 'pm' + (++n); const a = 258, b = 129, P = 14, cx = a + P, cy = b + P;
    const mer = [1 / 3, 2 / 3].map(k => `<ellipse cx="${cx}" cy="${cy}" rx="${a * k}" ry="${b}" fill="none" stroke="${O}" stroke-width="2.5" opacity=".2"/>`).join('');
    const par = [-0.82, -0.45, 0, 0.45, 0.82].map(k => `<path d="M0 ${cy + b * k} H ${2 * cx}" stroke="${O}" stroke-width="2.5" opacity="${k ? .2 : .32}"/>`).join('');
    return {
      w: 2 * cx, h: 2 * cy, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 ${2 * cx} ${2 * cy}" width="${2 * cx}" height="${2 * cy}" overflow="visible">
        <defs><clipPath id="${id}c"><ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}"/></clipPath></defs>
        <ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="#e6c9a0"/>
        <g clip-path="url(#${id}c)">
          <path d="M${cx - 250} ${cy + 6} c 40 -34 120 -40 190 -22 c 30 8 40 30 10 42 c -50 20 -120 10 -170 22 c -20 4 -40 -24 -30 -42z" fill="#8f4f36"/>
          <path d="M${cx + 150} ${cy + 20} c 30 -14 80 -10 100 8 c 10 12 -20 26 -60 22 c -30 -2 -50 -20 -40 -30z" fill="#8f4f36" opacity=".75"/>
          <path d="M${cx + 46} ${cy + 66} C ${cx - 4} ${cy + 34}, ${cx - 18} ${cy - 18}, ${cx + 12} ${cy - 34} C ${cx + 32} ${cy - 44}, ${cx + 46} ${cy - 30}, ${cx + 50} ${cy - 14} C ${cx + 56} ${cy - 32}, ${cx + 74} ${cy - 44}, ${cx + 94} ${cy - 32} C ${cx + 122} ${cy - 14}, ${cx + 104} ${cy + 34}, ${cx + 46} ${cy + 66} Z" fill="#fff3e0"/>
          <circle cx="${cx - 150}" cy="${cy - 70}" r="14" fill="#8f4f36" opacity=".3"/><circle cx="${cx + 170}" cy="${cy - 64}" r="11" fill="#8f4f36" opacity=".3"/>
          <circle cx="${cx - 60}" cy="${cy + 88}" r="12" fill="#8f4f36" opacity=".28"/><circle cx="${cx + 200}" cy="${cy + 70}" r="9" fill="#8f4f36" opacity=".28"/>
          ${mer}${par}
        </g>
        <ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="${O}" stroke-width="5"/>
      </svg>`,
    };
  }

  /* ---------- countrymap: country outline on an equal-area projection, center anchor (same px per km² as plutomap at
     scale 1). variant `russia` (blue, 616 × 364, ≈ 17.1 million km²) | `texas` (gold, 108 × 104, ≈ 0.7 million km²). ---------- */
  const COUNTRY = {
    russia: { w: 616, h: 364, fill: '#3b82f6', d: 'M559.0 251.4 L572.3 260.3 L564.1 263.1 L568.4 275.5 L577.8 279.3 L581.1 284.4 L574.6 282.9 L575.1 290.8 L570.3 285.4 L566.2 278.0 L560.6 270.7 L558.0 264.5 L551.7 254.8 L544.4 249.7 L538.1 239.7 L539.6 233.5 L535.7 231.5 L536.7 229.1 L541.1 233.0 L547.4 238.7 L552.2 245.7 L559.0 251.4Z M542.3 24.4 L544.7 22.6 L538.4 22.0 L540.7 13.3 L549.2 8.0 L552.8 12.1 L553.1 18.0 L561.5 19.8 L563.1 21.7 L562.4 25.0 L559.1 27.1 L555.8 31.2 L552.0 31.0 L550.0 34.2 L550.3 38.4 L547.0 39.4 L544.0 37.7 L545.1 42.3 L549.4 42.1 L552.4 45.2 L519.1 34.6 L527.1 29.0 L537.0 22.8 L542.3 24.4Z M426.5 80.9 L429.6 86.8 L423.1 91.8 L421.4 95.7 L414.4 93.7 L411.9 88.2 L413.1 85.3 L417.7 82.3 L426.5 80.9Z M226.7 116.8 L224.9 116.4 L218.8 109.5 L220.9 106.2 L219.0 101.1 L222.1 97.5 L225.3 98.0 L228.6 94.5 L237.3 92.5 L236.4 90.2 L245.7 88.4 L247.9 85.0 L254.6 84.7 L263.5 84.5 L270.0 87.0 L274.7 86.1 L278.5 87.1 L278.0 90.7 L275.4 92.3 L266.9 92.2 L259.1 91.9 L248.4 94.2 L240.2 98.5 L231.7 102.2 L227.3 108.0 L226.7 116.8Z M351.6 101.5 L352.7 105.7 L354.2 103.4 L360.0 102.6 L365.3 105.8 L367.7 108.6 L368.2 113.0 L366.4 116.0 L361.4 121.7 L360.1 124.5 L363.2 125.2 L367.1 126.7 L368.9 124.7 L371.3 129.8 L371.9 127.4 L375.3 125.2 L383.2 124.5 L385.0 128.1 L395.3 125.9 L393.0 119.7 L398.3 119.2 L401.9 117.5 L407.5 119.9 L411.1 124.3 L411.3 128.2 L417.5 132.8 L423.0 133.8 L420.8 124.6 L426.6 125.8 L429.2 121.4 L435.1 120.7 L435.3 117.6 L439.6 116.0 L433.2 110.7 L433.6 105.7 L454.6 94.6 L459.9 96.5 L469.6 95.7 L475.3 85.9 L479.6 82.4 L483.9 82.5 L489.0 86.5 L493.0 84.9 L493.6 80.6 L496.1 76.0 L500.2 72.0 L501.9 66.6 L511.1 65.4 L510.1 60.7 L504.0 60.5 L501.0 57.6 L506.6 50.1 L508.1 44.2 L514.4 37.5 L519.1 34.6 L552.4 45.2 L552.5 45.2 L554.9 51.0 L553.0 55.3 L558.3 53.7 L565.7 54.1 L568.4 53.2 L571.9 53.9 L573.8 55.7 L570.0 62.1 L572.6 75.2 L572.3 79.0 L575.5 87.4 L577.8 95.5 L580.7 98.8 L572.9 101.3 L573.7 114.6 L570.0 114.6 L571.1 120.2 L567.2 124.4 L571.2 128.9 L575.2 138.3 L578.1 140.3 L582.5 137.1 L592.4 145.1 L590.3 149.0 L594.9 155.2 L599.0 155.8 L597.6 165.7 L604.2 173.5 L601.2 181.0 L606.8 188.2 L608.0 199.7 L602.4 197.1 L591.8 190.1 L576.0 179.0 L568.7 169.0 L567.2 162.5 L564.3 159.6 L567.1 152.8 L563.2 139.5 L560.1 128.0 L558.4 117.6 L549.7 108.0 L547.9 112.5 L552.6 118.6 L554.6 133.0 L544.2 129.1 L540.3 139.4 L544.6 157.2 L550.9 158.1 L546.1 167.0 L542.1 172.6 L538.0 167.9 L532.4 171.8 L531.5 178.7 L520.7 186.5 L511.2 197.7 L509.1 220.2 L504.2 247.6 L511.4 244.5 L516.3 247.8 L521.4 246.7 L521.7 241.3 L526.6 238.6 L537.8 242.2 L542.0 248.2 L543.5 257.8 L548.7 266.7 L554.0 279.8 L553.2 295.4 L554.6 301.6 L552.6 314.7 L550.1 327.7 L548.9 334.2 L543.7 342.8 L540.2 344.9 L535.0 343.0 L529.9 352.6 L530.1 355.6 L528.7 354.6 L527.0 350.7 L529.8 349.0 L526.5 339.4 L522.1 333.5 L525.5 328.3 L532.7 326.2 L532.6 316.8 L530.1 307.4 L530.6 303.5 L529.7 295.1 L522.6 302.1 L519.7 307.5 L511.9 311.6 L506.4 305.3 L497.9 302.7 L488.0 304.2 L483.0 297.2 L479.3 293.1 L476.0 290.5 L469.8 283.7 L464.5 282.4 L456.4 282.8 L450.1 285.4 L444.6 288.9 L441.7 294.3 L445.1 295.4 L446.5 299.9 L444.5 303.4 L442.4 313.6 L443.4 317.2 L437.3 324.6 L430.0 323.2 L423.7 325.5 L420.3 323.4 L416.8 323.2 L410.0 330.8 L403.0 333.5 L398.2 336.5 L390.9 336.1 L385.8 336.9 L381.9 333.0 L376.1 329.5 L370.4 328.9 L363.6 330.6 L358.4 332.5 L350.4 329.2 L349.2 322.9 L342.8 320.8 L337.9 319.8 L332.0 316.2 L326.2 325.0 L328.3 330.1 L322.7 335.9 L314.8 333.3 L309.3 332.6 L305.9 328.3 L300.2 327.6 L295.7 324.5 L287.0 327.4 L275.4 333.1 L269.3 333.5 L267.0 333.8 L265.0 328.1 L257.8 327.7 L256.2 323.6 L252.8 321.1 L251.3 315.7 L248.8 313.5 L240.7 313.6 L234.8 306.7 L230.8 310.2 L226.1 285.7 L222.2 277.2 L224.8 275.2 L210.2 278.3 L205.5 276.8 L207.6 272.6 L202.9 267.3 L197.3 267.0 L199.5 258.2 L192.5 252.6 L187.0 253.8 L174.7 250.6 L171.6 251.2 L154.2 243.8 L150.7 245.0 L150.6 252.0 L145.3 251.2 L144.9 253.7 L138.5 254.4 L142.4 264.3 L139.2 267.0 L133.1 262.4 L130.4 263.6 L127.3 255.8 L120.4 250.7 L113.8 250.1 L110.9 243.2 L105.7 230.7 L99.5 225.2 L85.4 224.4 L80.8 228.7 L80.2 220.9 L70.8 224.6 L70.7 227.1 L64.0 229.4 L63.4 237.3 L66.5 240.3 L65.3 247.3 L62.0 250.2 L63.3 253.4 L58.0 255.3 L53.0 252.2 L43.0 254.4 L41.5 264.7 L37.4 268.6 L35.9 281.3 L30.9 281.2 L28.8 282.1 L27.1 279.6 L27.3 272.4 L26.3 270.8 L24.8 266.3 L25.8 262.3 L23.0 256.5 L19.6 254.5 L19.9 252.5 L17.2 242.9 L12.4 234.6 L10.2 229.3 L9.0 229.4 L9.6 218.0 L8.0 210.1 L8.9 202.4 L12.4 205.2 L20.6 204.6 L21.3 199.7 L29.0 204.5 L30.3 203.1 L26.2 199.7 L29.2 197.4 L32.8 198.3 L36.5 202.4 L39.2 201.3 L42.0 197.1 L46.7 196.0 L48.6 194.2 L46.0 185.7 L44.1 183.1 L45.3 177.7 L41.9 175.0 L40.7 167.3 L42.1 166.3 L44.1 162.4 L42.2 158.5 L44.2 156.5 L46.3 156.7 L48.6 150.9 L45.3 146.6 L44.9 145.0 L42.6 144.9 L42.0 143.0 L46.0 138.8 L47.9 136.1 L49.0 136.6 L50.7 140.4 L53.2 141.1 L54.4 138.5 L54.1 134.7 L55.6 134.1 L56.0 131.4 L59.4 125.6 L61.9 125.3 L65.1 122.8 L64.8 117.4 L62.9 115.7 L64.5 114.0 L64.3 108.3 L68.2 104.5 L71.8 102.1 L72.7 99.1 L75.9 99.6 L82.6 94.6 L88.3 95.2 L89.4 93.9 L95.6 96.1 L97.5 90.1 L110.9 92.8 L116.9 93.7 L121.4 92.8 L124.3 84.9 L130.0 83.6 L134.4 77.6 L142.1 76.3 L149.5 68.2 L156.6 68.0 L160.0 61.1 L165.8 58.9 L167.4 60.8 L172.7 63.8 L176.7 65.1 L174.1 72.0 L176.3 80.2 L174.3 95.6 L172.3 100.1 L167.7 103.7 L161.9 103.4 L156.9 100.1 L155.0 83.5 L152.9 81.9 L149.9 90.0 L146.6 92.4 L139.0 97.3 L139.2 102.8 L138.8 106.6 L142.5 104.6 L144.5 100.6 L148.5 100.8 L148.7 111.2 L152.1 112.4 L156.0 106.7 L167.4 108.0 L168.9 110.9 L168.5 115.3 L174.3 113.0 L176.7 107.5 L181.7 105.5 L184.5 100.2 L187.8 108.8 L185.3 113.4 L181.9 111.0 L178.2 114.2 L177.6 118.2 L182.4 120.8 L187.0 117.6 L194.6 119.6 L207.6 121.8 L209.0 123.7 L203.2 125.5 L205.5 128.8 L209.1 128.1 L213.8 131.6 L219.6 131.7 L219.2 138.0 L225.5 135.4 L225.9 129.5 L228.9 128.1 L234.5 135.2 L236.5 139.7 L241.2 153.9 L245.2 150.9 L244.7 145.4 L245.5 143.8 L242.8 141.3 L245.7 138.2 L247.9 131.6 L249.2 129.2 L257.5 124.9 L262.9 118.9 L265.3 118.2 L270.3 123.2 L268.7 127.8 L263.3 133.0 L263.6 136.2 L261.9 142.0 L256.2 152.5 L257.1 158.7 L253.5 163.4 L242.3 171.7 L245.3 174.6 L247.8 172.3 L252.2 171.8 L254.7 168.2 L258.9 165.6 L259.1 160.3 L262.7 155.7 L259.9 153.7 L261.2 149.0 L266.9 142.0 L266.5 134.2 L273.4 130.8 L275.3 124.9 L276.5 125.2 L275.9 130.2 L271.6 137.4 L273.8 140.0 L275.0 133.8 L280.4 132.2 L285.7 133.6 L288.8 139.7 L288.7 132.2 L291.4 123.5 L296.0 123.0 L301.4 124.9 L306.8 125.0 L305.9 120.2 L309.7 115.3 L312.3 115.5 L317.2 112.1 L323.0 111.7 L323.9 109.5 L329.5 109.1 L331.0 111.2 L335.9 106.8 L339.6 106.9 L340.1 103.2 L341.8 99.6 L346.1 95.8 L349.5 98.3 L347.1 100.7 L351.6 101.5Z M337.9 86.1 L334.2 87.0 L329.7 84.3 L327.4 80.8 L327.0 74.6 L325.2 72.7 L329.6 67.4 L332.7 65.7 L335.1 70.1 L338.3 78.4 L337.9 86.1Z' },
    texas: { w: 108, h: 104, fill: '#ffd257', d: 'M42.1 6.2 L54.7 6.4 L54.6 23.1 L55.1 23.0 L56.7 24.6 L57.6 24.4 L59.8 24.4 L60.3 26.1 L61.8 26.0 L63.3 26.7 L64.7 26.6 L65.3 27.3 L66.2 26.5 L67.6 26.9 L68.2 27.8 L69.2 27.9 L69.8 29.1 L71.0 28.0 L72.7 28.6 L73.3 29.3 L74.2 28.9 L74.8 30.0 L76.5 28.0 L77.1 29.0 L78.6 29.0 L80.1 29.5 L80.7 30.3 L82.1 28.9 L83.6 28.5 L84.3 28.9 L85.9 28.0 L86.4 28.5 L88.2 28.4 L88.6 27.7 L90.5 28.4 L91.2 29.4 L94.0 30.2 L94.8 31.0 L96.2 30.5 L97.2 30.8 L97.5 35.4 L97.9 44.2 L99.6 46.0 L99.8 47.9 L102.0 51.2 L102.2 53.1 L101.5 55.3 L100.8 56.3 L101.1 57.4 L100.7 58.4 L101.3 60.0 L99.7 63.1 L100.4 63.9 L99.2 64.0 L95.4 65.4 L93.9 64.8 L93.6 63.4 L92.7 64.4 L92.0 64.2 L91.7 65.5 L92.5 66.0 L92.7 67.6 L91.3 69.3 L89.1 71.5 L84.7 73.9 L84.2 73.6 L82.9 74.2 L82.8 73.7 L80.9 74.1 L80.1 73.0 L79.5 73.3 L81.6 75.4 L80.1 76.2 L78.8 75.8 L78.6 77.4 L76.9 79.0 L75.2 82.0 L74.1 85.1 L73.3 84.9 L73.1 86.0 L74.0 85.7 L73.6 88.0 L73.0 88.1 L73.0 89.4 L73.7 90.1 L74.0 92.7 L74.8 93.5 L75.1 95.2 L75.8 96.6 L73.4 97.6 L72.4 96.5 L70.6 96.1 L68.2 96.2 L66.1 94.8 L64.5 94.7 L63.3 93.5 L61.7 93.2 L60.6 92.1 L59.9 89.5 L58.5 88.0 L58.7 86.6 L58.1 85.2 L58.3 84.0 L57.3 82.6 L56.5 82.5 L55.2 81.3 L54.8 79.7 L53.7 78.3 L52.1 77.1 L51.3 74.5 L50.6 73.8 L49.6 71.7 L49.3 70.0 L48.4 68.8 L46.8 67.7 L46.4 66.9 L44.9 66.2 L43.8 64.3 L40.6 63.8 L38.6 63.9 L36.9 63.2 L36.6 64.1 L34.7 64.3 L33.3 66.1 L32.4 68.9 L32.0 68.9 L30.9 70.6 L29.7 70.6 L27.9 69.2 L23.3 66.9 L22.4 65.8 L20.7 64.6 L19.5 62.1 L19.6 59.9 L18.4 58.0 L18.2 56.5 L17.4 55.4 L14.6 53.8 L13.2 51.8 L12.0 51.0 L10.8 49.2 L9.0 48.2 L7.8 45.9 L6.8 45.3 L6.0 44.3 L6.3 43.4 L32.1 44.7 L32.4 36.1 L32.8 27.4 L33.6 6.0 L33.9 6.0 L42.1 6.2Z' },
  };
  function countrymap(variant) {
    const c = COUNTRY[variant] || COUNTRY.russia;
    return {
      w: c.w, h: c.h, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 ${c.w} ${c.h}" width="${c.w}" height="${c.h}" overflow="visible">
        <path d="${c.d}" fill="${c.fill}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      </svg>`,
    };
  }

  /* ---------- probe: small space probe (like a flyby probe) facing left – big white dish antenna, gold body, power boom.
     Center anchor, 320 × 220. Part `lens` (camera, flashes with `highlight`). Fly with motion "float", shadow false. ---------- */
  function probe() {
    const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round"`;
    return {
      w: 320, h: 220, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 320 220" width="320" height="220" overflow="visible">
        <path d="M196 132 L 292 176" stroke="${O}" stroke-width="16" stroke-linecap="round"/>
        <path d="M196 132 L 292 176" stroke="#5b6680" stroke-width="8" stroke-linecap="round"/>
        <rect x="262" y="150" width="44" height="46" rx="8" transform="rotate(24 284 173)" fill="#33415e" ${S}/>
        <path d="M270 160 l 26 12 M266 170 l 26 12 M262 180 l 26 12" stroke="#7d8aa6" stroke-width="3" transform="rotate(0)"/>
        <path d="M112 70 L 206 58 L 226 120 L 196 160 L 116 158 Z" fill="#e7b84a" ${S}/>
        <path d="M130 76 L 140 156 M160 66 L 166 158 M190 62 L 196 160" stroke="#b98a2a" stroke-width="3" opacity=".8"/>
        <g data-part="lens"><circle cx="210" cy="96" r="12" fill="#13213f" ${S}/><circle cx="207" cy="93" r="4" fill="#8fd3ff"/></g>
        <ellipse cx="96" cy="110" rx="40" ry="94" fill="#f2f7ff" ${S}/>
        <ellipse cx="90" cy="110" rx="26" ry="66" fill="#dbe6f7"/>
        <path d="M90 110 L 42 110" stroke="${O}" stroke-width="5"/>
        <path d="M58 100 L 40 110 L 58 120 Z" fill="#cbd8ee" ${S}/>
      </svg>`,
    };
  }


  /* ---------- spine: side view of a stack of 6 vertebrae (bone) with 5 discs (teal cushions with water dots) in between,
     center anchor, 300 × 600, back (spinous processes) to the right. `bristle: <time> | {at, dur, until}` = the discs get squeezed
     flat (and bulge a little), water dots fade, the stack sinks – `until` = they soak up water and spring back. Part `ref` = gold
     dashed line at the original top (shows the lost height). Exaggerated: each disc loses half its thickness. ---------- */
  function spine() {
    const V = 62, D = 30, top = 30, loss = D / 2, n = 6, bone = '#f3e6c8', boneD = '#cdb88f';
    let svg = '', bristle = [], pivots = {};
    for (let k = 0; k < n; k++) {
      const y = top + k * (V + D), below = n - 1 - k;
      svg += `<g data-part="v${k}"><path d="M232 ${y + 14} l 44 ${V / 2 - 14} l -44 ${V / 2 - 6} z" fill="${boneD}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="52" y="${y}" width="186" height="${V}" rx="16" fill="${bone}" stroke="${O}" stroke-width="5"/>
        <path d="M70 ${y + 18} h 150 M70 ${y + V - 18} h 150" stroke="${boneD}" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>`;
      bristle.push({ part: `v${k}`, shift: [[0, 0], [0, below * loss]] });
      if (k < n - 1) {
        const dy = y + V, cy = dy + D / 2, dbelow = n - 2 - k;
        svg += `<g data-part="d${k}"><rect x="48" y="${dy + 1}" width="194" height="${D - 2}" rx="${(D - 2) / 2}" fill="#22c3a6" stroke="${O}" stroke-width="4"/>
          <ellipse cx="138" cy="${cy}" rx="52" ry="${D / 2 - 6}" fill="#bff5ea"/></g>
          <g data-part="w${k}">${[96, 122, 148, 174].map((x, i) => `<circle cx="${x + (i % 2) * 4}" cy="${cy + (i % 2 ? 2 : -2)}" r="4.5" fill="#3b82f6"/>`).join('')}</g>`;
        const sh = [[0, 0], [0, dbelow * loss + loss / 2]];
        bristle.push({ part: `d${k}`, pivot: [145, cy], shift: sh, scale: [[1, 1], [1.07, 0.5]] });
        bristle.push({ part: `w${k}`, pivot: [145, cy], shift: sh, scale: [[1, 1], [1.07, 0.5]], op: [1, 0.12] });
      }
    }
    const ref = `<g data-part="ref"><path d="M20 ${top} h 270" stroke="#ffd257" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/></g>`;
    bristle.push({ part: 'ref', op: [0, 1] });
    return {
      w: 300, h: 600, anchor: 'center', pivots, bristle,
      svg: `<svg viewBox="0 0 300 600" width="300" height="600" overflow="visible">${svg}${ref}</svg>`,
    };
  }

  /* ---------- heightboard: wall measuring board (bottom anchor, 160 × 640) with a gold head slider that reaches left over a
     `person` standing at board-x − 0.2 (person `scale` 1.6, board `scale` 1, same ground). `bristle: <time> | {at, dur, until}` =
     the slider drops by 36 px – matches the person shrinking with `moves: [{at, scale: 0.93, dur}]` (same at/dur – exaggerated,
     say so). Part `ref` = gold dashed line at the morning height, appears with the drop. ---------- */
  function heightboard() {
    const Y = 117, drop = 36;
    let ticks = '';
    for (let i = 0; i <= 25; i++) { const y = 628 - i * 24, L = i % 5 === 0 ? 40 : 20; ticks += `<path d="M120 ${y} h ${-L}" stroke="#cfe6ff" stroke-width="${i % 5 === 0 ? 4 : 3}" stroke-linecap="round" opacity=".85"/>`; }
    return {
      w: 160, h: 640, pivots: {},
      bristle: [{ part: 'slider', shift: [[0, 0], [0, drop]] }, { part: 'ref', op: [0, 1] }],
      svg: `<svg viewBox="0 0 160 640" width="160" height="640" overflow="visible">
        <rect x="40" y="20" width="80" height="620" rx="10" fill="#1e4fbf" stroke="${O}" stroke-width="5"/>${ticks}
        <g data-part="ref"><path d="M-205 ${Y + 14} h 245" stroke="#ffd257" stroke-width="4" stroke-dasharray="12 9" stroke-linecap="round" opacity=".9"/></g>
        <g data-part="slider"><rect x="-205" y="${Y}" width="265" height="14" rx="7" fill="#ffd257" stroke="${O}" stroke-width="4"/>
          <rect x="34" y="${Y - 12}" width="92" height="38" rx="9" fill="#ffd257" stroke="${O}" stroke-width="4"/></g>
      </svg>`,
    };
  }

  /* ---------- elephant: African elephant, side view like the cow (bottom anchor, 430 × 310), `grey` / `blue`. Walks with
     `from`/`moves` (4 legs), ear flaps (part `ear`), trunk + tusk move with the head, tail swishes. ---------- */
  const ELE = {
    grey: { body: '#a3b1cc', far: '#7f8eac', ear: '#93a2c0', inner: '#f2b9c9', tusk: '#fff6e0', nail: '#e9eef7' },
    blue: { body: '#7fb0ff', far: '#5b8fe0', ear: '#6fa0f0', inner: '#ffc4d3', tusk: '#fff6e0', nail: '#e6f0ff' },
  };
  function elephant(variant) {
    const c = ELE[variant] || ELE.grey;
    const leg = (part, x, fill) => `<g data-part="${part}">
        <rect x="${x}" y="176" width="48" height="122" rx="18" fill="${fill}" stroke="${O}" stroke-width="5"/>
        <path d="M${x + 8} 296 q 5 -9 10 0 M${x + 22} 296 q 5 -9 10 0 M${x + 36} 296 q 3 -7 6 0" fill="${c.nail}" stroke="${O}" stroke-width="3"/></g>`;
    const trunk = 'M372 140 C 392 170, 398 212, 392 250 C 389 268, 398 280, 414 276';
    return {
      w: 430, h: 310,
      pivots: { legFB: [126, 186], legFF: [266, 186], legNB: [106, 186], legNF: [246, 186], tail: [70, 118], head: [306, 120], ear: [300, 84], lid: [354, 104], body: [190, 214] },
      svg: `<svg viewBox="0 0 430 310" width="430" height="310" overflow="visible">
        ${leg('legFB', 102, c.far)}${leg('legFF', 242, c.far)}
        <g data-part="tail">
          <path d="M70 118 C 46 140, 42 180, 48 214" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
          <path d="M70 118 C 46 140, 42 180, 48 214" fill="none" stroke="${c.body}" stroke-width="5" stroke-linecap="round"/>
          <path d="M48 206 l -9 24 M48 206 l 1 26 M48 206 l 10 22" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g data-part="body">
          <path d="M64 150 C 60 84, 120 52, 200 54 C 270 56, 316 84, 318 140 C 320 196, 290 222, 200 222 C 110 222, 66 210, 64 150 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M110 92 C 150 74, 214 72, 262 86" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
          <path d="M120 206 C 160 214, 230 214, 270 204" fill="none" stroke="${c.far}" stroke-width="5" stroke-linecap="round" opacity=".6"/>
        </g>
        ${leg('legNB', 82, c.body)}${leg('legNF', 222, c.body)}
        <g data-part="head">
          <path d="${trunk}" fill="none" stroke="${O}" stroke-width="40" stroke-linecap="round"/>
          <path d="${trunk}" fill="none" stroke="${c.body}" stroke-width="30" stroke-linecap="round"/>
          <path d="M386 196 h 14 M386 216 h 14 M384 236 h 14" stroke="${c.far}" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="338" cy="118" r="58" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <path d="M360 160 C 372 182, 394 188, 410 178" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/>
          <path d="M360 160 C 372 182, 394 188, 410 178" fill="none" stroke="${c.tusk}" stroke-width="7" stroke-linecap="round"/>
          <g data-part="ear">
            <path d="M302 70 C 258 54, 222 88, 228 138 C 232 184, 270 206, 300 186 C 316 170, 318 104, 302 70 Z" fill="${c.ear}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M296 88 C 266 80, 246 104, 250 138 C 254 170, 278 184, 294 170 C 304 152, 306 112, 296 88 Z" fill="${c.inner}" opacity=".55"/>
          </g>
          <circle cx="356" cy="104" r="9" fill="#fff" stroke="${O}" stroke-width="3.5"/>
          <circle cx="359" cy="105" r="5" fill="${O}"/><circle cx="360.5" cy="102.5" r="1.8" fill="#fff"/>
          <g data-part="lid"><path d="M346 104 a 10 10 0 0 1 20 0 z" fill="${c.body}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>
        </g>
      </svg>`,
    };
  }

  /* ---------- cloud: fluffy cumulus (centre anchor, 520 × 300), `white` / `rain` (grey, heavier). Part `body` breathes,
     `bristle: <time> | {at, dur, until}` = shows the water inside: blue droplets appear all through the cloud (part `dots`)
     – e.g. "every cubic metre holds half a gram of water". Variant `measure` (white) = instead gold dashed size arrows
     (width + height, part `size`) appear with `bristle` – label them "1 km". ---------- */
  const CLOUD = { white: { fill: '#eef5ff', shade: '#c7d8f2', hi: '#ffffff' }, measure: { fill: '#eef5ff', shade: '#c7d8f2', hi: '#ffffff' }, rain: { fill: '#9aa8c4', shade: '#7686a6', hi: '#c4cee2' } };
  function cloud(variant) {
    const c = CLOUD[variant] || CLOUD.white, id = 'cloud' + (++n);
    const puffs = [[128, 168, 74], [220, 118, 96], [330, 104, 92], [420, 160, 74], [270, 176, 80]];
    const base = `<rect x="60" y="150" width="400" height="104" rx="52"/>`;
    const shape = puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + base;
    let dots = '', seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) dots += `<circle cx="${(70 + rnd() * 380).toFixed(0)}" cy="${(30 + rnd() * 220).toFixed(0)}" r="${(3 + rnd() * 3.5).toFixed(1)}" fill="#3b82f6"/>`;
    return {
      w: 520, h: 300, anchor: 'center', pivots: { body: [260, 254] },
      bristle: variant === 'measure' ? [{ part: 'size', op: [0, 1] }] : [{ part: 'dots', op: [0, 0.9] }],
      svg: `<svg viewBox="0 0 520 300" width="520" height="300" overflow="visible">
        <defs><clipPath id="${id}c">${shape}</clipPath></defs>
        <g data-part="body">
          <g fill="${O}" stroke="${O}" stroke-width="12">${shape}</g>
          <g fill="${c.fill}">${shape}</g>
          <g clip-path="url(#${id}c)">
            <rect x="40" y="214" width="440" height="60" fill="${c.shade}"/>
            <circle cx="200" cy="80" r="46" fill="${c.hi}" opacity=".7"/><circle cx="318" cy="64" r="40" fill="${c.hi}" opacity=".6"/>
            <g data-part="dots" opacity="0">${dots}</g>
          </g>
        </g>
        ${variant !== 'measure' ? '' : `<g data-part="size" opacity="0" stroke="#ffd257" stroke-width="5" stroke-linecap="round" fill="none">
          <path d="M60 290 H 460" stroke-dasharray="14 10"/><path d="M74 278 L 60 290 L 74 302 M446 278 L 460 290 L 446 302"/>
          <path d="M494 12 V 254" stroke-dasharray="14 10"/><path d="M482 26 L 494 12 L 506 26 M482 240 L 494 254 L 506 240"/>
        </g>`}
      </svg>`,
    };
  }

  /* ---------- peanut (legume): variant `plant` (default, 600 × 520, bottom anchor) = low peanut plant above the ground with
     yellow flowers and a soil cut-away below (soil line at 300 of 520): `trail: {at, dur}` = the flower stalks ("pegs") grow down
     into the soil, `bristle: <time> | {at, dur}` = the pods swell at their tips underground; `shell` (320 × 180, centre anchor) =
     opened peanut shell with two seeds; `pea` (340 × 160, centre anchor) = opened green pea pod – both are legumes. ---------- */
  function peanut(variant) {
    const id = 'pnut' + (++n);
    const SHELL = '#e2b878', SHELLD = '#b98a4c', SEED = '#c9734a', SEEDH = '#e8a07a';
    const podShape = (cx, cy, rot, s = 1) => `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
        <path d="M-46 0 C -46 -26, -24 -30, -8 -20 C 0 -16, 4 -16, 12 -21 C 30 -32, 50 -22, 50 0 C 50 22, 30 32, 12 21 C 4 16, 0 16, -8 20 C -24 30, -46 26, -46 0 Z"
          fill="${SHELL}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-36 -8 L 38 -8 M-38 6 L 40 6 M-24 -18 L -24 18 M-8 -14 L -8 14 M10 -14 L 10 14 M28 -20 L 28 20" stroke="${SHELLD}" stroke-width="3" stroke-linecap="round" opacity=".75"/>
      </g>`;
    if (variant === 'shell') {
      return {
        w: 320, h: 180, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 320 180" width="320" height="180" overflow="visible">
          <path d="M20 90 C 20 30, 90 22, 130 50 C 150 62, 170 62, 190 50 C 230 22, 300 30, 300 90 C 300 150, 230 158, 190 130 C 170 118, 150 118, 130 130 C 90 158, 20 150, 20 90 Z"
            fill="${SHELL}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M40 90 C 40 50, 92 46, 126 68 C 148 80, 172 80, 194 68 C 228 46, 280 50, 280 90 C 280 130, 228 134, 194 112 C 172 100, 148 100, 126 112 C 92 134, 40 130, 40 90 Z" fill="#f5dcaa"/>
          <g stroke="${O}" stroke-width="5"><ellipse cx="88" cy="90" rx="44" ry="34" fill="${SEED}"/><ellipse cx="232" cy="90" rx="44" ry="34" fill="${SEED}"/></g>
          <ellipse cx="74" cy="78" rx="16" ry="9" fill="${SEEDH}" opacity=".8"/><ellipse cx="218" cy="78" rx="16" ry="9" fill="${SEEDH}" opacity=".8"/>
          <path d="M120 92 q 6 -4 10 0 M262 92 q 6 -4 10 0" stroke="#8c4a2c" stroke-width="3" fill="none" stroke-linecap="round"/>
        </svg>`,
      };
    }
    if (variant === 'pea') {
      let peas = ''; for (let i = 0; i < 5; i++) peas += `<circle cx="${82 + i * 46}" cy="${84 - Math.sin((i + 0.5) / 5 * Math.PI) * 6}" r="21" fill="#7fd36b" stroke="${O}" stroke-width="4"/><circle cx="${76 + i * 46}" cy="${76 - Math.sin((i + 0.5) / 5 * Math.PI) * 6}" r="6" fill="#c4f0b0"/>`;
      return {
        w: 340, h: 160, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 340 160" width="340" height="160" overflow="visible">
          <path d="M14 70 C 60 150, 280 150, 326 70 C 300 104, 40 104, 14 70 Z" fill="#2fb37a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M24 74 C 80 40, 260 40, 316 74 C 280 96, 60 96, 24 74 Z" fill="#a8e6a0" stroke="${O}" stroke-width="4"/>
          ${peas}
          <path d="M14 70 C 4 60, 6 46, 18 40" stroke="#2fb37a" stroke-width="7" fill="none" stroke-linecap="round"/>
        </svg>`,
      };
    }
    // plant with soil cut-away
    const leaflet = (x, y, ang) => `<g transform="translate(${x} ${y}) rotate(${ang})">
        <path d="M0 0 L 0 -40" stroke="#2a8f5c" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="-16" cy="-22" rx="17" ry="10" transform="rotate(-28 -16 -22)" fill="#3fc283" stroke="${O}" stroke-width="3.5"/>
        <ellipse cx="16" cy="-22" rx="17" ry="10" transform="rotate(28 16 -22)" fill="#3fc283" stroke="${O}" stroke-width="3.5"/>
        <ellipse cx="-14" cy="-48" rx="16" ry="10" transform="rotate(-38 -14 -48)" fill="#58d696" stroke="${O}" stroke-width="3.5"/>
        <ellipse cx="14" cy="-48" rx="16" ry="10" transform="rotate(38 14 -48)" fill="#58d696" stroke="${O}" stroke-width="3.5"/>
      </g>`;
    const branches = [[300, 300, 150, 200], [300, 300, 214, 140], [300, 300, 300, 100], [300, 300, 386, 140], [300, 300, 450, 200], [300, 300, 90, 262], [300, 300, 510, 262]];
    let stems = '', leaves = '';
    for (const [x0, y0, x1, y1] of branches) {
      stems += `<path d="M${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.max(y1, y0 - 60)}, ${x1} ${y1}" stroke="${O}" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.max(y1, y0 - 60)}, ${x1} ${y1}" stroke="#2a8f5c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      const ang = Math.atan2(x1 - x0, y0 - y1) * 57.3;
      leaves += leaflet(x1, y1 + 6, ang * 0.6);
      const cy = Math.max(y1, y0 - 60), cx = (x0 + x1) / 2, u = 0.55, mx = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, my = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      leaves += leaflet(mx, my, ang + (x1 < x0 ? -55 : 55));
    }
    const flower = (x, y) => `<g transform="translate(${x} ${y}) scale(1.35)"><ellipse cx="0" cy="-10" rx="17" ry="15" fill="#ffd257" stroke="${O}" stroke-width="3.5"/>
        <ellipse cx="0" cy="4" rx="10" ry="8" fill="#f59e0b" stroke="${O}" stroke-width="3"/><path d="M-7 -14 L 0 -4 L 7 -14" stroke="#e08a12" stroke-width="2.5" fill="none"/></g>`;
    const flowers = [[236, 282], [300, 272], [366, 280]];
    const pegs = [[[236, 296], [206, 448]], [[300, 290], [300, 470]], [[366, 294], [402, 444]]];
    const tips = [[206, 452, -18], [300, 474, 4], [402, 448, 16]];
    let specks = '', seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 46; i++) specks += `<circle cx="${(30 + rnd() * 540).toFixed(0)}" cy="${(318 + rnd() * 190).toFixed(0)}" r="${(2 + rnd() * 3).toFixed(1)}" fill="#8a6644" opacity=".55"/>`;
    return {
      w: 600, h: 520, pivots: { body: [300, 300] },
      bristle: tips.map(([x, y], i) => ({ part: 'pod' + i, pivot: [x, y], scale: [[0.15, 0.15], [1, 1]], op: [0, 1] })),
      svg: `<svg viewBox="0 0 600 520" width="600" height="520" overflow="visible">
        <defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4b2f"/><stop offset="1" stop-color="#3f2a1b"/></linearGradient></defs>
        <rect x="14" y="300" width="572" height="214" rx="34" fill="url(#${id}s)" stroke="${O}" stroke-width="6"/>
        ${specks}
        <path d="M14 302 H 586" stroke="#8fd16b" stroke-width="8" stroke-linecap="round"/>
        <g data-part="body">${stems}${leaves}</g>
        <g data-part="trail" stroke-dashoffset="1">${pegs.map(([[ax, ay], [bx, by]]) => `<path pathLength="1" stroke-dasharray="1 1" d="M${ax} ${ay} C ${ax} ${ay + 50}, ${bx} ${by - 90}, ${bx} ${by}" fill="none" stroke="#d9f0b8" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>
        ${tips.map(([x, y, r], i) => `<g data-part="pod${i}" opacity="0">${podShape(x, y, r, 1.1)}</g>`).join('')}
        <g data-part="flowers">${flowers.map(([x, y]) => flower(x, y)).join('')}</g>
      </svg>`,
    };
  }

  /* ---------- snow (snow is clear ice that looks white): variant `flake` (default, 400 × 400, centre anchor) = big glassy
     six-armed ice crystal (turn it with `spin`); `pane` (360 × 440, centre anchor) = clear window pane – `bristle` = it shatters
     and the pieces turn white; `pile` (760 × 440, bottom anchor) = zoomed-in snow: tiny crystals with air in between –
     `trail: {at, dur}` = a light ray zigzags from crystal to crystal and back out, `bristle` = crystals light up white and three
     colour rays (red, green, blue) merge into one white spot above; `hole` (600 × 560, bottom anchor, snow surface at 120 of 560) =
     cross-section of a deep hole in the snow – `trail` = light runs down between the walls and turns from white to blue,
     `bristle` = the hole glows blue from the bottom; `berg` (560 × 520, bottom anchor, water line at 200 – pair it with stage `water`) = iceberg in the sea –
     `bristle` = the thick ice glows deep blue. ---------- */
  function snow(variant) {
    const id = 'snow' + (++n);
    let seed = 5; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    // small crystal (star or hex plate) at x, y, radius r
    const tiny = (x, y, r, rot, star) => {
      if (!star) { let p = ''; for (let k = 0; k < 6; k++) { const a = (k * 60 + rot) * Math.PI / 180; p += `${k ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)} `; }
        return `<path d="${p}Z" fill="#cfeeff" fill-opacity=".35" stroke="#e8f7ff" stroke-width="3.5" stroke-linejoin="round"/>`; }
      let p = ''; for (let k = 0; k < 3; k++) { const a = (k * 60 + rot) * Math.PI / 180, dx = r * Math.cos(a), dy = r * Math.sin(a); p += `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)} `; }
      return `<path d="${p}" stroke="#e8f7ff" stroke-width="4" stroke-linecap="round"/>`;
    };
    if (variant === 'pane') {
      const cx = 186, cy = 200, angs = [0, 28, 61, 95, 122, 151, 183, 214, 246, 271, 303, 333];
      const rings = [0, 34, 96, 170, 420];
      const P = (r, a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(cy + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
      const shades = ['#ffffff', '#eef8ff', '#dcefff', '#f6fbff', '#e4f3ff'];
      let shards = '', cracks = '';
      for (let i = 0; i < angs.length; i++) {
        const a0 = angs[i], a1 = angs[(i + 1) % angs.length] + (i === angs.length - 1 ? 360 : 0);
        for (let j = 0; j < rings.length - 1; j++) {
          const w0 = rings[j] + (j ? (rnd() - 0.5) * 18 : 0), w1 = rings[j + 1] + (rnd() - 0.5) * 18;
          shards += `<path d="M${P(w0, a0)} L${P(w0, a1)} L${P(w1, a1)} L${P(w1, a0)} Z" fill="${shades[(i * 3 + j) % shades.length]}"/>`;
        }
        cracks += `M${cx} ${cy} L${P(420, a0)} `;
      }
      for (const r of rings.slice(1, 4)) { let p = ''; for (let i = 0; i <= angs.length; i++) p += `${i ? 'L' : 'M'}${P(r + ((i * 7) % 5 - 2) * 4, angs[i % angs.length] + (i === angs.length ? 360 : 0))} `; cracks += p; }
      return {
        w: 360, h: 440, anchor: 'center', pivots: {},
        bristle: [{ part: 'shards', op: [0, 0.94] }, { part: 'cracks', op: [0, 1] }, { part: 'clear', op: [1, 0] }],
        svg: `<svg viewBox="0 0 360 440" width="360" height="440" overflow="visible">
          <defs><clipPath id="${id}g"><rect x="44" y="44" width="272" height="352" rx="4"/></clipPath></defs>
          <rect x="20" y="20" width="320" height="400" rx="16" fill="#2f5fb8" stroke="${O}" stroke-width="6"/>
          <rect x="44" y="44" width="272" height="352" rx="4" fill="#0f2350" stroke="${O}" stroke-width="5"/>
          <g data-part="clear"><rect x="44" y="44" width="272" height="352" rx="4" fill="#bfe6ff" opacity=".16"/>
            <path d="M78 120 L 150 60 M82 178 L 206 74 M240 380 L 300 330" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".55"/></g>
          <g clip-path="url(#${id}g)">
            <g data-part="shards" opacity="0">${shards}</g>
            <g data-part="cracks" opacity="0"><path d="${cracks}" fill="none" stroke="#7fa8d8" stroke-width="2.5" stroke-linejoin="round"/></g>
          </g>
          <rect x="44" y="44" width="272" height="352" rx="4" fill="none" stroke="${O}" stroke-width="5"/>
        </svg>`,
      };
    }
    if (variant === 'pile') {
      const bounce = [[150, 160], [300, 118], [250, 262], [420, 318], [392, 180], [548, 246], [598, 132]];
      let cr = bounce.map(([x, y], i) => tiny(x, y, 30, i * 17, i % 2 === 0)).join('');
      for (let gx = 0; gx < 9; gx++) for (let gy = 0; gy < 4; gy++) {
        const x = 70 + gx * 78 + (rnd() - 0.5) * 40, y = 110 + gy * 86 + (rnd() - 0.5) * 34;
        if (bounce.some(([bx, by]) => Math.hypot(bx - x, by - y) < 62)) continue;
        cr += tiny(x, y, 16 + rnd() * 14, rnd() * 60, rnd() < 0.5);
      }
      const path = `M60 -70 L ${bounce.map(([x, y]) => `${x} ${y}`).join(' L ')} L 640 60 L 700 -40`;
      return {
        w: 760, h: 440, anchor: 'bottom', pivots: {},
        bristle: [{ part: 'haze', op: [0, 0.68] }, { part: 'spectrum', op: [0, 1] }],
        svg: `<svg viewBox="0 0 760 440" width="760" height="440" overflow="visible">
          <defs><clipPath id="${id}b"><rect x="10" y="60" width="740" height="372" rx="30"/></clipPath>
            <radialGradient id="${id}w"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".8"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
          <rect x="10" y="60" width="740" height="372" rx="30" fill="#14295a" stroke="${O}" stroke-width="6"/>
          <g clip-path="url(#${id}b)">${cr}<rect data-part="haze" x="10" y="60" width="740" height="372" fill="#ffffff" opacity="0"/></g>
          <rect x="10" y="60" width="740" height="372" rx="30" fill="none" stroke="#e8f7ff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".7"/>
          <g data-part="trail" stroke-dashoffset="1" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path pathLength="1" stroke-dasharray="1 1" d="${path}" stroke="#ffd257" stroke-width="16" opacity=".3"/>
            <path pathLength="1" stroke-dasharray="1 1" d="${path}" stroke="#ffe9a0" stroke-width="6"/>
          </g>
          <g data-part="spectrum" opacity="0" stroke-width="9" stroke-linecap="round" fill="none">
            <path d="M200 58 L 380 -96" stroke="#ff6b6b"/><path d="M380 58 L 380 -96" stroke="#46d483"/><path d="M560 58 L 380 -96" stroke="#4aa3ff"/>
            <circle cx="380" cy="-110" r="62" fill="url(#${id}w)" stroke="none"/>
          </g>
        </svg>`,
      };
    }
    if (variant === 'hole') {
      const hole = 'M226 120 C 236 220, 262 330, 268 470 C 270 506, 330 506, 332 470 C 338 330, 364 220, 374 120 Z';
      let layers = ''; for (let y = 170; y < 540; y += 46) layers += `<path d="M20 ${y} C 160 ${y - 8}, 440 ${y + 8}, 580 ${y - 2}" stroke="#b9d2ea" stroke-width="3" fill="none" opacity=".7"/>`;
      return {
        w: 600, h: 560, anchor: 'bottom', pivots: {},
        bristle: [{ part: 'glow', op: [0, 1] }],
        svg: `<svg viewBox="0 0 600 560" width="600" height="560" overflow="visible">
          <defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fbff"/><stop offset="1" stop-color="#c9ddf0"/></linearGradient>
            <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bdd2"/><stop offset="1" stop-color="#5d7593"/></linearGradient>
            <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eefaff"/><stop offset=".3" stop-color="#9fe4ff"/><stop offset=".62" stop-color="#3aa0f0"/><stop offset="1" stop-color="#0a4fc4"/></linearGradient>
            <linearGradient id="${id}l" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="470"><stop offset="0" stop-color="#fff3c2"/><stop offset=".35" stop-color="#e9fbff"/><stop offset=".7" stop-color="#5cc2ff"/><stop offset="1" stop-color="#1f6fff"/></linearGradient></defs>
          <path d="M10 126 C 90 104, 170 112, 226 120 L 374 120 C 440 110, 520 100, 590 124 L 590 534 Q 590 550 574 550 L 26 550 Q 10 550 10 534 Z" fill="url(#${id}s)" stroke="${O}" stroke-width="6"/>
          ${layers}
          <path d="${hole}" fill="url(#${id}d)" stroke="${O}" stroke-width="5"/>
          <path data-part="glow" opacity="0" d="${hole}" fill="url(#${id}g)" stroke="${O}" stroke-width="5"/>
          <g data-part="trail" stroke-dashoffset="1" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path pathLength="1" stroke-dasharray="1 1" d="M300 -60 L 246 170 L 350 250 L 268 350 L 322 440" stroke="url(#${id}l)" stroke-width="9"/>
          </g>
        </svg>`,
      };
    }
    if (variant === 'berg') {
      return {
        w: 560, h: 520, anchor: 'bottom', pivots: {},
        bristle: [{ part: 'glow', op: [0, 1] }],
        svg: `<svg viewBox="0 0 560 520" width="560" height="520" overflow="visible">
          <defs><radialGradient id="${id}r" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#2fa8ff"/><stop offset=".7" stop-color="#1a6fe0" stop-opacity=".75"/><stop offset="1" stop-color="#1a6fe0" stop-opacity="0"/></radialGradient></defs>
          <path d="M92 200 L 150 420 L 300 506 L 466 414 L 506 200 Z" fill="#3a7fd0" stroke="${O}" stroke-width="5" opacity=".85"/>
          <path d="M116 200 L 196 92 L 258 36 L 322 108 L 404 66 L 470 200 Z" fill="#cfeeff" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M258 36 L 286 200 L 196 92 Z M404 66 L 380 200 L 322 108 Z" fill="#8fd0f5"/>
          <path d="M196 92 L 230 70 L 258 36 L 280 78 L 322 108 L 360 82 L 404 66 L 430 118" stroke="#ffffff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
          <g data-part="glow" opacity="0">
            <path d="M120 200 L 196 92 L 258 36 L 322 108 L 404 66 L 470 200 Z" fill="url(#${id}r)"/>
            <path d="M232 112 L 246 150 L 238 190 M350 120 L 340 160 L 352 196" stroke="#0b4fc4" stroke-width="6" fill="none" stroke-linecap="round"/>
            <path d="M104 210 L 150 400 L 300 486 L 450 400 L 492 210 Z" fill="#0b4fc4" opacity=".55"/>
          </g>
          <path d="M116 200 L 196 92 L 258 36 L 322 108 L 404 66 L 470 200" fill="none" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M92 200 L 150 420 L 300 506 L 466 414 L 506 200 Z" fill="#1d4f9a" opacity=".4"/>
          <path d="M84 200 C 120 192, 150 208, 190 200 S 260 192, 300 200 S 370 208, 410 200 S 480 192, 514 200" stroke="#8fd0ff" stroke-width="6" fill="none" stroke-linecap="round"/>
        </svg>`,
      };
    }
    // flake: big glassy ice crystal
    let arms = '';
    for (let k = 0; k < 6; k++) {
      const a = k * 60;
      arms += `<g transform="rotate(${a} 200 200)"><path d="M200 200 L 200 38 M200 150 L 170 120 M200 150 L 230 120 M200 98 L 176 74 M200 98 L 224 74" /></g>`;
    }
    const hex = (r) => { let p = ''; for (let k = 0; k < 6; k++) { const a = (k * 60 + 30) * Math.PI / 180; p += `${k ? 'L' : 'M'}${(200 + r * Math.cos(a)).toFixed(1)} ${(200 + r * Math.sin(a)).toFixed(1)} `; } return p + 'Z'; };
    return {
      w: 400, h: 400, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 400 400" width="400" height="400" overflow="visible">
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <g stroke="${O}" stroke-width="22">${arms}</g>
          <g stroke="#bfe6ff" stroke-width="13">${arms}</g>
          <g stroke="#ffffff" stroke-width="4" opacity=".85">${arms}</g>
        </g>
        <path d="${hex(52)}" fill="#bfe6ff" fill-opacity=".35" stroke="${O}" stroke-width="6"/>
        <path d="${hex(36)}" fill="none" stroke="#ffffff" stroke-width="4" opacity=".8"/>
        <path d="M176 182 L 196 170" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
      </svg>`,
    };
  }

  /* ---------- otter: sea otter floating on its back, seen from above (head up), sleeping (eyes shut). Variants:
     `solo` (default, centre anchor, 240 × 440), `pair` (two otters side by side, centre anchor, 560 × 460 – `bristle` = their inner
     paws reach out and hold, a heart appears), `kelp` (solo otter, 360 × 460 – `trail` = a kelp strand wraps across its belly like a
     seatbelt) and `sea` (water seen from above, centre anchor, 1000 × 760 – put it behind with `enter: -1`; `flow` = current lines). ---------- */
  function otter(variant) {
    const C = { fur: '#7a4e33', dark: '#5b3823', belly: '#9c6b48', head: '#dcc6a4', face: '#f0e2c6', paw: '#3f2716', nose: '#2a1a12' };
    const stroke = (d, w, col) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // one otter in local coordinates 240 × 440 (centre x 120); `armPart` = name for its right arm (reaches to the right when extended)
    const one = (o = {}) => {
      const head = o.head || C.head, ripple = o.ripple !== false;
      const restArm = (sx, px) => `${stroke(`M${sx} 168 Q ${(sx + px) / 2} 206 ${px} 204`, 22, C.fur)}<ellipse cx="${px}" cy="204" rx="17" ry="14" fill="${C.paw}" stroke="${O}" stroke-width="4"/>`;
      const reachArm = `${stroke('M165 166 Q 200 186 230 190', 22, C.fur)}<ellipse cx="234" cy="190" rx="17" ry="14" fill="${C.paw}" stroke="${O}" stroke-width="4"/>`;
      return `${ripple ? `<ellipse cx="120" cy="236" rx="104" ry="178" fill="none" stroke="#8fd0ff" stroke-width="4" stroke-dasharray="26 18" opacity=".32"/>` : ''}
        <g data-part="${o.tailPart || 'x-tail'}"><path d="M120 340 C 96 360, 98 420, 120 432 C 142 420, 144 360, 120 340 Z" fill="${C.dark}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <path d="M84 330 C 50 338, 34 376, 46 396 C 64 404, 88 380, 98 352 Z" fill="${C.paw}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M156 330 C 190 338, 206 376, 194 396 C 176 404, 152 380, 142 352 Z" fill="${C.paw}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M52 384 l 10 -8 M62 394 l 8 -10 M188 384 l -10 -8 M178 394 l -8 -10" stroke="#6a4630" stroke-width="3" stroke-linecap="round"/>
        <g data-part="${o.bodyPart || 'x-body'}">
          <ellipse cx="120" cy="236" rx="74" ry="126" fill="${C.fur}" stroke="${O}" stroke-width="5"/>
          <ellipse cx="120" cy="246" rx="48" ry="96" fill="${C.belly}" opacity=".9"/>
          <path d="M92 210 q 10 12 4 26 M146 230 q -8 12 -2 26 M104 290 q 8 10 2 22 M138 300 q -8 10 -2 22" fill="none" stroke="${C.dark}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
        </g>
        ${o.between || ''}
        ${restArm(76, 108)}
        ${o.reach ? `<g data-part="${o.reach}">${reachArm}</g>` : restArm(164, 134)}
        <g data-part="${o.headPart || 'x-head'}">
          <circle cx="78" cy="58" r="14" fill="${head}" stroke="${O}" stroke-width="4"/><circle cx="162" cy="58" r="14" fill="${head}" stroke="${O}" stroke-width="4"/>
          <circle cx="120" cy="96" r="58" fill="${head}" stroke="${O}" stroke-width="5"/>
          <ellipse cx="120" cy="112" rx="40" ry="30" fill="${C.face}"/>
          <path d="M88 86 q 12 10 24 0 M128 86 q 12 10 24 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
          <path d="M108 104 q 12 -6 24 0 q -2 12 -12 14 q -10 -2 -12 -14 Z" fill="${C.nose}"/>
          <path d="M120 118 v 8 M120 126 q -9 8 -16 2 M120 126 q 9 8 16 2" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M98 116 l -34 -6 M98 122 l -32 4 M142 116 l 34 -6 M142 122 l 32 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>
          <circle cx="86" cy="110" r="8" fill="#ff8fab" opacity=".35"/><circle cx="154" cy="110" r="8" fill="#ff8fab" opacity=".35"/>
        </g>`;
    };
    if (variant === 'sea') {
      const id = 'sea' + (++n);
      const waves = [110, 250, 400, 540, 670].map((y, i) => `<path d="M${40 + (i % 2) * 60} ${y} q 40 -18 80 0 t 80 0 M${560 + (i % 2) * 70} ${y + 30} q 40 -18 80 0 t 80 0" fill="none" stroke="#9fd6ff" stroke-width="5" stroke-linecap="round" opacity=".22"/>`).join('');
      const cur = [150, 330, 520, 640].map((y, i) => `<path d="M-20 ${y} C 200 ${y - 40}, 420 ${y + 40}, 640 ${y} S 900 ${y - 30}, 1020 ${y}" fill="none" stroke="#c8ecff" stroke-width="6" stroke-linecap="round" stroke-dasharray="40 46" opacity="${i % 2 ? 0.5 : 0.7}"/>`).join('');
      return {
        w: 1000, h: 760, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 1000 760" width="1000" height="760" overflow="visible">
          <defs><radialGradient id="${id}" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#2369b8"/><stop offset=".7" stop-color="#174d92"/><stop offset="1" stop-color="#0f2f63" stop-opacity="0"/></radialGradient></defs>
          <rect x="0" y="0" width="1000" height="760" rx="60" fill="url(#${id})"/>
          ${waves}
          <g data-part="flow" style="opacity:0">${cur}</g>
        </svg>`,
      };
    }
    if (variant === 'pair') {
      return {
        w: 560, h: 460, anchor: 'center',
        pivots: {},
        bristle: [
          { part: 'pawA', pivot: [165, 166], rot: [112, 0] },
          { part: 'pawB', pivot: [165, 166], rot: [112, 0] },
          { part: 'love', pivot: [280, 120], scale: [[0.3, 0.3], [1, 1]], op: [0, 1] },
        ],
        svg: `<svg viewBox="0 0 560 460" width="560" height="460" overflow="visible">
          <g transform="translate(50 14)">${one({ reach: 'pawA' })}</g>
          <g transform="translate(510 14) scale(-1 1)">${one({ reach: 'pawB', head: '#e6d3b4' })}</g>
          <g data-part="love" style="opacity:0"><path d="M280 140 C 250 116, 252 86, 272 86 C 280 86, 280 94, 280 98 C 280 94, 280 86, 288 86 C 308 86, 310 116, 280 140 Z" fill="#ff7aa2" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        </svg>`,
      };
    }
    if (variant === 'kelp') {
      const kelpBand = 'M-10 262 C 60 214, 120 292, 180 250 C 230 214, 270 262, 300 296 C 330 330, 350 384, 372 446';
      const blade = (x, y, r) => `<path d="M${x} ${y} c 18 -30 52 -36 70 -24 c -14 26 -44 36 -70 24 Z" fill="#3fae6a" stroke="${O}" stroke-width="4" stroke-linejoin="round" transform="rotate(${r} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="9" fill="#c9a43a" stroke="${O}" stroke-width="3.5"/>`;
      return {
        w: 360, h: 460, anchor: 'center',
        pivots: { body: [180, 250], head: [180, 150], tail: [180, 360] },
        svg: `<svg viewBox="0 0 360 460" width="360" height="460" overflow="visible">
          ${blade(22, 120, -20)}${blade(320, 90, 160)}${blade(330, 200, 200)}${blade(18, 400, 30)}
          <g transform="translate(60 10)">${one({
            bodyPart: 'body', headPart: 'head', tailPart: 'tail',
            between: `<g transform="translate(-60 -10)"><g data-part="trail">
              <path d="${kelpBand}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="${O}" stroke-width="34" stroke-linecap="round"/>
              <path d="${kelpBand}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#3fae6a" stroke-width="24" stroke-linecap="round"/>
              <path d="${kelpBand}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#7fdc9a" stroke-width="5" stroke-linecap="round"/>
            </g></g>`,
          })}</g>
        </svg>`,
      };
    }
    return {
      w: 240, h: 440, anchor: 'center',
      pivots: { body: [120, 236], head: [120, 140], tail: [120, 340] },
      svg: `<svg viewBox="0 0 240 440" width="240" height="440" overflow="visible">${one({ bodyPart: 'body', headPart: 'head', tailPart: 'tail' })}</svg>`,
    };
  }

  /* ---------- reflector: Apollo laser retroreflector (a panel of glass corner-cubes on a little stand, tilted up towards Earth),
     300 × 190, bottom anchor. Goes on the Moon (`land: true`) next to the `lander`; a laser = `fx beam` down to the panel
     and back up. ---------- */
  function reflector() {
    const cubes = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
      const x = 52 + c * 22 + 11, y = 72 + r * 20 + 10;
      cubes.push(`<circle cx="${x}" cy="${y}" r="8.5" fill="#4fb3ff" stroke="${O}" stroke-width="2.5"/><path d="M${x - 4} ${y - 2} l 4 -4" stroke="#d9f1ff" stroke-width="2.5" stroke-linecap="round"/>`);
    }
    return {
      w: 300, h: 190, pivots: {},
      svg: `<svg viewBox="0 0 300 190" width="300" height="190" overflow="visible">
        <ellipse cx="150" cy="182" rx="118" ry="9" fill="#0a1838" opacity=".28"/>
        <path d="M108 180 L 128 132 M 192 180 L 172 132" stroke="${O}" stroke-width="11" stroke-linecap="round"/>
        <path d="M108 180 L 128 132 M 192 180 L 172 132" stroke="#cbd8ee" stroke-width="5" stroke-linecap="round"/>
        <rect x="78" y="172" width="144" height="12" rx="4" fill="#94a3b8" stroke="${O}" stroke-width="4"/>
        <g transform="rotate(-12 150 112)">
          <rect x="40" y="60" width="220" height="104" rx="8" fill="#dfe7f3" stroke="${O}" stroke-width="5"/>
          <rect x="50" y="70" width="200" height="84" rx="4" fill="#1d3a6e"/>
          ${cubes.join('')}
        </g>
      </svg>`,
    };
  }

  /* ---------- tides: Earth seen from ABOVE the North Pole (spins anticlockwise) – variant `earth` (Mitte-Anker, 340 × 340;
     turn it with `spin: -20`) and variant `bulge` (the ocean tide bulge, a see-through blue ellipse, Mitte-Anker, 600 × 420 –
     put it on the same x/y BEHIND the Earth with a lower `z`). `bristle` on the bulge = Earth's spin drags it ahead
     (turns ≈ 28° anticlockwise, so its tip runs in front of a Moon placed to the right). ---------- */
  function tides(variant) {
    if (variant === 'bulge') return {
      w: 600, h: 420, anchor: 'center', pivots: {},
      bristle: [{ part: 'bulge', pivot: [300, 210], rot: [0, -28] }],
      svg: `<svg viewBox="0 0 600 420" width="600" height="420" overflow="visible">
        <g data-part="bulge">
          <ellipse cx="300" cy="210" rx="290" ry="196" fill="#4fb3ff" opacity=".22"/>
          <ellipse cx="300" cy="210" rx="290" ry="196" fill="none" stroke="#8fd0ff" stroke-width="5" stroke-dasharray="22 14" opacity=".8"/>
          <path d="M556 170 q 22 40 0 80 M 44 170 q -22 40 0 80" fill="none" stroke="#8fd0ff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
        </g>
      </svg>`,
    };
    const id = 'td' + (++n);
    return {
      w: 340, h: 340, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 340 340" width="340" height="340" overflow="visible">
        <defs><clipPath id="${id}c"><circle cx="170" cy="170" r="150"/></clipPath>
          <radialGradient id="${id}g" cx="50%" cy="50%" r="55%"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
        <circle cx="170" cy="170" r="150" fill="#2f7fe0"/>
        <g clip-path="url(#${id}c)">
          <path d="M150 40 c 40 -14 90 4 104 36 c 10 24 -14 34 -34 30 c -30 -6 -40 14 -70 8 c -26 -6 -34 -30 -20 -50 c 4 -8 10 -18 20 -24z" fill="#3fbf86"/>
          <path d="M262 150 c 26 4 44 34 34 66 c -8 26 -34 40 -52 30 c -18 -10 -6 -34 -16 -54 c -8 -18 6 -46 34 -42z" fill="#3fbf86"/>
          <path d="M60 120 c 24 -12 50 4 52 26 c 2 20 -22 26 -26 46 c -4 22 -30 34 -46 18 c -16 -16 -10 -40 -6 -58 c 3 -14 12 -26 26 -32z" fill="#3fbf86"/>
          <path d="M140 250 c 24 -8 50 6 54 26 c 4 20 -20 36 -46 34 c -24 -2 -36 -20 -30 -38 c 3 -10 10 -18 22 -22z" fill="#3fbf86"/>
          <path d="M100 60 q 40 -10 70 0 M 220 230 q 30 -10 50 6" stroke="#e9f4ff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".55"/>
        </g>
        <path d="M170 136 c 16 -2 30 10 36 22 c 8 16 -2 30 -14 40 c -12 10 -30 12 -44 4 c -14 -8 -22 -24 -16 -40 c 6 -14 22 -24 38 -26z" fill="#f2f7ff" opacity=".92"/>
        <circle cx="170" cy="170" r="150" fill="url(#${id}g)"/>
        <circle cx="170" cy="170" r="150" fill="none" stroke="${O}" stroke-width="6"/>
      </svg>`,
    };
  }

  /* ---------- shell: fossil rudist clam (Cretaceous, ≈ 70 million years old) cut open – a tall cone with daily growth
     layers and a lid, 300 × 440, bottom anchor. `build: {at, dur}` = the layers b0 … b10 grow one after another from the tip
     up (b10 = the lid); `build.upto` = stop early. ---------- */
  function shell() {
    const top = 104, tip = 428, N = 10, wAt = y => 34 + (tip - y) / (tip - top) * 214;
    const bands = [];
    for (let i = 0; i < N; i++) {
      const y0 = tip - i * (tip - top) / N, y1 = tip - (i + 1) * (tip - top) / N;
      const w0 = i === 0 ? 0 : wAt(y0), w1 = wAt(y1), sag = 7 + i * 0.6;
      const fill = i % 2 ? '#c9a873' : '#e3cc9c';
      const d = i === 0
        ? `M150 ${tip + 6} L ${150 - w1 / 2} ${y1} Q 150 ${y1 + sag} ${150 + w1 / 2} ${y1} Z`
        : `M${150 - w0 / 2} ${y0} Q 150 ${y0 + sag - 0.6} ${150 + w0 / 2} ${y0} L ${150 + w1 / 2} ${y1} Q 150 ${y1 + sag} ${150 - w1 / 2} ${y1} Z`;
      const lines = [0.3, 0.55, 0.8].map(f => { const yy = y0 + (y1 - y0) * f, ww = (i === 0 ? wAt(yy) * 0.8 : wAt(yy)) - 14; return `<path d="M${150 - ww / 2} ${yy.toFixed(1)} Q 150 ${(yy + sag).toFixed(1)} ${150 + ww / 2} ${yy.toFixed(1)}" fill="none" stroke="#9a7a4c" stroke-width="1.6" opacity=".7"/>`; }).join('');
      bands.push(`<g data-part="b${i}"><path d="${d}" fill="${fill}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>${lines}</g>`);
    }
    const wt = wAt(top);
    bands.push(`<g data-part="b${N}"><path d="M${150 - wt / 2 - 6} ${top} C ${150 - wt / 2 + 10} ${top - 62}, ${150 + wt / 2 - 10} ${top - 62}, ${150 + wt / 2 + 6} ${top} Q 150 ${top + 10} ${150 - wt / 2 - 6} ${top} Z" fill="#b8925e" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${150 - wt / 2 + 26} ${top - 20} q ${wt / 2 - 26} -26 ${wt - 52} 0" fill="none" stroke="#e3cc9c" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`);
    return { w: 300, h: 440, pivots: {}, svg: `<svg viewBox="0 0 300 440" width="300" height="440" overflow="visible">${bands.join('')}</svg>` };
  }

  /* ---------- xmastree: Christmas tree (fir) on a little stand, 360 × 520, stands on its base. Variant `candles` (default) =
     real candles with flickering flames (every element with `data-flick="x y"` flickers around that point), `bristle` = a branch
     catches fire (flames grow on the middle tier); variant `lights` = electric bulbs red/white/blue on a wire – `trail: {at, dur}`
     draws the wire, **`glow: {at, dur}`** = bulbs switch on one after another (already lit: `{at: -3, dur: 0.1}`). ---------- */
  function xmastree(variant) {
    const lights = variant === 'lights';
    const tier = (y0, y1, hw) => {
      const n = 5, pts = [];
      for (let i = 0; i <= n; i++) { const x = 180 - hw + (2 * hw) * i / n; pts.push(`${i ? 'Q' : 'L'} ${i ? (x - hw / n).toFixed(1) + ' ' + (y1 + 14) + ' ' : ''}${x.toFixed(1)} ${y1}`); }
      return `<path d="M180 ${y0} ${pts.join(' ').replace(/^L/, 'L')} Z" fill="#1f8f6c" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M180 ${y0 + 16} L ${180 - hw * 0.55} ${y1 - 8}" stroke="#36b88e" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
    };
    const tree = tier(214, 428, 150) + tier(130, 318, 118) + tier(48, 208, 84);
    const star = (() => { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5; d += `${i ? 'L' : 'M'}${(180 + r * Math.cos(a)).toFixed(1)} ${(42 + r * Math.sin(a)).toFixed(1)} `; } return `<path d="${d}Z" fill="#ffc94a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`; })();
    const base = `<ellipse cx="180" cy="514" rx="120" ry="8" fill="#0a1838" opacity=".28"/>
      <rect x="164" y="420" width="32" height="56" fill="#6f5a48" stroke="${O}" stroke-width="5"/>
      <rect x="118" y="470" width="124" height="44" rx="6" fill="#2c5aa0" stroke="${O}" stroke-width="5"/>
      <path d="M130 484 H 230" stroke="#4fb3ff" stroke-width="4" opacity=".6"/>`;
    if (variant === 'field' || variant === 'wild') {
      // farm tree: no stand/decor; 'wild' = unsheared (branches stick out, long leader) – bristle = sheared into a dense cone
      const farm = `<ellipse cx="180" cy="516" rx="112" ry="8" fill="#0a1838" opacity=".28"/>
        <rect x="164" y="420" width="32" height="96" fill="#6f5a48" stroke="${O}" stroke-width="5"/>`;
      const tufts = [[180, 120, 64], [140, 182, 28], [222, 178, 30], [180, 250, 70], [118, 280, 36], [244, 276, 38], [150, 350, 52], [212, 352, 50], [96, 392, 30], [266, 390, 32], [180, 396, 46]]
        .map(([x, y, w]) => `<path d="M${x - w / 2} ${y + 10} Q ${x} ${y - 14} ${x + w / 2} ${y + 10}" fill="none" stroke="#5fd3a6" stroke-width="6" stroke-linecap="round" opacity=".75"/>`).join('');
      if (variant === 'field') return { w: 360, h: 520, pivots: {}, svg: `<svg viewBox="0 0 360 520" width="360" height="520" overflow="visible">${farm}${tree}${tufts}</svg>` };
      const lens = [46, 30, 62, 38, 54, 26, 70, 44, 34, 58, 40, 66];
      let tips = '', n = 0;
      for (const [y0, y1, hw] of [[214, 428, 150], [130, 318, 118], [48, 208, 84]]) {
        const H = y1 - y0, L = Math.hypot(H, hw);
        for (const side of [-1, 1]) {
          const dx = side * hw / L, dy = H / L, nx = side * H / L, ny = -hw / L;
          for (const t of [0.36, 0.56, 0.76, 0.96]) {
            const len = lens[n++ % lens.length] * (side > 0 ? 1.9 : 1.45), w = 16;
            const px = 180 + side * hw * t, py = y0 + H * t, tx = px + nx * len + dx * len * 0.5, ty = py + ny * len + dy * len * 0.5;
            tips += `<path d="M${(px - dx * w).toFixed(1)} ${(py - dy * w).toFixed(1)} L ${tx.toFixed(1)} ${ty.toFixed(1)} L ${(px + dx * w).toFixed(1)} ${(py + dy * w).toFixed(1)} Z" fill="#1f8f6c" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
              <path d="M${px.toFixed(1)} ${py.toFixed(1)} L ${((px + tx) / 2 + dx * 6).toFixed(1)} ${((py + ty) / 2 + dy * 6).toFixed(1)}" stroke="#36b88e" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
          }
        }
        for (const [bx, len] of [[180 - hw * 0.6, 26], [180 + hw * 0.25, 34]]) tips += `<path d="M${bx - 16} ${y1 + 4} L ${bx + 4} ${y1 + len} L ${bx + 18} ${y1 + 4} Z" fill="#1f8f6c" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
      }
      tips += `<path d="M180 60 C 178 20, 186 -10, 190 -46" stroke="${O}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M180 60 C 178 20, 186 -10, 190 -46" stroke="#1f8f6c" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M184 10 L 166 -4 M186 -14 L 204 -26 M183 22 L 200 12" stroke="#1f8f6c" stroke-width="5" stroke-linecap="round"/>`;
      const gaps = [[150, 170, 16, 12], [214, 266, 22, 14], [128, 300, 18, 12], [238, 372, 24, 15], [130, 396, 20, 12], [190, 330, 14, 10]]
        .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0c3f3a" stroke="${O}" stroke-width="3"/>`).join('');
      return {
        w: 360, h: 520, pivots: {},
        bristle: [{ part: 'tips', pivot: [180, 300], scale: [[1, 1], [0.86, 0.86]], op: [1, 0] }, { part: 'gaps', pivot: [180, 300], op: [1, 0] },
          { part: 'dense', pivot: [180, 300], scale: [[0.9, 0.9], [1, 1]], op: [0, 1] }],
        svg: `<svg viewBox="0 0 360 520" width="360" height="520" overflow="visible">${farm}<g data-part="tips">${tips}</g>${tree}<g data-part="gaps">${gaps}</g><g data-part="dense" style="opacity:0">${tufts}</g></svg>`,
      };
    }
    if (!lights) {
      const spots = [[128, 202], [232, 202], [180, 196], [96, 312], [152, 306], [210, 306], [266, 312], [62, 422], [122, 416], [180, 414], [240, 416], [300, 422]];
      const flame = (x, y, s = 1) => `<g data-flick="${x} ${y}"><circle cx="${x}" cy="${y - 10 * s}" r="${16 * s}" fill="#ffc94a" opacity=".28"/>
        <path d="M${x} ${y - 24 * s} C ${x + 8 * s} ${y - 12 * s}, ${x + 7 * s} ${y - 2 * s}, ${x} ${y} C ${x - 7 * s} ${y - 2 * s}, ${x - 8 * s} ${y - 12 * s}, ${x} ${y - 24 * s} Z" fill="#ffb02e" stroke="${O}" stroke-width="2.5"/>
        <path d="M${x} ${y - 13 * s} C ${x + 3 * s} ${y - 7 * s}, ${x + 3 * s} ${y - 3 * s}, ${x} ${y - 1 * s} C ${x - 3 * s} ${y - 3 * s}, ${x - 3 * s} ${y - 7 * s}, ${x} ${y - 13 * s} Z" fill="#fff3c4"/></g>`;
      const candles = spots.map(([x, y]) => `<rect x="${x - 5}" y="${y - 22}" width="10" height="24" rx="2" fill="#f4f8ff" stroke="${O}" stroke-width="3"/>${flame(x, y - 24)}`).join('');
      const burn = [[148, 302, 2.2], [178, 294, 3.0], [208, 302, 2.3], [124, 308, 1.5], [232, 308, 1.6]].map(([x, y, s]) => flame(x, y, s)).join('');
      return {
        w: 360, h: 520, pivots: {},
        bristle: [{ part: 'burn', pivot: [178, 304], scale: [[0.15, 0.15], [1, 1]], op: [0, 1] }],
        svg: `<svg viewBox="0 0 360 520" width="360" height="520" overflow="visible">${base}${tree}${candles}<g data-part="burn" style="opacity:0">${burn}</g>${star}</svg>`,
      };
    }
    const sags = [[[112, 186], [180, 226], [248, 186]], [[272, 296], [180, 340], [88, 296]], [[56, 404], [180, 452], [304, 404]]];
    const wire = `M112 186 Q 180 226 248 186 L 272 296 Q 180 340 88 296 L 56 404 Q 180 452 304 404`;
    const cols = ['#ff5a5a', '#f4f8ff', '#4fb3ff'];
    const bulbs = [], glows = [];
    let n = 0;
    for (const [[ax, ay], [cx, cy], [bx, by]] of sags) {
      const m = ax < 100 || bx < 100 ? 9 : 7;
      for (let i = 0; i < m; i++) {
        const k = (i + 0.5) / m, x = (1 - k) ** 2 * ax + 2 * (1 - k) * k * cx + k * k * bx, y = (1 - k) ** 2 * ay + 2 * (1 - k) * k * cy + k * k * by;
        const c = cols[n % 3], X = x.toFixed(1), Y = (y + 9).toFixed(1);
        bulbs.push(`<rect x="${(x - 4).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="8" height="6" fill="#55657f" stroke="${O}" stroke-width="2"/><ellipse cx="${X}" cy="${Y}" rx="7" ry="9" fill="#3a4a6a" stroke="${O}" stroke-width="2.5"/>`);
        glows.push(`<g><circle cx="${X}" cy="${Y}" r="20" fill="${c}" opacity=".32"/><ellipse cx="${X}" cy="${Y}" rx="7" ry="9" fill="${c}" stroke="${O}" stroke-width="2.5"/><circle cx="${(x - 2).toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="2.2" fill="#fff" opacity=".85"/></g>`);
        n++;
      }
    }
    return {
      w: 360, h: 520, pivots: {},
      svg: `<svg viewBox="0 0 360 520" width="360" height="520" overflow="visible">${base}${tree}
        <path data-part="trail" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="${wire}" fill="none" stroke="#0a1838" stroke-width="4" stroke-linecap="round"/>
        <g data-part="bulbs">${bulbs.join('')}</g><g data-part="glow">${glows.join('')}</g>${star}</svg>`,
    };
  }

  /* ---------- ant: worker ant from the side, rust-red. Variant `worker` (default, 240 × 130) = one big ant facing right, six legs
     walking in the real alternating tripod gait (walks with `from`/`moves` like the cow), elbowed antennae (part `ear`).
     `column` (1100 × 40) = a long line of small ants marching to the right (part `march`; `march: {at, until?, speed?}` or
     `false`; runs from the start by default, ants fade in/out at the ends – wide like the stage, use a few rows at different `y`/`scale`
     for a busy ground). `heap` (260 × 120) = a mound made of ants (for the `balance`), `nest` (800 × 560) = ant nest in a soil
     cross-section: mound + entrance at the top (surface at 110), tunnels and chambers; ants in the upper chambers;
     **`bristle: {at, dur}`** = the deep chambers fill with ants (they were hardly counted). ---------- */
  function ant(variant) {
    const R = '#d8653a', RD = '#9c3f22', RL = '#f59a6a';
    const mini = (x, y, k = 1, i = 0, leg = false) => {
      const lg = (d, s) => leg ? `<g data-leg="${s}" data-hip="${d[0]} ${d[1]}"><path d="M${d[0]} ${d[1]} L ${d[2]} ${d[3]} L ${d[4]} 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`
        : `<path d="M${d[0]} ${d[1]} L ${d[2]} ${d[3]} L ${d[4]} 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `<g transform="translate(${x} ${y}) scale(${k})">
        ${lg([0, -8, -6, -5, -10], 1)}${lg([2, -8, 3, -4, 1], -1)}${lg([4, -8, 10, -5, 13], 1)}
        <path d="M13 -14 L 17 -21 L 23 -19" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="-12" cy="-10" rx="9" ry="6.5" fill="${R}" stroke="${O}" stroke-width="2.2"/>
        <circle cx="-4.5" cy="-9.5" r="2.4" fill="${RD}" stroke="${O}" stroke-width="1.6"/>
        <ellipse cx="2.5" cy="-10" rx="5.5" ry="3.8" fill="${R}" stroke="${O}" stroke-width="2.2"/>
        <circle cx="12" cy="-11.5" r="5" fill="${R}" stroke="${O}" stroke-width="2.2"/>
        <circle cx="13.6" cy="-12.6" r="1.4" fill="${O}"/></g>`;
    };
    let seed = 7 + (++n % 97) * 131; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    if (variant === 'column') {
      let ants = '';
      for (let i = 0; i < 12; i++) ants += `<g data-x="${(i * 94 + rnd() * 30).toFixed(0)}">${mini(0, 0, 2.2 + rnd() * 0.2, i, true)}</g>`;
      return { w: 1100, h: 60, pivots: {}, svg: `<svg viewBox="0 0 1100 60" width="1100" height="60" overflow="visible"><g transform="translate(0 60)"><g data-part="march">${ants}</g></g></svg>` };
    }
    if (variant === 'heap') {
      let ants = '';
      const rows = [[30, 230, 104, 9], [52, 208, 84, 8], [74, 186, 64, 6], [98, 162, 44, 4], [118, 142, 26, 2]];
      for (const [x0, x1, y, m] of rows) for (let j = 0; j < m; j++) ants += mini(x0 + (x1 - x0) * (j + 0.5) / m + (rnd() - 0.5) * 8, y + (rnd() - 0.5) * 6, 1.15, 0);
      return { w: 260, h: 120, pivots: {},
        svg: `<svg viewBox="0 0 260 120" width="260" height="120" overflow="visible">
          <path d="M14 118 C 40 60, 90 14, 130 12 C 170 14, 220 60, 246 118 Z" fill="${RD}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          ${ants}</svg>` };
    }
    if (variant === 'nest') {
      let specks = '';
      for (let i = 0; i < 60; i++) specks += `<circle cx="${(30 + rnd() * 740).toFixed(0)}" cy="${(130 + rnd() * 410).toFixed(0)}" r="${(2 + rnd() * 3).toFixed(1)}" fill="#8a6644" opacity=".5"/>`;
      const T = '#1d130c';
      const tunnels = 'M400 96 C 398 140, 380 160, 330 190 M400 96 C 404 150, 440 190, 500 230 M330 190 C 290 230, 260 280, 250 330 M500 230 C 540 290, 560 340, 570 390 M250 330 C 240 390, 220 430, 180 470 M570 390 C 560 430, 560 460, 600 490 M330 190 C 360 250, 390 300, 400 360 M400 360 C 400 410, 380 450, 380 480';
      const chambers = [[300, 196, 62, 26], [520, 236, 66, 26], [244, 336, 70, 28], [580, 396, 68, 28], [400, 364, 60, 24], [170, 476, 76, 30], [610, 494, 70, 28], [380, 486, 64, 26]];
      let ch = '', top = '', deep = '';
      chambers.forEach(([x, y, rx, ry], i) => {
        ch += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${T}" stroke="${O}" stroke-width="4"/>`;
        const m = i < 2 ? 3 : 5;
        let a = '';
        for (let j = 0; j < m; j++) a += mini(x - rx * 0.62 + (rx * 1.24) * (j + 0.5) / m, y + ry * 0.55 - (j % 2) * 6, 1.25, 0);
        if (i < 2) top += a; else deep += a;
      });
      return { w: 800, h: 560, pivots: {},
        bristle: [{ part: 'deep', pivot: [400, 420], scale: [[0.92, 0.92], [1, 1]], op: [0, 1] }],
        svg: `<svg viewBox="0 0 800 560" width="800" height="560" overflow="visible">
          <defs><linearGradient id="antsoil${++n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4b2f"/><stop offset="1" stop-color="#3a2618"/></linearGradient></defs>
          <rect x="10" y="110" width="780" height="446" rx="34" fill="url(#antsoil${n})" stroke="${O}" stroke-width="6"/>
          ${specks}
          <path d="M318 112 C 340 60, 370 40, 400 38 C 430 40, 460 60, 482 112 Z" fill="#8a5a36" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M10 112 H 318 M482 112 H 790" stroke="#8fd16b" stroke-width="8" stroke-linecap="round"/>
          <path d="${tunnels}" fill="none" stroke="${O}" stroke-width="26" stroke-linecap="round"/>
          <path d="${tunnels}" fill="none" stroke="${T}" stroke-width="17" stroke-linecap="round"/>
          <ellipse cx="400" cy="70" rx="14" ry="10" fill="${T}" stroke="${O}" stroke-width="4"/>
          <path d="M400 70 L 400 100" stroke="${T}" stroke-width="16"/>
          ${ch}${top}${mini(372, 52, 1.3)}${mini(440, 82, 1.3)}
          <g data-part="deep" style="opacity:0">${deep}</g></svg>` };
    }
    // worker: one big ant, feet on the ground at y 130
    const leg = (part, d, c, w) => `<g data-part="${part}"><path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const far = (part, d) => leg(part, d, RD, 4), near = (part, d) => leg(part, d, R, 5);
    return {
      w: 240, h: 130,
      pivots: { legNF: [150, 78], legNB: [138, 80], legFB: [126, 78], legFF: [158, 76], legL: [146, 78], legR: [134, 76], ear: [200, 36], body: [120, 70] },
      svg: `<svg viewBox="0 0 240 130" width="240" height="130" overflow="visible">
        ${far('legFF', 'M158 76 L 186 92 L 204 128')}${far('legL', 'M146 78 L 156 100 L 150 128')}${far('legR', 'M134 76 L 112 92 L 98 128')}
        <g data-part="ear"><path d="M200 38 L 210 10 L 236 22" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M190 36 L 196 8 L 220 14" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></g>
        <g data-part="body">
          <ellipse cx="66" cy="68" rx="48" ry="33" fill="${R}" stroke="${O}" stroke-width="5"/>
          <path d="M40 50 C 56 42, 78 42, 92 50" fill="none" stroke="${RL}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
          <path d="M60 38 C 64 56, 64 82, 58 100 M84 40 C 88 58, 88 80, 82 98" fill="none" stroke="${RD}" stroke-width="3" opacity=".6"/>
          <ellipse cx="116" cy="72" rx="9" ry="11" fill="${R}" stroke="${O}" stroke-width="4.5"/>
          <ellipse cx="144" cy="68" rx="28" ry="17" transform="rotate(-10 144 68)" fill="${R}" stroke="${O}" stroke-width="5"/>
          <path d="M128 60 C 138 54, 150 54, 158 58" fill="none" stroke="${RL}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
          <ellipse cx="194" cy="54" rx="27" ry="23" fill="${R}" stroke="${O}" stroke-width="5"/>
          <path d="M216 64 C 228 66, 234 72, 230 78 C 224 76, 218 72, 212 72" fill="${RD}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="204" cy="47" r="6.5" fill="${O}"/><circle cx="206" cy="45" r="2.2" fill="#fff"/>
        </g>
        ${near('legNF', 'M150 78 L 178 98 L 192 128')}${near('legNB', 'M138 80 L 140 104 L 128 128')}${near('legFB', 'M126 78 L 100 96 L 84 128')}
      </svg>`,
    };
  }

  /* ---------- bust: a person's head + shoulders from the front (body glow, thermal view, the camera that films it).
     Variants: `dark` (default, 360 × 420) = barely visible in a pitch-black room; part `aura` = soft glow on forehead, cheeks, neck
     (face brightest) + part `sparks` = single specks of light (photons) that twinkle – brightness with `shine` (0–1, number or
     `{at, to, dur, from?}` / list; start `shineFrom`, default 1); `thermal` (360 × 420) = the same person through a thermal camera
     (yellow = warm face, purple = cooler shoulders); `camera` (260 × 300) = super-sensitive camera on a tripod, lens to the right
     (`face: "left"` = to the left); `room` (1000 × 760, centre anchor) = pitch-black room as a backdrop (`enter: -1`, `z: 0`). ---------- */
  function bust(variant) {
    const id = 'bust' + (++n);
    if (variant === 'room') {
      return { w: 1000, h: 760, anchor: 'center', pivots: {}, svg: `<svg viewBox="0 0 1000 760" width="1000" height="760" overflow="visible">
        <defs><radialGradient id="${id}r" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#07112a"/><stop offset="1" stop-color="#02060f"/></radialGradient></defs>
        <rect x="0" y="0" width="1000" height="760" rx="40" fill="url(#${id}r)" stroke="#1d3463" stroke-width="4"/></svg>` };
    }
    if (variant === 'camera') {
      return { w: 260, h: 300, pivots: {}, svg: `<svg viewBox="0 0 260 300" width="260" height="300" overflow="visible">
        <path d="M120 176 L 54 298 M128 176 L 128 298 M136 176 L 206 298" stroke="#7d93bf" stroke-width="8" stroke-linecap="round"/>
        <rect x="104" y="166" width="48" height="18" rx="6" fill="#5b7bb5" stroke="${O}" stroke-width="4"/>
        <g>${[0, 1, 2, 3].map(i => `<rect x="${20 + i * 11}" y="82" width="6" height="76" rx="3" fill="#8fb0e6" stroke="${O}" stroke-width="3"/>`).join('')}</g>
        <rect x="58" y="68" width="136" height="104" rx="18" fill="#4f74b8" stroke="${O}" stroke-width="5"/>
        <rect x="72" y="82" width="62" height="14" rx="7" fill="#8fb0e6" opacity=".7"/>
        <circle cx="168" cy="88" r="6" fill="#ff5d6c" stroke="${O}" stroke-width="3"/>
        <rect x="192" y="92" width="44" height="56" rx="8" fill="#3b5a99" stroke="${O}" stroke-width="5"/>
        <circle cx="236" cy="120" r="26" fill="#1e3a74" stroke="${O}" stroke-width="5"/>
        <circle cx="236" cy="120" r="15" fill="#0b1f4d" stroke="#f5c542" stroke-width="4"/>
        <circle cx="230" cy="114" r="4" fill="#bfe8ff" opacity=".8"/></svg>` };
    }
    const shape = (f, s, sw) => `
      <path d="M14 420 C 14 340, 62 302, 132 294 L 150 290 L 210 290 L 228 294 C 298 302, 346 340, 346 420 Z" fill="${f.body}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M146 220 L 146 298 Q 180 314 214 298 L 214 220 Z" fill="${f.neck}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"/>
      <ellipse cx="102" cy="160" rx="14" ry="24" fill="${f.ear}" stroke="${s}" stroke-width="${sw}"/><ellipse cx="258" cy="160" rx="14" ry="24" fill="${f.ear}" stroke="${s}" stroke-width="${sw}"/>
      <ellipse cx="180" cy="150" rx="80" ry="96" fill="${f.face}" stroke="${s}" stroke-width="${sw}"/>
      <path d="M100 136 C 92 64, 140 40, 180 42 C 222 40, 270 62, 260 136 C 250 104, 232 90, 206 86 C 176 94, 132 92, 112 104 C 106 112, 102 124, 100 136 Z" fill="${f.hair}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    const feat = (c, w, eye) => `
      <path d="M140 158 q 12 ${eye ? -12 : 7} 24 0 M196 158 q 12 ${eye ? -12 : 7} 24 0" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>
      <path d="M180 166 L 172 196 Q 180 202 190 196" fill="none" stroke="${c}" stroke-width="${w * 0.8}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M160 218 q 20 12 40 0" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (variant === 'thermal') {
      return { w: 360, h: 420, pivots: {}, svg: `<svg viewBox="0 0 360 420" width="360" height="420" overflow="visible">
        <defs><radialGradient id="${id}h" cx="50%" cy="58%" r="58%"><stop offset="0" stop-color="#fff3a6"/><stop offset=".38" stop-color="#ffc83d"/><stop offset=".72" stop-color="#ff7a2f"/><stop offset="1" stop-color="#e0384f"/></radialGradient>
          <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0384f"/><stop offset=".45" stop-color="#9d2f86"/><stop offset="1" stop-color="#4b2a8f"/></linearGradient>
          <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a2f"/><stop offset="1" stop-color="#e0384f"/></linearGradient>
          <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>
        <g filter="url(#${id}f)">${shape({ body: `url(#${id}b)`, neck: `url(#${id}n)`, ear: '#e0384f', face: `url(#${id}h)`, hair: '#6a2f9a' }, 'none', 0)}
          <ellipse cx="180" cy="196" rx="12" ry="9" fill="#ff8a3a"/><ellipse cx="152" cy="156" rx="16" ry="8" fill="#fffbe0"/><ellipse cx="208" cy="156" rx="16" ry="8" fill="#fffbe0"/></g>
        ${feat('#7a1f3f', 5, true)}</svg>` };
    }
    // dark: in the dark room – a faint silhouette; the glow sits on top, the face lines stay visible above it
    let seed = 11 + (n % 53) * 97; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const spots = [];
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); spots.push([180 + Math.cos(a) * r * 70, 150 + Math.sin(a) * r * 86, 2.6 + rnd() * 2.2]); }
    for (let i = 0; i < 8; i++) spots.push([152 + rnd() * 56, 232 + rnd() * 64, 2.4 + rnd() * 1.8]);
    for (let i = 0; i < 8; i++) spots.push([50 + rnd() * 260, 330 + rnd() * 80, 2 + rnd() * 1.6]);
    const g = (cx, cy, rx, ry, o) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g)" opacity="${o}"/>`;
    return {
      w: 360, h: 420, pivots: {},
      svg: `<svg viewBox="0 0 360 420" width="360" height="420" overflow="visible">
        <defs><radialGradient id="${id}g"><stop offset="0" stop-color="#e6f6ff" stop-opacity=".95"/><stop offset=".5" stop-color="#9fd8ff" stop-opacity=".5"/><stop offset="1" stop-color="#5fb4ff" stop-opacity="0"/></radialGradient>
          <filter id="${id}f" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter></defs>
        ${shape({ body: '#14244a', neck: '#172a55', ear: '#172a55', face: '#182c58', hair: '#0e1b3a' }, '#2f4a86', 4)}
        <g data-part="aura" opacity="0"><g filter="url(#${id}f)">
          ${g(180, 150, 128, 148, 0.35)}${g(180, 92, 70, 44, 0.95)}${g(132, 182, 40, 36, 0.9)}${g(228, 182, 40, 36, 0.9)}
          ${g(180, 160, 54, 70, 0.6)}${g(180, 262, 48, 46, 0.8)}${g(180, 370, 160, 60, 0.32)}</g></g>
        ${feat('#3f5f9e', 4.5, false)}
        <g data-part="sparks">${spots.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#eefaff" opacity="0"/>`).join('')}</g>
      </svg>`,
    };
  }

  /* ---------- geoid: Earth bulging at the equator (exaggerated), centre anchor, 700 × 700, Earth's centre = (350, 350).
     'round' (default) = a round ball that spins (`rotate` = seconds per turn) with a dashed "perfect ball" outline;
       `bristle: {at, dur}` = it squashes into a fat ellipse (wider at the equator, flatter at the poles), gold arrows push out.
     'peaks' = the squashed Earth with two summits on the right: Everest (≈ 28° N, taller spike) and Chimborazo (on the
       equator, smaller spike). `trail: {at, dur}` = lines from Earth's centre to both summits; `glow: {at, dur}` = a gold
       dashed circle through Everest's summit (same distance from the centre) appears, then the "+" bracket where
       Chimborazo sticks out past it. Summits (SVG): Everest ≈ (626, 220), Chimborazo ≈ (666, 356). ---------- */
  function geoid(variant) {
    const id = 'geo' + (++n), C = 350, R = 250, A = 292, B = 212, c = PLANET.earth;
    const land = ox => `
        <path d="M${ox + 60} 150 c 40 -40 120 -30 140 20 c 14 36 -20 56 -6 96 c 10 30 -40 52 -70 26 c -30 -26 -80 -40 -70 -92 c 4 -22 -4 -36 6 -50z" fill="${c.dark}"/>
        <path d="M${ox + 260} 110 c 44 -10 96 14 90 54 c -6 34 -50 30 -66 62 c -12 26 -46 14 -44 -22 c 2 -38 -14 -86 20 -94z" fill="${c.dark}"/>
        <path d="M${ox + 220} 330 c 40 -10 84 10 78 44 c -6 28 -64 34 -86 14 c -16 -16 -12 -50 8 -58z" fill="${c.dark}"/>
        <path d="M${ox + 120} 420 c 30 -8 64 4 60 26 c -4 18 -46 22 -62 8 c -12 -10 -10 -28 2 -34z" fill="${c.dark}"/>
        <path d="M${ox + 30} 260 q 60 -16 120 0" stroke="${c.light}" stroke-width="12" stroke-linecap="round" fill="none" opacity=".55"/>
        <path d="M${ox + 300} 250 q 60 -16 110 6" stroke="${c.light}" stroke-width="11" stroke-linecap="round" fill="none" opacity=".5"/>`;
    const shade = `<radialGradient id="${id}g" cx="36%" cy="32%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>`;
    if (variant !== 'peaks') {
      const arrow = s => `<path d="M${C + s * (A + 8)} ${C} h ${s * 46}" stroke="#ffc94d" stroke-width="10" stroke-linecap="round"/>
          <path d="M${C + s * (A + 66)} ${C} l ${-s * 22} -16 v 32 z" fill="#ffc94d" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
      return {
        w: 700, h: 700, anchor: 'center', surfaceW: 2 * R,
        pivots: { surface: [C, C] },
        bristle: [{ part: 'ball', pivot: [C, C], scale: [[1, 1], [A / R, B / R]] }, { part: 'push', op: [0, 1] }],
        svg: `<svg viewBox="0 0 700 700" width="700" height="700" overflow="visible">
          <defs><clipPath id="${id}c"><circle cx="${C}" cy="${C}" r="${R}"/></clipPath>${shade}</defs>
          <g data-part="ball">
            <circle cx="${C}" cy="${C}" r="${R}" fill="${c.base}"/>
            <g clip-path="url(#${id}c)"><g transform="translate(${C - R} ${C - R})"><g data-part="surface">${land(0)}${land(2 * R)}</g></g></g>
            <circle cx="${C}" cy="${C}" r="${R}" fill="url(#${id}g)"/>
            <line x1="${C - R}" y1="${C}" x2="${C + R}" y2="${C}" stroke="#ffc94d" stroke-width="5" stroke-dasharray="14 10" opacity=".9"/>
            <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${O}" stroke-width="6"/>
            <line x1="${C}" y1="${C - R - 40}" x2="${C}" y2="${C - R}" stroke="#e9f4ff" stroke-width="6" stroke-linecap="round" opacity=".8"/>
            <line x1="${C}" y1="${C + R}" x2="${C}" y2="${C + R + 40}" stroke="#e9f4ff" stroke-width="6" stroke-linecap="round" opacity=".8"/>
            <path d="M${C - 46} ${C - R - 30} a 46 13 0 1 0 92 0" fill="none" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/>
            <path d="M${C + 46} ${C - R - 30} l 2 -20 l 14 16 z" fill="#ffc94d" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
          </g>
          <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#e9f4ff" stroke-width="4" stroke-dasharray="10 12" opacity=".55"/>
          <g data-part="push" opacity="0">${arrow(1)}${arrow(-1)}</g>
        </svg>`,
      };
    }
    // squashed Earth with summits; a summit = triangle on the ellipse at parameter angle t (deg, + = north), apex h px out from the centre
    const at = t => [C + A * Math.cos(t * Math.PI / 180), C - B * Math.sin(t * Math.PI / 180)];
    const peak = (t, h, half) => {
      const [bx, by] = at(t), d = Math.hypot(bx - C, by - C), ux = (bx - C) / d, uy = (by - C) / d;
      const [lx, ly] = at(t + half), [rx, ry] = at(t - half), ax = bx + ux * h, ay = by + uy * h;
      const cap = 0.42, s1 = [ax + (lx - ax) * cap, ay + (ly - ay) * cap], s2 = [ax + (rx - ax) * cap, ay + (ry - ay) * cap];
      return { apex: [ax, ay], dist: d + h,
        svg: `<path d="M${lx.toFixed(1)} ${ly.toFixed(1)} L${ax.toFixed(1)} ${ay.toFixed(1)} L${rx.toFixed(1)} ${ry.toFixed(1)} A ${A} ${B} 0 0 0 ${lx.toFixed(1)} ${ly.toFixed(1)} Z" fill="#8a9bc4" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M${s1[0].toFixed(1)} ${s1[1].toFixed(1)} L${ax.toFixed(1)} ${ay.toFixed(1)} L${s2[0].toFixed(1)} ${s2[1].toFixed(1)} Z" fill="#eef5ff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` };
    };
    const ev = peak(33, 34, 3.6), ch = peak(-1.5, 24, 3);
    const r = ev.dist, a0 = -40 * Math.PI / 180, a1 = 12 * Math.PI / 180;  // gold reference arc (centre-distance of Everest's summit)
    const arc = `M${(C + r * Math.cos(a0)).toFixed(1)} ${(C + r * Math.sin(a0)).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(C + r * Math.cos(a1)).toFixed(1)} ${(C + r * Math.sin(a1)).toFixed(1)}`;
    const [cx2, cy2] = ch.apex, ang = Math.atan2(cy2 - C, cx2 - C), bx0 = C + r * Math.cos(ang), by0 = C + r * Math.sin(ang);
    const nx = -Math.sin(ang) * 14, ny = Math.cos(ang) * 14;
    return {
      w: 700, h: 700, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 700 700" width="700" height="700" overflow="visible">
        <defs><clipPath id="${id}c"><ellipse cx="${C}" cy="${C}" rx="${A}" ry="${B}"/></clipPath>${shade}</defs>
        <ellipse cx="${C}" cy="${C}" rx="${A}" ry="${B}" fill="${c.base}"/>
        <g clip-path="url(#${id}c)"><g transform="translate(${C - A} ${C - B}) scale(${(A / R).toFixed(4)} ${(B / R).toFixed(4)})">${land(0)}</g></g>
        <ellipse cx="${C}" cy="${C}" rx="${A}" ry="${B}" fill="url(#${id}g)"/>
        <line x1="${C - A}" y1="${C}" x2="${C + A}" y2="${C}" stroke="#ffc94d" stroke-width="4" stroke-dasharray="14 10" opacity=".85"/>
        <ellipse cx="${C}" cy="${C}" rx="${A}" ry="${B}" fill="none" stroke="${O}" stroke-width="6"/>
        <g data-part="trail" stroke-dashoffset="1">
          <path pathLength="1" stroke-dasharray="1 1" d="M${C} ${C} L${ev.apex[0].toFixed(1)} ${ev.apex[1].toFixed(1)}" stroke="#e9f4ff" stroke-width="4" stroke-linecap="round" fill="none"/>
          <path pathLength="1" stroke-dasharray="1 1" d="M${C} ${C} L${cx2.toFixed(1)} ${cy2.toFixed(1)}" stroke="#ffc94d" stroke-width="5" stroke-linecap="round" fill="none"/>
        </g>
        ${ev.svg}${ch.svg}
        <circle cx="${C}" cy="${C}" r="9" fill="#ffc94d" stroke="${O}" stroke-width="3"/>
        <g data-part="glow">
          <path d="${arc}" fill="none" stroke="#ffc94d" stroke-width="3" stroke-dasharray="8 7" opacity="0"/>
          <path d="M${(bx0 + nx).toFixed(1)} ${(by0 + ny).toFixed(1)} L${(bx0 - nx).toFixed(1)} ${(by0 - ny).toFixed(1)} M${(bx0 + nx).toFixed(1)} ${(by0 + ny).toFixed(1)} L${(cx2 + nx).toFixed(1)} ${(cy2 + ny).toFixed(1)} M${(cx2 + nx * 0.6).toFixed(1)} ${(cy2 + ny * 0.6).toFixed(1)} L${(cx2 + nx * 1.4).toFixed(1)} ${(cy2 + ny * 1.4).toFixed(1)}" stroke="#ffc94d" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0"/>
        </g>
      </svg>`,
    };
  }

  // sky: why the sky is blue – `scatter` (default, 900 × 640, sunlight = rainbow beam hits air molecules; `trail` draws the beam,
  //   `glow` = blue waves scatter in all directions, `bristle` = even shorter violet waves burst out farther), `eye` (900 × 560,
  //   blue + violet light into an eye; `trail` draws the rays, `bristle` = violet fades, blue glows), `path` (900 × 640, curved Earth +
  //   atmosphere: short noon ray vs long sunset ray; `trail` draws both, `glow` = blue scatters off the sunset ray), and sky windows
  //   `earth` / `violet` / `mars` (400 × 500; `bristle` = sunset: Earth turns orange, Mars glows blue around the sun; violet = sky turns violet)
  function sky(variant) {
    const id = 'sky' + (++n), f = v => v.toFixed(1);
    const COL = { red: '#ff5a5a', orange: '#ff9a3d', yellow: '#ffd84d', green: '#5fd38a', blue: '#4aa8ff', violet: '#a77bff' };
    const wave = (cx, cy, ang, r0, r1, lam, amp) => {
      const a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux; let d = '';
      for (let s = r0; s <= r1 + 0.01; s += 3) { const o = amp * Math.sin((s - r0) / lam * 2 * Math.PI); d += (d ? ' L' : 'M') + f(cx + ux * s + px * o) + ' ' + f(cy + uy * s + py * o); }
      return d;
    };
    const head = (cx, cy, ang, r, sz, col) => {
      const a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, bx = cx + ux * r, by = cy + uy * r;
      return `<path d="M${f(bx + ux * sz)} ${f(by + uy * sz)} L${f(bx + px * sz * 0.7)} ${f(by + py * sz * 0.7)} L${f(bx - px * sz * 0.7)} ${f(by - py * sz * 0.7)}Z" fill="${col}" stroke="${O}" stroke-width="2"/>`;
    };
    const ray = (cx, cy, ang, r0, r1, lam, amp, col, w, hs = 15) => `<g><path d="${wave(cx, cy, ang, r0, r1, lam, amp)}" fill="none" stroke="${O}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/><path d="${wave(cx, cy, ang, r0, r1, lam, amp)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>${head(cx, cy, ang, r1, hs, col)}</g>`;
    const sunDisc = (x, y, r, col) => `<g>${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `<line x1="${f(x + Math.cos(a) * (r + 8))}" y1="${f(y + Math.sin(a) * (r + 8))}" x2="${f(x + Math.cos(a) * (r + 20))}" y2="${f(y + Math.sin(a) * (r + 20))}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`; }).join('')}<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${O}" stroke-width="5"/></g>`;

    if (!variant || variant === 'scatter') {
      const W = 900, H = 640, cx = 450, cy = 320, x0 = 95, cut = (cx - x0) / (W - x0);
      const order = ['red', 'orange', 'yellow', 'green', 'blue', 'violet'];
      const grads = order.map(k => { const keep = k === 'blue' || k === 'violet' ? 0.22 : k === 'green' ? 0.7 : 1;
        return `<linearGradient id="${id}-${k}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="${COL[k]}"/><stop offset="${(cut - 0.03).toFixed(3)}" stop-color="${COL[k]}"/><stop offset="${(cut + 0.1).toFixed(3)}" stop-color="${COL[k]}" stop-opacity="${keep}"/><stop offset="1" stop-color="${COL[k]}" stop-opacity="${keep * 0.8}"/></linearGradient>`; }).join('');
      const beam = order.map((k, i) => `<path pathLength="1" stroke-dasharray="1 1" d="M${x0} ${f(cy + (i - 2.5) * 9)} L${W} ${f(cy + (i - 2.5) * 9)}" stroke="url(#${id}-${k})" stroke-width="8" fill="none"/>`).join('');
      const mol = [[0, 0], [-46, -30], [40, -38], [52, 24], [-38, 40], [8, -62], [-6, 58], [-66, 4], [68, -6]].map(([dx, dy], i) => {
        const a = ((i * 47) % 180) * Math.PI / 180, ox = Math.cos(a) * 9, oy = Math.sin(a) * 9, x = cx + dx, y = cy + dy;
        return `<circle cx="${f(x - ox)}" cy="${f(y - oy)}" r="11" fill="#cfe3ff" stroke="${O}" stroke-width="3"/><circle cx="${f(x + ox)}" cy="${f(y + oy)}" r="11" fill="#cfe3ff" stroke="${O}" stroke-width="3"/>`; }).join('');
      const blue = [-150, -105, -60, -25, 25, 60, 105, 150].map(a => ray(cx, cy, a, 92, 222, 24, 7, COL.blue, 6)).join('');
      const violet = [-128, -83, -42, 42, 83, 128].map(a => ray(cx, cy, a, 92, 292, 16, 7, COL.violet, 6, 17)).join('');
      return {
        w: W, h: H, anchor: 'center', pivots: {},
        bristle: [{ part: 'violet', pivot: [cx, cy], scale: [[0.45, 0.45], [1, 1]], op: [0, 1] }],
        svg: `<svg viewBox="0 0 ${W} ${H}" overflow="visible"><defs>${grads}</defs>
          ${sunDisc(50, cy, 36, '#ffc94d')}
          <rect x="${x0 - 4}" y="${cy - 30}" width="${W - x0 + 4}" height="60" rx="8" fill="#ffffff" opacity="0.06"/>
          <g data-part="trail" stroke-dashoffset="1">${beam}</g>
          <g>${mol}</g>
          <g data-part="glow">${blue}</g>
          <g data-part="violet">${violet}</g>
        </svg>`,
      };
    }

    if (variant === 'eye') {
      const W = 900, H = 560, ex = 640, ey = 280;
      const rays = [[140, 'violet'], [196, 'blue'], [252, 'violet'], [308, 'blue'], [364, 'violet'], [420, 'blue']].map(([y, k]) => {
        const x1 = ex - 70, y1 = ey + (y - ey) * 0.22, ang = Math.atan2(y1 - y, x1 - 40) * 180 / Math.PI, len = Math.hypot(x1 - 40, y1 - y);
        return { k, d: wave(40, y, ang, 0, len, k === 'violet' ? 16 : 24, 7) };
      });
      const pth = (r, w, extra = '') => `<path ${extra} d="${r.d}" fill="none" stroke="${COL[r.k]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const almond = `M${ex - 178} ${ey} Q${ex} ${ey - 176} ${ex + 178} ${ey} Q${ex} ${ey + 176} ${ex - 178} ${ey}Z`;
      return {
        w: W, h: H, anchor: 'center', pivots: {},
        bristle: [{ part: 'violet', op: [1, 0.16] }, { part: 'seen', op: [0, 1] }, { part: 'bright', op: [0, 1] }],
        svg: `<svg viewBox="0 0 ${W} ${H}" overflow="visible"><defs><clipPath id="${id}-c"><path d="${almond}"/></clipPath>
            <radialGradient id="${id}-h"><stop offset="0" stop-color="#8cc8ff" stop-opacity="0.75"/><stop offset="0.6" stop-color="#6fb4ff" stop-opacity="0.3"/><stop offset="1" stop-color="#6fb4ff" stop-opacity="0"/></radialGradient></defs>
          <g data-part="seen"><ellipse cx="${ex}" cy="${ey}" rx="270" ry="210" fill="url(#${id}-h)"/></g>
          <g data-part="trail" stroke-dashoffset="1">
            <g data-part="violet">${rays.filter(r => r.k === 'violet').map(r => pth(r, 7, 'pathLength="1" stroke-dasharray="1 1"')).join('')}</g>
            <g>${rays.filter(r => r.k === 'blue').map(r => pth(r, 7, 'pathLength="1" stroke-dasharray="1 1"')).join('')}</g>
          </g>
          <g data-part="bright">${rays.filter(r => r.k === 'blue').map(r => `<path d="${r.d}" fill="none" stroke="#bfe2ff" stroke-width="12" stroke-linecap="round" opacity="0.45"/>` + pth(r, 8)).join('')}</g>
          <path d="${almond}" fill="#f4f8ff"/>
          <g clip-path="url(#${id}-c)">
            <circle cx="${ex}" cy="${ey}" r="80" fill="#3a78c8" stroke="${O}" stroke-width="5"/>
            <circle cx="${ex}" cy="${ey}" r="56" fill="none" stroke="#6fa8e8" stroke-width="5" opacity="0.7"/>
            <circle cx="${ex}" cy="${ey}" r="36" fill="${O}"/>
            <circle cx="${ex - 22}" cy="${ey - 24}" r="13" fill="#ffffff"/>
          </g>
          <path d="${almond}" fill="none" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>
          <path d="M${ex - 150} ${ey - 92} Q${ex} ${ey - 214} ${ex + 150} ${ey - 92}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>
        </svg>`,
      };
    }

    if (variant === 'path') {
      const W = 900, H = 640, ox = 450, oy = 352, R = 900, cyE = oy + R, c = PLANET.earth, x0 = 78;
      const blue = [[105, -62], [150, -118], [195, -74], [240, -106], [285, -58], [330, -122], [375, -82]].map(([x, a]) => ray(x, oy, a, 14, 74, 16, 5, COL.blue, 5, 11)).join('');
      return {
        w: W, h: H, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 ${W} ${H}" overflow="visible"><defs><clipPath id="${id}-c"><rect x="0" y="0" width="${W}" height="${H}" rx="28"/></clipPath>
            <linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${ox - 26}" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset="0.45" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff7a3d"/></linearGradient></defs>
          <g clip-path="url(#${id}-c)">
            <circle cx="${ox}" cy="${cyE}" r="${R + 150}" fill="#7fb7ff" opacity="0.22"/>
            <circle cx="${ox}" cy="${cyE}" r="${R + 150}" fill="none" stroke="#9fd0ff" stroke-width="3" stroke-dasharray="10 8" opacity="0.7"/>
            <circle cx="${ox}" cy="${cyE}" r="${R}" fill="${c.base}" stroke="${O}" stroke-width="6"/>
            <path d="M${ox - 300} ${oy + 120} c 60 -40 150 -50 210 -40 c 50 8 80 40 40 70 c -60 40 -200 40 -250 -30z" fill="${c.dark}" stroke="${O}" stroke-width="4" opacity="0.9"/>
            <path d="M${ox + 120} ${oy + 60} c 50 -26 130 -24 170 4 c 30 22 0 50 -50 52 c -60 2 -150 -20 -120 -56z" fill="${c.dark}" stroke="${O}" stroke-width="4" opacity="0.9"/>
          </g>
          ${sunDisc(ox, 50, 28, '#ffd84d')}
          ${sunDisc(36, oy, 26, '#ff9a3d')}
          <g data-part="trail" stroke-dashoffset="1">
            <path pathLength="1" stroke-dasharray="1 1" d="M${ox} 92 L${ox} ${oy - 44}" stroke="#fff3c4" stroke-width="9" stroke-linecap="round" fill="none"/>
            <path pathLength="1" stroke-dasharray="1 1" d="M${x0} ${oy} L${ox - 26} ${oy}" stroke="url(#${id}-g)" stroke-width="10" stroke-linecap="round" fill="none"/>
          </g>
          <g data-part="glow">${blue}</g>
          <g stroke="${O}" stroke-width="4" stroke-linecap="round">
            <line x1="${ox}" y1="${oy - 14}" x2="${ox}" y2="${oy + 6}" stroke="#ffc94d" stroke-width="9"/>
            <circle cx="${ox}" cy="${oy - 28}" r="11" fill="#ffc94d"/>
          </g>
        </svg>`,
      };
    }

    // sky windows: earth / violet / mars
    const W = 400, H = 500, gy = 382, mars = variant === 'mars', vio = variant === 'violet';
    const day = mars ? ['#a8724c', '#e6bd8c'] : ['#2f7fe0', '#a8d6ff'];
    const dusk = mars ? ['#241d2c', '#4a3c46', '#6b5150'] : vio ? ['#4a2bb0', '#8b62f0', '#c3a6ff'] : ['#1d2560', '#c8506a', '#ffb35c'];
    const [sx, sy, sr] = mars ? [270, 112, 20] : [270, 112, 30], [tx, ty] = [190, gy + 4];
    const ground = mars
      ? `<path d="M0 ${gy + 14} C 70 ${gy - 18} 150 ${gy + 2} 210 ${gy - 6} C 280 ${gy - 16} 340 ${gy + 10} 400 ${gy - 4} L400 ${H} L0 ${H}Z" fill="#b5532f" stroke="${O}" stroke-width="5"/>
         <path d="M0 ${gy + 60} C 120 ${gy + 40} 260 ${gy + 70} 400 ${gy + 46} L400 ${H} L0 ${H}Z" fill="#8e3f24"/>
         <ellipse cx="90" cy="${gy + 34}" rx="20" ry="10" fill="#7a3420"/><ellipse cx="300" cy="${gy + 26}" rx="14" ry="7" fill="#7a3420"/><ellipse cx="230" cy="${gy + 84}" rx="26" ry="11" fill="#6b2c1a"/>`
      : `<path d="M0 ${gy + 10} C 80 ${gy - 30} 160 ${gy - 8} 220 ${gy} C 290 ${gy + 8} 340 ${gy - 22} 400 ${gy - 6} L400 ${H} L0 ${H}Z" fill="#3fbf86" stroke="${O}" stroke-width="5"/>
         <path d="M0 ${gy + 64} C 130 ${gy + 36} 250 ${gy + 76} 400 ${gy + 50} L400 ${H} L0 ${H}Z" fill="#2e9a6a"/>`;
    return {
      w: W, h: H, anchor: 'center', pivots: {},
      bristle: vio ? [{ part: 'dusk', op: [0, 1] }]
        : [{ part: 'sun', shift: [[0, 0], [tx - sx, ty - sy]] }, { part: 'dusk', op: [0, 1] }, { part: 'sunred', op: [0, 1] }],
      svg: `<svg viewBox="0 0 ${W} ${H}" overflow="visible"><defs><clipPath id="${id}-c"><rect x="0" y="0" width="${W}" height="${H}" rx="30"/></clipPath>
          <linearGradient id="${id}-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day[0]}"/><stop offset="1" stop-color="${day[1]}"/></linearGradient>
          <linearGradient id="${id}-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dusk[0]}"/><stop offset="0.55" stop-color="${dusk[1]}"/><stop offset="1" stop-color="${dusk[2]}"/></linearGradient>
          <radialGradient id="${id}-b"><stop offset="0" stop-color="#d8f0ff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#7fc0ff" stop-opacity="0.75"/><stop offset="1" stop-color="#4a8fe0" stop-opacity="0"/></radialGradient></defs>
        <g clip-path="url(#${id}-c)">
          <rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-d)"/>
          <g data-part="dusk"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-n)"/>${mars ? `<ellipse cx="${tx}" cy="${ty - 10}" rx="170" ry="140" fill="url(#${id}-b)"/>` : ''}</g>
          <g data-part="sun">
            <circle cx="${sx}" cy="${sy}" r="${sr * 1.8}" fill="#ffffff" opacity="0.22"/>
            <circle cx="${sx}" cy="${sy}" r="${sr}" fill="${mars ? '#fff6ea' : '#fff4c2'}" stroke="${O}" stroke-width="4"/>
            ${mars || vio ? '' : `<g data-part="sunred"><circle cx="${sx}" cy="${sy}" r="${sr * 1.9}" fill="#ff9a3d" opacity="0.35"/><circle cx="${sx}" cy="${sy}" r="${sr + 4}" fill="#ff8a3d" stroke="${O}" stroke-width="4"/></g>`}
          </g>
          ${ground}
        </g>
        <rect x="0" y="0" width="${W}" height="${H}" rx="30" fill="none" stroke="${O}" stroke-width="7"/>
      </svg>`,
    };
  }

  /* ---------- waggle: honeybee waggle dance (all centre anchor). `comb` (default, 640 × 640) = dark honeycomb seen from the front,
     a bee (from above) dances a figure eight – the straight waggle run points 40° right of "up"; `long` = same with a much longer
     waggle run (= food far away); `map` (900 × 640) = meadow from above: hive at the bottom, sun at the top, flowers 40° right of
     the sun. Parts: `dancer` (runs along the route with `dance: {at, until?, speed?, once?}`, waggles on the straight run),
     `trail` (gold figure eight / flight line, draw with `trail`), `glow` (comb: follower bees appear one after another),
     bristle = `ref` (comb: "up" line with sun + angle arc + arrow; map: hive→sun line + arc) fades in. ---------- */
  function waggle(variant) {
    const id = 'wgl' + (++n), TH = 40;
    const topBee = (s, dim) => `<g transform="scale(${s})"${dim ? ' opacity=".9"' : ''}>
        <ellipse cx="-15" cy="-2" rx="12" ry="22" transform="rotate(-28 -15 -2)" fill="rgba(214,236,255,.62)" stroke="${O}" stroke-width="3"/>
        <ellipse cx="15" cy="-2" rx="12" ry="22" transform="rotate(28 15 -2)" fill="rgba(214,236,255,.62)" stroke="${O}" stroke-width="3"/>
        <ellipse cx="0" cy="20" rx="14" ry="21" fill="#fbbf24" stroke="${O}" stroke-width="4"/>
        <path d="M-13 15 h26 M-12 26 h24 M-8 36 h16" stroke="#1c2f5e" stroke-width="6" stroke-linecap="round"/>
        <circle cx="0" cy="-8" r="11" fill="#f59e0b" stroke="${O}" stroke-width="4"/>
        <circle cx="0" cy="-25" r="8" fill="#26407a" stroke="${O}" stroke-width="3.5"/>
        <path d="M-3 -31 q -5 -9 -11 -11 M3 -31 q 5 -9 11 -11" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>`;
    const cub = (a, b, c, d) => { let L = 0, px = a[0], py = a[1]; for (let i = 1; i <= 48; i++) { const u = i / 48, v = 1 - u;
      const x = v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], y = v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1];
      L += Math.hypot(x - px, y - py); px = x; py = y; } return L; };
    const arc = (cx, cy, r, a0, a1) => { const p = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    const sunIcon = (x, y, r) => `<g>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      return `<line x1="${(x + c * (r + 8)).toFixed(1)}" y1="${(y + s * (r + 8)).toFixed(1)}" x2="${(x + c * (r + 20)).toFixed(1)}" y2="${(y + s * (r + 20)).toFixed(1)}" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/>`; }).join('')}
        <circle cx="${x}" cy="${y}" r="${r}" fill="#ffc94d" stroke="${O}" stroke-width="5"/></g>`;

    if (variant === 'map') {
      const W = 900, H = 640, hx = 450, hy = 548, D = 400, fx = hx + D * Math.sin(TH * Math.PI / 180), fy = hy - D * Math.cos(TH * Math.PI / 180);
      const route = `M${hx} ${hy - 30} L ${fx.toFixed(1)} ${(fy + 26).toFixed(1)}`;
      const flower = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-17" rx="11" ry="16" transform="rotate(${a})" fill="${c}" stroke="${O}" stroke-width="3.5"/>`).join('')}<circle r="10" fill="#ffc94d" stroke="${O}" stroke-width="3.5"/></g>`;
      const tufts = [[120, 140], [230, 420], [140, 560], [330, 250], [600, 520], [780, 470], [560, 120], [800, 120], [260, 90], [690, 380]]
        .map(([x, y]) => `<path d="M${x - 10} ${y} q 4 -14 6 -18 M${x} ${y} q 0 -16 2 -22 M${x + 10} ${y} q -2 -14 -6 -18" fill="none" stroke="#3c8f7f" stroke-width="4" stroke-linecap="round" opacity=".55"/>`).join('');
      return {
        w: W, h: H, anchor: 'center', pivots: {}, danceSpeed: 200,
        bristle: [{ part: 'ref', op: [0, 1] }],
        svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
          <rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="36" fill="#17405a" stroke="${O}" stroke-width="6"/>
          ${tufts}
          ${sunIcon(hx, 74, 34)}
          <g data-part="ref" style="opacity:0">
            <line x1="${hx}" y1="${hy - 40}" x2="${hx}" y2="132" stroke="#ffc94d" stroke-width="8" stroke-dasharray="18 14" stroke-linecap="round"/>
            <path d="${arc(hx, hy, 200, 0, TH)}" fill="none" stroke="#ffc94d" stroke-width="9" stroke-linecap="round"/>
            <text x="${(hx + 262 * Math.sin(20 * Math.PI / 180)).toFixed(0)}" y="${(hy - 262 * Math.cos(20 * Math.PI / 180) + 18).toFixed(0)}" text-anchor="middle" font-size="54" font-weight="800" font-family="Inter, Arial, sans-serif" fill="#ffc94d" stroke="#0a1838" stroke-width="10" paint-order="stroke" stroke-linejoin="round">40°</text>
          </g>
          <g data-part="trail" stroke-dashoffset="1"><path d="${route}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#ffc94d" stroke-width="12" stroke-linecap="butt"/></g>
          ${flower(fx - 38, fy + 4, 1, '#ff8fab')}${flower(fx + 30, fy - 18, 0.9, '#f4f0ff')}${flower(fx + 14, fy + 40, 0.8, '#c4b5fd')}
          <g transform="translate(${hx} ${hy})">
            <path d="M-46 22 L -46 -10 Q 0 -48 46 -10 L 46 22 Z" fill="#d9a441" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M-44 -2 H 44 M-42 10 H 42" stroke="${O}" stroke-width="3" opacity=".4"/>
            <rect x="-54" y="20" width="108" height="14" rx="5" fill="#8a5a2b" stroke="${O}" stroke-width="4"/>
            <path d="M-12 20 a 12 11 0 0 1 24 0 Z" fill="${O}"/>
          </g>
          <path data-route d="${route}" fill="none" stroke="none"/>
          <g data-part="dancer">${topBee(0.75)}</g>
        </svg>`,
      };
    }

    const W = 640, H = 640, cx = 320, cy = 330, R = variant === 'long' ? 150 : 78, wx = 112;
    const right = [[0, -R], [wx * 0.55, -R - 62], [wx * 1.3, -R * 0.25], [wx, R * 0.5]], right2 = [[wx, R * 0.5], [wx * 0.8, R + 44], [wx * 0.25, R + 34], [0, R]];
    const mir = q => q.map(([x, y]) => [-x, y]);
    const c = q => `C ${q[1].join(' ')}, ${q[2].join(' ')}, ${q[3].join(' ')}`;
    const route = `M0 ${R} L 0 ${-R} ${c(right)} ${c(right2)} L 0 ${-R} ${c(mir(right))} ${c(mir(right2))}`;
    const loop = cub(...right) + cub(...right2), L = 4 * R + 2 * loop;
    const wag = [0, 2 * R / L, (2 * R + loop) / L, (4 * R + loop) / L].map(v => v.toFixed(4)).join(' ');
    const r = 20, dx = r * Math.sqrt(3), dy = r * 1.5; let cells = '';
    for (let row = -1; row < 23; row++) for (let col = -1; col < 20; col++) {
      const hx = col * dx + (row % 2 ? dx / 2 : 0), hy = row * dy; let pts = '';
      for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30); pts += (hx + r * Math.cos(a)).toFixed(1) + ',' + (hy + r * Math.sin(a)).toFixed(1) + ' '; }
      const cap = (row * 7 + col * 3) % 5 === 0;
      cells += `<polygon points="${pts.trim()}" fill="${cap ? '#c99236' : '#8f5a1c'}" stroke="#5a3510" stroke-width="4" stroke-linejoin="round"/>`;
    }
    const fol = [[-150, -170, 150], [175, -120, -125], [190, 120, -60], [-180, 135, 60], [-30, 215, 5]]
      .map(([x, y, a]) => `<g transform="translate(${cx + x} ${cy + y}) rotate(${a})">${topBee(1.1, true)}</g>`).join('');
    return {
      w: W, h: H, anchor: 'center', pivots: {}, danceSpeed: 230,
      bristle: [{ part: 'ref', op: [0, 1] }],
      svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
        <defs><clipPath id="${id}c"><rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="40"/></clipPath>
          <radialGradient id="${id}v" cx="50%" cy="50%" r="62%"><stop offset="55%" stop-color="#0a1838" stop-opacity="0"/><stop offset="100%" stop-color="#0a1838" stop-opacity=".7"/></radialGradient></defs>
        <g clip-path="url(#${id}c)">${cells}<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}v)"/></g>
        <rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="40" fill="none" stroke="${O}" stroke-width="7"/>
        <g data-part="glow">${fol}</g>
        <g data-part="ref" style="opacity:0">
          <line x1="${cx}" y1="${cy}" x2="${cx}" y2="96" stroke="#eef5ff" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>
          ${sunIcon(cx, 58, 20)}
          <line x1="${cx}" y1="${cy}" x2="${(cx + 250 * Math.sin(TH * Math.PI / 180)).toFixed(1)}" y2="${(cy - 250 * Math.cos(TH * Math.PI / 180)).toFixed(1)}" stroke="#ffc94d" stroke-width="9" stroke-linecap="round"/>
          <path d="${arc(cx, cy, 165, 0, TH)}" fill="none" stroke="#ffc94d" stroke-width="9" stroke-linecap="round"/>
          <text x="${(cx + 222 * Math.sin(22 * Math.PI / 180)).toFixed(0)}" y="${(cy - 222 * Math.cos(22 * Math.PI / 180) + 16).toFixed(0)}" text-anchor="middle" font-size="48" font-weight="800" font-family="Inter, Arial, sans-serif" fill="#ffc94d" stroke="#0a1838" stroke-width="10" paint-order="stroke" stroke-linejoin="round">40°</text>
        </g>
        <g transform="translate(${cx} ${cy}) rotate(${TH})">
          <g data-part="trail" stroke-dashoffset="1"><path d="${route}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#ffc94d" stroke-width="7" stroke-linecap="butt" stroke-linejoin="round" opacity=".9"/></g>
          <path data-route data-waggle="${wag}" d="${route}" fill="none" stroke="none"/>
          <g data-part="dancer">${topBee(1.45)}</g>
        </g>
      </svg>`,
    };
  }

  /* ---------- seahorse: seahorse from the side, upright, facing right, curled tail (centre anchor, 220 × 400). Variants: `dad`
     (default, teal, with a brood pouch on the belly – `bristle: {at, dur, until?}` = the pouch swells and the eggs inside fade in,
     `until` = it shrinks again and the eggs are gone = birth; `glow: {at, dur}` = the eggs appear one after another), `mom` (coral,
     no pouch) and `baby` (tiny pale one, use `scale` ≈ 0.14–0.2). Dorsal fin flutters (`flap` ≈ 0.35, `flapSpeed` ≈ 18), tail sways.
     `tint: {at, to: 1, dur}` = colour change to gold (courtship / morning greeting dance). Pouch opening (dad, scale s, facing right)
     sits at x + 45·s, y + 38·s px from the figure centre (mirrored with `face: "left"`). ---------- */
  function seahorse(variant) {
    const PAL = {
      dad: { body: '#2bb3a3', dark: '#1b8378', light: '#8fe6da', bodyTo: '#ffcf5a', darkTo: '#d99a2b', lightTo: '#ffeaa6' },
      mom: { body: '#ff8f6b', dark: '#d0603f', light: '#ffc9b0', bodyTo: '#ffd95e', darkTo: '#d99a2b', lightTo: '#fff0b4' },
      baby: { body: '#86e0d5', dark: '#4fb0a5', light: '#d2f6f1' },
    };
    const v = PAL[variant] ? variant : 'dad', C = PAL[v], baby = v === 'baby';
    const f = (k) => `fill="${C[k]}" data-c0="${C[k]}" data-c1="${C[k + 'To'] || C[k]}"`;
    const tailPts = [[108, 296, 21], [104, 314, 20], [101, 332, 19], [102, 349, 17.5], [108, 363, 16], [119, 373, 14.5], [132, 376, 13],
      [144, 372, 11.5], [152, 362, 10], [153, 350, 9], [147, 341, 8], [138, 339, 7], [132, 345, 6], [134, 352, 5]];
    const tailO = tailPts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 4.5}" fill="${O}"/>`).join('');
    const tailF = tailPts.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" ${f(i % 2 ? 'body' : 'dark')}/>`).join('');
    const trunk = 'M104 18 C 120 20, 138 36, 146 58 L 146 92 C 140 104, 132 110, 132 120 C 160 140, 176 186, 166 226 C 158 262, 136 288, 124 302 L 92 302 C 80 280, 70 250, 74 214 C 78 180, 92 150, 90 128 C 76 116, 70 96, 78 74 C 84 52, 88 30, 104 18 Z';
    const ridges = [148, 172, 196, 220, 244, 268].map((y, i) => { const xl = [88, 80, 76, 75, 77, 84][i], xr = [150, 164, 168, 166, 160, 148][i];
      return `<path d="M${xl} ${y} Q ${(xl + xr) / 2} ${y + 9} ${xr} ${y - 2}" fill="none" stroke="${C.dark}" stroke-width="4" stroke-linecap="round" opacity=".55" data-tint="stroke" data-c0="${C.dark}" data-c1="${C.darkTo || C.dark}"/>`; }).join('');
    const eggs = [[156, 254], [168, 264], [156, 266], [146, 276], [164, 278], [175, 276], [154, 288], [140, 292], [166, 290], [128, 298], [150, 300]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffb84d" stroke="${O}" stroke-width="2.2"/>`).join('');
    const pouch = v === 'dad' ? `<g data-part="pouch">
        <path d="M146 232 C 176 236, 190 270, 176 292 C 164 310, 136 312, 118 300 C 130 290, 146 264, 146 232 Z" fill="#a6ece2" data-c0="#a6ece2" data-c1="#fff1c4" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M148 238 q 8 -2 14 2" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
        <g data-part="eggs" style="opacity:0"><g data-part="glow">${eggs}</g></g>
      </g>` : '';
    const eyeR = baby ? 15 : 11;
    const def = {
      w: 220, h: 400, anchor: 'center', tint: true,
      pivots: { wingL: [80, 212], tail: [106, 298], body: [120, 220], fin: [98, 112] },
      svg: `<svg viewBox="0 0 220 400" width="220" height="400" overflow="visible">
        <g data-part="wingL"><path d="M80 184 C 52 182, 34 204, 38 234 C 52 242, 68 238, 82 242 Z" ${f('light')} stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M78 194 L 46 204 M78 206 L 42 218 M80 220 L 42 230 M80 232 L 52 238" stroke="${O}" stroke-width="2.2" opacity=".45"/></g>
        <g data-part="tail">${tailO}${tailF}</g>
        <path d="M138 60 C 160 60, 186 62, 204 64 C 211 66, 211 82, 204 84 C 186 86, 160 90, 138 92 Z" ${f('body')} stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M204 66 v 16" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
        <g data-part="body">
          <path d="${trunk}" ${f('body')} stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M136 128 C 158 148, 168 190, 160 226 C 152 258, 134 282, 122 296 C 128 270, 140 240, 140 200 C 140 170, 138 146, 136 128 Z" ${f('light')} opacity=".85"/>
          ${ridges}
          <path d="M96 24 l 3 -14 l 7 10 l 6 -12 l 3 15" ${f('dark')} stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M84 70 l -10 -6 M80 92 l -11 -2 M88 140 l -11 -4 M76 182 l -10 -2" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        ${pouch}
        <g data-part="fin"><path d="M98 104 C 84 98, 74 106, 76 120 C 86 124, 94 120, 100 116 Z" ${f('light')} stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/></g>
        <circle cx="120" cy="64" r="${eyeR}" fill="#fff" stroke="${O}" stroke-width="3.5"/>
        <circle cx="${baby ? 124 : 123}" cy="65" r="${baby ? 8 : 6}" fill="${O}"/><circle cx="${baby ? 127 : 125}" cy="61" r="${baby ? 3 : 2.2}" fill="#fff"/>
        <g data-part="lid" style="display:none"><circle cx="120" cy="64" r="${eyeR + 1}" fill="${C.body}" stroke="${O}" stroke-width="3.5"/><path d="M${120 - eyeR} 66 q ${eyeR} 7 ${eyeR * 2} 0" fill="none" stroke="${O}" stroke-width="3"/></g>
        <circle cx="134" cy="86" r="6" fill="#ff8fab" opacity=".35"/>
      </svg>`,
    };
    if (v === 'dad') def.bristle = [
      { part: 'pouch', pivot: [140, 240], scale: [[0.72, 0.74], [1.32, 1.3]] },
      { part: 'eggs', pivot: [150, 270], op: [0, 1] },
    ];
    return def;
  }

  /* ---------- microbe: friendly bacteria + human cells (+ the large intestine where most bacteria live) ---------- */
  function microbe(variant) {
    const v = variant || 'rod';
    const face = (cx, cy, s, fill) => {
      const e = 7.5 * s, p = 4.6 * s, dx = 12 * s;
      return `<circle cx="${cx - dx}" cy="${cy}" r="${e}" fill="#fff" stroke="${O}" stroke-width="${3 * s}"/>
        <circle cx="${cx + dx}" cy="${cy}" r="${e}" fill="#fff" stroke="${O}" stroke-width="${3 * s}"/>
        <circle cx="${cx - dx + 1.5 * s}" cy="${cy + 1 * s}" r="${p}" fill="${O}"/><circle cx="${cx + dx + 1.5 * s}" cy="${cy + 1 * s}" r="${p}" fill="${O}"/>
        <circle cx="${cx - dx + 3 * s}" cy="${cy - 1.6 * s}" r="${1.8 * s}" fill="#fff"/><circle cx="${cx + dx + 3 * s}" cy="${cy - 1.6 * s}" r="${1.8 * s}" fill="#fff"/>
        <path d="M${cx - 7 * s} ${cy + 13 * s} q ${7 * s} ${7 * s} ${14 * s} 0" fill="none" stroke="${O}" stroke-width="${3.2 * s}" stroke-linecap="round"/>
        <circle cx="${cx - 21 * s}" cy="${cy + 11 * s}" r="${5 * s}" fill="#ff8fab" opacity=".4"/><circle cx="${cx + 21 * s}" cy="${cy + 11 * s}" r="${5 * s}" fill="#ff8fab" opacity=".4"/>
        <g data-part="lid" style="display:none"><circle cx="${cx - dx}" cy="${cy}" r="${e + 1}" fill="${fill}"/><circle cx="${cx + dx}" cy="${cy}" r="${e + 1}" fill="${fill}"/>
          <path d="M${cx - dx - e} ${cy + 1} q ${e} ${5 * s} ${2 * e} 0 M${cx + dx - e} ${cy + 1} q ${e} ${5 * s} ${2 * e} 0" fill="none" stroke="${O}" stroke-width="${2.6 * s}" stroke-linecap="round"/></g>`;
    };
    if (v === 'coccus') {  // round bacterium (lilac)
      const c = '#a58cff', pili = Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180;
        return `<path d="M${(65 + 50 * Math.cos(a)).toFixed(1)} ${(65 + 50 * Math.sin(a)).toFixed(1)} L ${(65 + 62 * Math.cos(a)).toFixed(1)} ${(65 + 62 * Math.sin(a)).toFixed(1)}" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`; }).join('');
      return { w: 130, h: 130, anchor: 'center', pivots: { body: [65, 65] },
        svg: `<svg viewBox="0 0 130 130" width="130" height="130" overflow="visible">${pili}
          <g data-part="body"><circle cx="65" cy="65" r="50" fill="${c}" stroke="${O}" stroke-width="5"/>
          <path d="M34 46 q 14 -20 38 -22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
          <circle cx="40" cy="86" r="5" fill="#7d63e0"/><circle cx="94" cy="88" r="4" fill="#7d63e0"/></g>
          ${face(65, 62, 1, c)}</svg>` };
    }
    if (v === 'cell') {  // human body cell: soft blob with nucleus (light blue)
      const c = '#8fb8ff';
      return { w: 170, h: 170, anchor: 'center', pivots: { body: [85, 85] },
        svg: `<svg viewBox="0 0 170 170" width="170" height="170" overflow="visible"><g data-part="body">
          <path d="M85 14 C 124 12, 156 40, 156 80 C 158 122, 128 156, 86 156 C 44 158, 14 128, 14 86 C 12 46, 44 16, 85 14 Z" fill="${c}" stroke="${O}" stroke-width="5"/>
          <path d="M40 52 q 18 -26 50 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>
          <ellipse cx="66" cy="112" rx="30" ry="25" fill="#4f7fd6" stroke="${O}" stroke-width="4.5"/><circle cx="72" cy="106" r="8" fill="#2f5bb0"/>
          <ellipse cx="128" cy="116" rx="11" ry="6" transform="rotate(-30 128 116)" fill="#ffcf5a" stroke="${O}" stroke-width="3"/>
          <ellipse cx="112" cy="140" rx="9" ry="5" transform="rotate(15 112 140)" fill="#ffcf5a" stroke="${O}" stroke-width="3"/></g>
          ${face(104, 62, 1.05, c)}</svg>` };
    }
    if (v === 'rbc') {  // red blood cell: dimpled disc
      const c = '#ff6b6b';
      return { w: 160, h: 160, anchor: 'center', pivots: { body: [80, 80] },
        svg: `<svg viewBox="0 0 160 160" width="160" height="160" overflow="visible"><g data-part="body">
          <circle cx="80" cy="80" r="64" fill="${c}" stroke="${O}" stroke-width="5"/>
          <ellipse cx="80" cy="84" rx="38" ry="34" fill="#e2474f" opacity=".75"/>
          <path d="M34 56 q 16 -28 50 -32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/></g>
          ${face(80, 72, 1.05, '#e9575d')}</svg>` };
    }
    if (v === 'colon') {  // large intestine (front view) with bacteria (`glow`) and food moving through (`flow`)
      const path = 'M150 452 L 140 150 Q 140 104 186 104 L 404 104 Q 450 104 450 150 L 450 352 Q 450 402 400 414 Q 330 428 312 470';
      let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const pts = [];
      for (let y = 420; y >= 150; y -= 22) pts.push([143 + (rnd() - 0.5) * 26, y]);
      for (let x = 178; x <= 412; x += 22) pts.push([x, 105 + (rnd() - 0.5) * 26]);
      for (let y = 140; y <= 360; y += 22) pts.push([450 + (rnd() - 0.5) * 26, y]);
      [[432, 398], [404, 410], [376, 416], [350, 424], [330, 440], [318, 458]].forEach(p => pts.push([p[0] + (rnd() - 0.5) * 12, p[1] + (rnd() - 0.5) * 8]));
      const cols = ['#35c6a8', '#a58cff', '#7fe0c8', '#ffcf5a'];
      const bugs = pts.map(([x, y], i) => i % 3 === 1
        ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${cols[1]}" stroke="${O}" stroke-width="2"/>`
        : `<rect x="${(x - 9).toFixed(1)}" y="${(y - 4.5).toFixed(1)}" width="18" height="9" rx="4.5" fill="${cols[i % 4 === 2 ? 2 : 0]}" stroke="${O}" stroke-width="2" transform="rotate(${Math.round(rnd() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join('');
      return { w: 560, h: 500, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 560 500" width="560" height="500" overflow="visible">
          <path d="${path}" fill="none" stroke="${O}" stroke-width="92" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${path}" fill="none" stroke="#f08ca3" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${path}" fill="none" stroke="#c9607a" stroke-width="80" stroke-dasharray="5 31" stroke-linejoin="round"/>
          <path d="${path}" fill="none" stroke="#4a1d3f" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M150 452 q -6 30 -34 34" fill="none" stroke="${O}" stroke-width="26" stroke-linecap="round"/>
          <path d="M150 452 q -6 30 -34 34" fill="none" stroke="#f08ca3" stroke-width="16" stroke-linecap="round"/>
          <g data-part="flow"><path d="${path}" fill="none" stroke="#ffcf5a" stroke-width="9" stroke-dasharray="2 34" stroke-linecap="round" opacity=".75"/></g>
          <g data-part="glow">${bugs}</g></svg>` };
    }
    // rod-shaped bacterium (teal) with a waving flagellum
    const c = '#35c6a8';
    const hairs = [84, 112, 140, 168, 192].map(x => `<path d="M${x} 26 l -3 -11 M${x} 94 l -3 11" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
    return { w: 220, h: 120, anchor: 'center', pivots: { tail: [64, 60], body: [136, 60] },
      svg: `<svg viewBox="0 0 220 120" width="220" height="120" overflow="visible">
        <g data-part="tail"><path d="M66 60 C 52 40, 40 80, 26 60 S 0 40, -12 60" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
          <path d="M66 60 C 52 40, 40 80, 26 60 S 0 40, -12 60" fill="none" stroke="#7fe0c8" stroke-width="4" stroke-linecap="round"/></g>
        ${hairs}
        <g data-part="body"><rect x="60" y="24" width="150" height="72" rx="36" fill="${c}" stroke="${O}" stroke-width="5"/>
          <path d="M84 40 q 30 -10 70 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
          <circle cx="92" cy="72" r="5" fill="#1f9c84"/><circle cx="112" cy="80" r="3.5" fill="#1f9c84"/></g>
        ${face(170, 56, 0.95, c)}</svg>` };
  }

  /* ---------- earworm: a song on loop in your head (head in profile, song parts, gap of silence, gum) ---------- */
  function earworm(variant) {
    const id = 'ewm' + (++n);
    const note = (x, y, s, c, flip) => `<g data-upright="${x} ${y}"><g transform="translate(${x} ${y}) scale(${s})">
        <path d="M9 -2 V -44 q 16 6 20 24" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M9 -2 V -44 q 16 6 20 24" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="0" cy="0" rx="13" ry="10" transform="rotate(-22)" fill="${c}" stroke="${O}" stroke-width="4"/></g></g>`;
    if (variant === 'head' || variant === 'listen' || variant === 'chew' || !variant) {
      const W = 600, H = 560, LX = 305, LY = 150, LR = 74;
      const notes = [0, 90, 180, 270].map((a, i) => { const r = a * Math.PI / 180; return note(+(LX + LR * Math.sin(r)).toFixed(1), +(LY - LR * Math.cos(r) + 12).toFixed(1), 1.05, i % 2 ? '#f4f0ff' : '#ffc94d'); }).join('');
      const arrows = [45, 225].map(a => { const r = a * Math.PI / 180, x = LX + LR * Math.sin(r), y = LY - LR * Math.cos(r);
        return `<path d="M-11 -9 L 4 0 L -11 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})" fill="none" stroke="#7fd4ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('');
      const head = `M250 545 C 245 500 238 470 228 440 C 150 410 95 320 100 230 C 105 110 200 35 315 32 C 420 30 480 100 478 185
        C 478 205 482 220 492 238 L 540 318 C 545 330 532 336 518 336 L 506 338 C 512 348 512 356 500 362 L 468 370
        C 440 400 410 440 392 458 C 388 490 390 520 398 545 Z`;
      const jawFill = `M500 362 C 510 370 510 380 500 388 C 498 405 496 425 482 440 C 462 460 420 462 392 458 L 372 446 L 436 372 L 470 362 Z`;
      const jawLine = `M500 362 C 510 370 510 380 500 388 C 498 405 496 425 482 440 C 462 460 420 462 392 458`;
      const skin = '#3f6fc4', fade0 = variant === 'listen' ? 0 : 1;
      return {
        w: W, h: H, anchor: 'center', pivots: { rays: [LX, LY], jaw: [330, 352] },
        bristle: variant === 'chew' ? [{ part: 'fade', op: [1, 0.06] }]
          : variant === 'listen' ? [{ part: 'hear', op: [0, 1] }, { part: 'fade', op: [0, 1] }] : [{ part: 'hear', op: [0, 1] }],
        svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
          <defs><radialGradient id="${id}h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffc94d" stop-opacity=".95"/><stop offset=".6" stop-color="#ffc94d" stop-opacity=".45"/><stop offset="1" stop-color="#ffc94d" stop-opacity="0"/></radialGradient></defs>
          <path d="${head}" fill="${skin}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
          <g data-part="jaw"><path d="${jawFill}" fill="${skin}"/><path d="${jawLine}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/></g>
          <path d="M470 300 q 14 6 26 2" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
          <ellipse cx="300" cy="172" rx="150" ry="112" fill="#6f9be6" stroke="${O}" stroke-width="5"/>
          <path d="M190 140 q 30 -30 60 -6 q 26 -36 64 -10 q 34 -24 64 8 M176 200 q 34 -18 58 6 q 30 -22 62 0 q 30 -20 66 4 q 24 -10 44 8 M210 250 q 30 -14 54 4 q 34 -16 70 0" fill="none" stroke="#4877c9" stroke-width="5" stroke-linecap="round" opacity=".9"/>
          <g data-part="hear" style="opacity:0">
            <ellipse cx="300" cy="252" rx="98" ry="44" fill="url(#${id}h)"/>
            <ellipse cx="300" cy="252" rx="62" ry="22" fill="#ffc94d" stroke="${O}" stroke-width="4"/>
            <path d="M376 246 q 14 8 0 18 M394 236 q 26 16 0 36 M224 246 q -14 8 0 18 M206 236 q -26 16 0 36" fill="none" stroke="#ffc94d" stroke-width="5" stroke-linecap="round"/>
          </g>
          <path d="M248 300 C 212 300 208 356 240 370 C 258 378 272 364 266 346 C 262 334 250 332 250 320 C 250 310 258 304 248 300 Z" fill="#35619f" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <ellipse cx="446" cy="214" rx="9" ry="10" fill="${O}"/><circle cx="449" cy="211" r="3" fill="#fff"/>
          <path d="M428 188 q 18 -10 36 -2" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
          <path d="M486 372 q 8 2 12 -4" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
          <g data-part="fade" style="opacity:${fade0}">
            <circle cx="${LX}" cy="${LY}" r="${LR + 24}" fill="#0a1838" opacity=".28"/>
            <g data-part="rays">
              <circle cx="${LX}" cy="${LY}" r="${LR}" fill="none" stroke="#7fd4ff" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>
              ${arrows}${notes}
            </g>
          </g>
        </svg>`
      };
    }
    if (variant === 'song') {
      const W = 900, H = 290, Y = 100, BH = 124;
      const parts = [['verse', 160, 0], ['chorus', 120, 1], ['verse', 160, 0], ['chorus', 120, 2], ['bridge', 120, 3], ['chorus', 120, 1]];
      let x = 20, rest = '', hot = '', pick = null;
      for (const [nm, w, k] of parts) {
        const fill = k === 0 ? '#2f5bb0' : k === 3 ? '#2a8f8a' : '#d9a441';
        const blk = `<rect x="${x}" y="${Y}" width="${w}" height="${BH}" rx="18" fill="${fill}" stroke="${O}" stroke-width="5"/>
          <text x="${x + w / 2}" y="${Y + BH / 2 + 12}" text-anchor="middle" font-size="33" font-weight="800" font-family="Inter, Arial, sans-serif" fill="#f4f7ff" stroke="${O}" stroke-width="6" paint-order="stroke">${nm}</text>`;
        if (k === 2) { hot += blk; pick = [x, w]; } else rest += blk;
        x += w + 12;
      }
      const [px, pw] = pick, cx = px + pw / 2, rx = pw / 2 + 14, ry = BH / 2 + 34, cy = Y + BH / 2;
      const loop = `M${cx + 10} ${cy - ry} A ${rx} ${ry} 0 1 1 ${cx - 24} ${cy - ry + 1}`;
      return {
        w: W, h: H, anchor: 'center', pivots: {},
        bristle: [{ part: 'rest', op: [1, 0.35] }],
        svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
          <line x1="20" y1="${Y + BH + 20}" x2="${W - 20}" y2="${Y + BH + 20}" stroke="#7fa6e0" stroke-width="4" stroke-dasharray="6 10" stroke-linecap="round" opacity=".6"/>
          <g data-part="rest">${rest}</g>${hot}
          <g data-part="trail" stroke-dashoffset="1"><path d="${loop}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#7fd4ff" stroke-width="8" stroke-linecap="butt"/></g>
          <g data-part="glow"><path d="M-14 -12 L 4 0 L -14 12" transform="translate(${cx + 12} ${cy - ry}) rotate(0)" fill="none" stroke="#7fd4ff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" style="opacity:0"/></g>
        </svg>`
      };
    }
    if (variant === 'gap') {
      const W = 900, H = 300, X0 = 40, X1 = 860, N = 56, MID = 140, g0 = 22, g1 = 34;
      const dx = (X1 - X0) / (N - 1);
      const hgt = i => 26 + 80 * Math.abs(Math.sin(i * 0.9) * 0.6 + Math.sin(i * 0.37 + 1) * 0.4);
      let bars = '', ghost = '';
      for (let i = 0; i < N; i++) {
        const xx = (X0 + i * dx).toFixed(1), h = hgt(i).toFixed(1);
        if (i >= g0 && i <= g1) ghost += `<line x1="${xx}" y1="${MID - h}" x2="${xx}" y2="${MID + +h}" stroke="#ffc94d" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 7"/>`;
        else bars += `<line x1="${xx}" y1="${MID - h}" x2="${xx}" y2="${MID + +h}" stroke="#6aa8ff" stroke-width="8" stroke-linecap="round"/>`;
      }
      const gx0 = X0 + (g0 - 0.6) * dx, gx1 = X0 + (g1 + 0.6) * dx, gm = (gx0 + gx1) / 2;
      return {
        w: W, h: H, anchor: 'center', pivots: {},
        bristle: [{ part: 'ghost', op: [0, 1] }, { part: 'mute', op: [1, 0] }],
        svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
          <rect x="${gx0.toFixed(1)}" y="${MID - 118}" width="${(gx1 - gx0).toFixed(1)}" height="236" rx="20" fill="#0a1838" fill-opacity=".35" stroke="#7fa6e0" stroke-width="4" stroke-dasharray="12 10"/>
          ${bars}
          <g data-part="mute"><g transform="translate(${gm.toFixed(1)} ${MID})">
            <path d="M-40 -16 H -22 L 0 -38 V 38 L -22 16 H -40 Z" fill="#7fa6e0" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <path d="M14 -16 L 42 16 M42 -16 L 14 16" stroke="#ff7a7a" stroke-width="8" stroke-linecap="round"/></g></g>
          <g data-part="ghost" style="opacity:0">${ghost}</g>
          <line x1="${X0}" y1="${H - 22}" x2="${X1}" y2="${H - 22}" stroke="#1d3a72" stroke-width="10" stroke-linecap="round"/>
          <g data-part="trail" stroke-dashoffset="1"><path d="M${X0} ${H - 22} H ${X1}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#ffc94d" stroke-width="10" stroke-linecap="butt"/></g>
        </svg>`
      };
    }
    // gum: a stick of chewing gum, half unwrapped
    const W = 300, H = 150;
    return {
      w: W, h: H, anchor: 'center', pivots: {},
      svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
        <g transform="rotate(-12 150 75)">
          <rect x="40" y="40" width="230" height="74" rx="16" fill="#ff8fab" stroke="${O}" stroke-width="5"/>
          <path d="M60 56 H 250" stroke="#ffd0dc" stroke-width="7" stroke-linecap="round" opacity=".8"/>
          <path d="M26 34 H 150 L 162 46 L 150 58 L 162 70 L 150 82 L 162 94 L 150 106 L 162 118 L 150 122 H 26 Z" fill="#cfdcf2" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M44 50 V 108 M70 50 V 108" stroke="#9fb3d8" stroke-width="4" stroke-linecap="round"/>
          <rect x="84" y="62" width="44" height="32" rx="8" fill="#ff8fab" stroke="${O}" stroke-width="4"/>
        </g></svg>`
    };
  }


  // statue (Statue of Liberty on its pedestal, 320 × 720): the copper skin blends from shiny copper to green patina with
  // `tint: 0..1 | {from?, to, at, dur} | [...]` (start `tintFrom`, default 0); part `shine` = sparkles of new copper, fading as it greens
  function statue(variant) {
    const C = { body: ['#c97a3e', '#6fc3a5'], shade: ['#9a5425', '#3f9580'], light: ['#eea566', '#a4e2cb'] };
    const tf = (k, extra = '') => `fill="${C[k][0]}" data-c0="${C[k][0]}" data-c1="${C[k][1]}" ${extra}`;
    const ts = k => `stroke="${C[k][0]}" data-c0="${C[k][0]}" data-c1="${C[k][1]}" data-tint="stroke"`;
    const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round"`;
    const spikes = [-75, -50, -25, 0, 25, 50, 75].map(a => { const r = a * Math.PI / 180, cx = 163, cy = 216;
      const pt = (rad, off) => { const b = r + off; return `${(cx + rad * Math.sin(b)).toFixed(1)} ${(cy - rad * Math.cos(b)).toFixed(1)}`; };
      return `<path d="M${pt(24, -0.2)} L ${pt(54, 0)} L ${pt(24, 0.2)} Z" ${tf('light')} ${st}/>`; }).join('');
    const star = (x, y, s) => `<path d="M0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" transform="translate(${x} ${y}) scale(${s})" fill="#fff6d8" style="opacity:0"/>`;
    return {
      w: 320, h: 720, pivots: {}, tint: true,
      svg: `<svg viewBox="0 0 320 720" width="320" height="720" overflow="visible">
        <rect x="50" y="690" width="220" height="30" rx="4" fill="#6f80a8" ${st}/>
        <path d="M70 690 L 78 548 L 242 548 L 250 690 Z" fill="#8fa0c4" ${st}/>
        <rect x="104" y="588" width="22" height="50" rx="10" fill="#5a6b94"/><rect x="149" y="588" width="22" height="50" rx="10" fill="#5a6b94"/><rect x="194" y="588" width="22" height="50" rx="10" fill="#5a6b94"/>
        <rect x="60" y="532" width="200" height="18" rx="4" fill="#a9b8d8" ${st}/>
        <rect x="96" y="508" width="128" height="26" rx="3" fill="#8fa0c4" ${st}/>
        <path d="M192 266 C 214 280 224 312 222 342 L 204 344 C 204 318 198 298 184 286 Z" ${tf('body')} ${st}/>
        <path d="M126 262 C 118 340 106 430 96 508 L 224 508 C 216 430 206 340 196 262 C 176 252 146 252 126 262 Z" ${tf('body')} ${st}/>
        <path d="M140 304 C 136 380 128 450 122 504 M162 296 C 162 380 160 450 158 504 M186 304 C 190 380 196 450 202 504" fill="none" ${ts('shade')} stroke-width="5" stroke-linecap="round"/>
        <path d="M124 270 C 152 300 190 334 212 372 L 200 392 C 176 352 146 324 120 304 Z" ${tf('light')} ${st}/>
        <rect x="198" y="306" width="46" height="86" rx="5" transform="rotate(-12 221 349)" ${tf('light')} ${st}/>
        <path d="M208 330 l 26 -5 M210 346 l 26 -5 M212 362 l 20 -4" fill="none" ${ts('shade')} stroke-width="4" stroke-linecap="round" transform="rotate(-12 221 349)"/>
        <path d="M124 274 C 116 230 112 170 110 124 L 134 122 C 138 170 144 230 148 268 Z" ${tf('body')} ${st}/>
        <path d="M118 236 q 12 -4 24 0 M116 210 q 12 -4 24 0" fill="none" ${ts('shade')} stroke-width="4" stroke-linecap="round"/>
        <rect x="113" y="70" width="16" height="54" rx="4" ${tf('shade')} ${st}/>
        <circle cx="121" cy="122" r="12" ${tf('body')} ${st}/>
        <path d="M98 74 L 144 74 L 135 56 L 107 56 Z" ${tf('body')} ${st}/>
        <g data-flick="121 56"><path d="M106 56 C 96 40 106 24 116 12 C 118 26 124 26 125 14 C 134 26 142 42 136 56 Z" fill="#ffc94d" ${st}/>
          <path d="M113 54 C 108 44 114 36 120 30 C 122 38 126 40 128 34 C 132 42 132 50 129 54 Z" fill="#fff1b3"/></g>
        <rect x="152" y="234" width="22" height="26" ${tf('shade')} ${st}/>
        ${spikes}
        <ellipse cx="163" cy="218" rx="21" ry="24" ${tf('body')} ${st}/>
        <path d="M142 206 q 21 -10 42 0" fill="none" ${ts('shade')} stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="155" cy="219" rx="3" ry="3.5" fill="${O}"/><ellipse cx="171" cy="219" rx="3" ry="3.5" fill="${O}"/>
        <path d="M157 231 q 6 3 12 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
        <g data-part="shine">${star(140, 340, 1)}${star(192, 430, 0.8)}${star(122, 176, 0.9)}${star(214, 318, 0.7)}${star(150, 470, 0.75)}${star(178, 278, 0.85)}${star(163, 196, 0.6)}</g>
      </svg>`
    };
  }
  // playing cards (shuffling, 52!): default `deck` = a stack of card backs (560 × 330) that riffle-shuffles with `shuffle`;
  // `fan` = 7 face-up cards fanned out (b0 … b6 → `build` deals them), `row` = 5 card slots with the number of choices above
  // (52 × 51 × 50 × 49 × 48 × …, b0 … b5), `traces` = 10 cards spread out, the hearts A–6 still in order (`glow` = gold frames)
  function cards(variant) {
    const st = `stroke="${O}" stroke-width="4"`, RED = '#ff5f7a', INK = '#13213f';
    const SUIT = {
      h: '<path d="M0 12 C -18 -2 -16 -16 -8 -16 C -3 -16 0 -12 0 -9 C 0 -12 3 -16 8 -16 C 16 -16 18 -2 0 12 Z"/>',
      d: '<path d="M0 -16 L 12 0 L 0 16 L -12 0 Z"/>',
      s: '<path d="M0 -16 C 18 -2 16 9 8 9 C 3 9 1 6 0 4 C -1 6 -3 9 -8 9 C -16 9 -18 -2 0 -16 Z M0 2 L 5 15 L -5 15 Z"/>',
      c: '<circle cx="0" cy="-8" r="7"/><circle cx="-8" cy="3" r="7"/><circle cx="8" cy="3" r="7"/><path d="M0 0 L 5 15 L -5 15 Z"/>',
    };
    const suit = (s, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${'hd'.includes(s) ? RED : INK}">${SUIT[s]}</g>`;
    const back = (w = 120, h = 170) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="#2f5fb8" ${st}/>
      <rect x="${-w / 2 + 10}" y="${-h / 2 + 10}" width="${w - 20}" height="${h - 20}" rx="7" fill="none" stroke="#8fb8ff" stroke-width="3"/>
      <path d="M0 ${-h / 2 + 24} L ${w / 2 - 22} 0 L 0 ${h / 2 - 24} L ${-w / 2 + 22} 0 Z" fill="#4f8ff7" stroke="#8fb8ff" stroke-width="2"/><circle r="9" fill="#ffc94d"/>`;
    const face = (code, w = 120, h = 170) => {
      const r = code.slice(0, -1), s = code.slice(-1), col = 'hd'.includes(s) ? RED : INK;
      return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="#f4f8ff" ${st}/>
        <text x="${-w / 2 + 22}" y="${-h / 2 + 36}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="${r.length > 1 ? 25 : 31}" fill="${col}">${r}</text>
        ${suit(s, -w / 2 + 22, -h / 2 + 58, 0.75)}${suit(s, 6, 16, 1.9)}`;
    };
    const num = (x, y, txt, size = 54) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="${size}" fill="#ffc94d" stroke="${O}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
    if (variant === 'fan') {
      const cs = ['7h', 'Ks', '2d', 'Jc', 'As', '9h', '4d'];
      return {
        w: 560, h: 330, pivots: {},
        svg: `<svg viewBox="0 0 560 330" width="560" height="330" overflow="visible">
          ${cs.map((c, i) => `<g data-part="b${i}"><g transform="rotate(${-36 + 12 * i} 280 380) translate(280 170)">${face(c)}</g></g>`).join('')}</svg>`,
      };
    }
    if (variant === 'row') {
      const cs = ['Qh', '3s', '8d', 'Kc', '5h'], xs = [90, 240, 390, 540, 690];
      return {
        w: 880, h: 300, pivots: {},
        svg: `<svg viewBox="0 0 880 300" width="880" height="300" overflow="visible">
          ${xs.map(x => `<rect x="${x - 55}" y="${212 - 78}" width="110" height="156" rx="11" fill="none" stroke="#8fb8ff" stroke-width="3" stroke-dasharray="10 8" opacity="0.55"/>`).join('')}
          ${cs.map((c, i) => `<g data-part="b${i}">${i ? num(xs[i] - 75, 70, '×', 46) : ''}${num(xs[i], 72, 52 - i)}<g transform="translate(${xs[i]} 212) scale(0.92)">${face(c)}</g></g>`).join('')}
          <g data-part="b5">${num(765, 70, '×', 46)}${num(828, 72, '…')}${num(800, 228, '…', 80)}</g></svg>`,
      };
    }
    if (variant === 'traces') {
      const cs = ['Ah', '7s', '2h', '3h', 'Jc', '4h', '9d', '5h', 'Ks', '6h'];
      const x = i => 90 + 80 * i, hearts = cs.map((c, i) => [c, i]).filter(([c]) => c.endsWith('h'));
      return {
        w: 900, h: 260, pivots: {},
        svg: `<svg viewBox="0 0 900 260" width="900" height="260" overflow="visible">
          ${cs.map((c, i) => `<g transform="translate(${x(i)} 140)">${face(c)}</g>`).join('')}
          <g data-part="glow">${hearts.map(([c, i]) => `<rect x="${x(i) - 64}" y="51" width="${i === cs.length - 1 ? 128 : 86}" height="178" rx="14" fill="none" stroke="#ffc94d" stroke-width="7" style="opacity:0"/>`).join('')}</g></svg>`,
      };
    }
    // deck: 16 cards drawn around 0/0 – player.js places them (stack, two piles, riffle); one face-up ace shows the order changing
    return {
      w: 560, h: 330, pivots: {}, shuffle: { cx: 280, cy: 240, dx: 165, gap: 3.4 },
      svg: `<svg viewBox="0 0 560 330" width="560" height="330" overflow="visible">
        <g data-part="shuffle">${Array.from({ length: 16 }, (_, i) => `<g transform="translate(280 ${240 - 3.4 * i})">${i === 6 ? face('Ah') : back()}</g>`).join('')}</g></svg>`,
    };
  }

  // suspension bridge like the Golden Gate (900 × 420, foot = bottom of the piers, deck top at 292): `orange` (default,
  // International Orange), `grey` (steel grey – with `tint` it turns orange), `navy` (black-and-yellow stripes); parts b0 = piers +
  // towers, b1 = main cable, b2 = deck + hangers (→ `build`). `fog` (1400 × 300, centre anchor) = see-through fog bank, move with `moves`;
  // `haze` = the same, almost opaque – put it behind a bridge (low `z`) as a fog wall: grey steel vanishes, orange stands out
  function bridge(variant) {
    const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round"`;
    if (variant === 'fog' || variant === 'haze') {
      const id = 'fog' + (++n), dense = variant === 'haze';
      const blobs = [[160, 170, 210, 70], [420, 140, 260, 88], [700, 172, 250, 78], [980, 136, 270, 90], [1240, 168, 200, 72],
        [300, 210, 240, 60], [850, 214, 300, 62], [1120, 220, 220, 56], [560, 96, 200, 50], [1000, 92, 180, 46]];
      return {
        w: 1400, h: 300, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 1400 300" width="1400" height="300" overflow="visible">
          <defs><filter id="${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="14"/></filter></defs>
          <g filter="url(#${id})" fill="#c9d6ec">${blobs.map(([x, y, rx, ry], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill-opacity="${((dense ? 0.78 : 0.22) + (i % 3) * 0.06).toFixed(2)}"/>`).join('')}</g>
        </svg>`
      };
    }
    const ORANGE = { body: '#c8442c', shade: '#93301f', light: '#e8714a' };
    const GREY = { body: '#7d8899', shade: '#59647a', light: '#a6b0c0' };
    const navy = variant === 'navy', C0 = variant === 'grey' ? GREY : ORANGE;
    const tf = k => `fill="${C0[k]}" data-c0="${C0[k]}" data-c1="${ORANGE[k]}"`;
    const ts = k => `stroke="${C0[k]}" data-c0="${C0[k]}" data-c1="${ORANGE[k]}" data-tint="stroke"`;
    const BLK = '#1b1f2a', YEL = '#ffc94d';
    // main cable: side spans P0→P1→P2 quadratic, main span x linear (y = 48 + 844 t(1-t))
    const q = (p0, p1, p2, t) => [(1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]];
    const cablePath = 'M10 292 Q 170 236 250 48 Q 450 470 650 48 Q 730 236 890 292';
    let hang = '';
    for (let x = 275; x <= 625; x += 25) { const t = (x - 250) / 400, y = 48 + 844 * t * (1 - t); hang += `M${x} ${y.toFixed(1)} L ${x} 292 `; }
    for (const t of [0.18, 0.34, 0.5, 0.64, 0.77, 0.88]) {
      const [xl, yl] = q([10, 292], [170, 236], [250, 48], t), [xr, yr] = q([650, 48], [730, 236], [890, 292], 1 - t);
      hang += `M${xl.toFixed(1)} ${yl.toFixed(1)} L ${xl.toFixed(1)} 292 M${xr.toFixed(1)} ${yr.toFixed(1)} L ${xr.toFixed(1)} 292 `;
    }
    const legs = tx => {
      if (navy) {
        let s = '';
        for (const lx of [tx - 34, tx + 14]) for (let y = 44, i = 0; y < 330; y += 26, i++)
          s += `<rect x="${lx}" y="${y}" width="20" height="${Math.min(26, 330 - y)}" fill="${i % 2 ? BLK : YEL}"/>`;
        return s + `<rect x="${tx - 34}" y="44" width="20" height="286" fill="none" ${st}/><rect x="${tx + 14}" y="44" width="20" height="286" fill="none" ${st}/>`;
      }
      return `<rect x="${tx - 34}" y="44" width="20" height="286" ${tf('body')} ${st}/><rect x="${tx + 14}" y="44" width="20" height="286" ${tf('body')} ${st}/>
        <rect x="${tx - 20}" y="50" width="5" height="276" ${tf('shade')}/><rect x="${tx + 28}" y="50" width="5" height="276" ${tf('shade')}/>`;
    };
    const braces = tx => [[58, 16], [128, 13], [198, 12], [262, 10]].map(([y, hh], i) =>
      `<rect x="${tx - 16}" y="${y}" width="32" height="${hh}" ${navy ? `fill="${i % 2 ? YEL : BLK}"` : tf(i ? 'body' : 'light')} ${st}/>`).join('');
    const tower = tx => `<rect x="${tx - 48}" y="328" width="96" height="92" rx="6" fill="#8fa0c4" ${st}/>
      <rect x="${tx - 40}" y="336" width="80" height="10" fill="#a9b8d8"/>
      ${legs(tx)}${braces(tx)}
      <rect x="${tx - 40}" y="36" width="80" height="12" rx="3" ${navy ? `fill="${BLK}"` : tf('light')} ${st}/>`;
    let deckStripes = '';
    if (navy) for (let x = 0, i = 0; x < 900; x += 45, i++) deckStripes += `<rect x="${x}" y="292" width="45" height="22" fill="${i % 2 ? BLK : YEL}"/>`;
    let truss = 'M0 314 ';
    for (let x = 0; x < 900; x += 30) truss += `L ${x + 15} 296 L ${x + 30} 314 `;
    const cableCol = navy ? `stroke="${BLK}"` : ts('body');
    return {
      w: 900, h: 420, pivots: {}, tint: !navy,
      svg: `<svg viewBox="0 0 900 420" width="900" height="420" overflow="visible">
        <rect x="-6" y="300" width="22" height="120" fill="#8fa0c4" ${st}/><rect x="884" y="300" width="22" height="120" fill="#8fa0c4" ${st}/>
        <g data-part="b0">${tower(250)}${tower(650)}</g>
        <g data-part="b1"><path d="${cablePath}" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/>
          <path d="${cablePath}" fill="none" ${cableCol} stroke-width="5" stroke-linecap="round"/></g>
        <g data-part="b2"><path d="${hang}" fill="none" ${navy ? `stroke="${BLK}"` : ts('shade')} stroke-width="2.5"/>
          ${navy ? deckStripes + `<rect x="0" y="292" width="900" height="22" fill="none" ${st}/>`
            : `<rect x="0" y="292" width="900" height="22" ${tf('body')} ${st}/><path d="${truss}" fill="none" ${ts('shade')} stroke-width="3"/>`}
          <rect x="0" y="286" width="900" height="7" rx="2" fill="${navy ? BLK : '#3b4560'}" ${st}/></g>
      </svg>`
    };
  }

  // Great Wall of China. `hills` (default, 1000 × 460, foot = bottom) = the wall winds over layered hills with watchtowers;
  // parts b0 = hills, b1 = wall, b2 = towers (→ `build`); with `tint: {at, to: 1, dur}` the light stone wall blends into the
  // colour of the hills (camouflage). `orbit` (700 × 700, centre anchor) = view through a round space-station window down onto
  // khaki land with a river – the wall is a hair-thin line in almost the same colour; `trail: {at, dur}` traces it in gold,
  // `bristle: {at, dur}` = zoom lens: the land inside the window zooms in ×2.6 on a stretch of the wall (window stays).
  // `iss` (480 × 230, centre anchor) = space station with gold solar wings (float with `moves`, `shadow: false`)
  function greatwall(variant) {
    const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round"`;
    const smooth = (pts, k = 0.18) => {
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ` C ${(p1[0] + (p2[0] - p0[0]) * k).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) * k).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) * k).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) * k).toFixed(1)}, ${p2[0]} ${p2[1]}`;
      }
      return d;
    };
    if (variant === 'iss') {
      const wing = (x, y) => `<rect x="${x}" y="${y}" width="74" height="62" fill="#d9a441" ${st}/>
        <path d="M${x + 18.5} ${y} V ${y + 62} M${x + 37} ${y} V ${y + 62} M${x + 55.5} ${y} V ${y + 62} M${x} ${y + 31} H ${x + 74}" stroke="#9c6f1f" stroke-width="2.5"/>`;
      return {
        w: 480, h: 230, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 480 230" width="480" height="230" overflow="visible">
          ${wing(20, 22)}${wing(20, 146)}${wing(386, 22)}${wing(386, 146)}
          <path d="M57 84 V 146 M423 84 V 146" stroke="${O}" stroke-width="9"/><path d="M57 84 V 146 M423 84 V 146" stroke="#b9c4d8" stroke-width="4"/>
          <rect x="40" y="106" width="400" height="18" rx="4" fill="#b9c4d8" ${st}/>
          <path d="M60 115 h 360" stroke="#7d8aa6" stroke-width="3" stroke-dasharray="10 8"/>
          <rect x="176" y="64" width="38" height="102" rx="12" fill="#eef3fb" ${st}/>
          <rect x="266" y="64" width="38" height="102" rx="12" fill="#eef3fb" ${st}/>
          <rect x="196" y="92" width="88" height="46" rx="16" fill="#f7faff" ${st}/>
          <circle cx="240" cy="115" r="9" fill="#8fd3ff" ${st}/>
          <rect x="146" y="124" width="30" height="64" rx="3" fill="#e6ecf6" ${st}/><rect x="304" y="42" width="30" height="64" rx="3" fill="#e6ecf6" ${st}/>
        </svg>`
      };
    }
    if (variant === 'section') {
      // end view (cross-section) of the wall: walkway between two parapets, top 248 wide = ≈ 6 m; walkway surface 306 above the foot;
      // part `glow` = golden width arrow over the walkway
      const brick = [170, 220, 270, 320, 370].map(y => `M${140 - (y - 120) * 0.13} ${y} H ${460 + (y - 120) * 0.13}`).join(' ');
      return {
        w: 600, h: 420, pivots: {},
        svg: `<svg viewBox="0 0 600 420" width="600" height="420" overflow="visible">
          <path d="M100 420 L 150 114 L 450 114 L 500 420 Z" fill="#cdbf9e" ${st}/>
          <path d="${brick}" stroke="#a8996f" stroke-width="3"/>
          <path d="M150 114 v -46 h 12 v 16 h 12 v -16 h 12 v 46 Z M450 114 v -46 h -12 v 16 h -12 v -16 h -12 v 46 Z" fill="#ddd3bb" ${st}/>
          <rect x="186" y="106" width="228" height="10" fill="#a8996f" ${st}/>
          <g data-part="glow"><g><path d="M190 52 H 410 M190 38 v 28 M410 38 v 28" stroke="${O}" stroke-width="12" stroke-linecap="round"/>
            <path d="M190 52 H 410 M190 38 v 28 M410 38 v 28" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/></g></g>
        </svg>`
      };
    }
    if (variant === 'orbit') {
      const id = 'gw' + (++n), R = 318;
      const land = '#8b7d58', dark = '#76694a', lite = '#9d8f68', wallC = '#968862';
      const patches = [[190, 210, 120, 80, dark], [470, 180, 140, 90, lite], [260, 470, 150, 96, lite], [520, 470, 110, 120, dark],
        [360, 330, 90, 60, dark], [120, 380, 80, 110, lite], [600, 320, 70, 90, lite], [380, 600, 160, 60, dark], [330, 110, 120, 50, dark]]
        .map(([x, y, rx, ry, c], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${(i * 37) % 80 - 40} ${x} ${y})" fill="${c}" opacity=".85"/>`).join('');
      let ridges = '';
      for (let i = 0; i < 9; i++) { const y0 = 70 + i * 70; ridges += `<path d="M20 ${y0} q 80 ${i % 2 ? -26 : 22} 160 ${(i % 3) * 8} t 160 ${i % 2 ? 10 : -14} t 160 0 t 180 ${i % 2 ? -8 : 12}" fill="none" stroke="#6f6345" stroke-width="3" opacity=".45"/>`; }
      const river = smooth([[30, 560], [150, 520], [250, 560], [360, 520], [440, 420], [560, 380], [690, 300]], 0.2);
      const wall = smooth([[40, 300], [120, 260], [200, 300], [280, 250], [340, 280], [420, 230], [500, 260], [580, 210], [680, 240]], 0.22);
      return {
        w: 700, h: 700, anchor: 'center', pivots: {},
        bristle: [{ part: 'zoom', pivot: [420, 230], shift: [[0, 0], [-70, 120]], scale: [[1, 1], [2.6, 2.6]] }],
        svg: `<svg viewBox="0 0 700 700" width="700" height="700" overflow="visible">
          <defs><clipPath id="${id}"><circle cx="350" cy="350" r="${R}"/></clipPath></defs>
          <g clip-path="url(#${id})"><g data-part="zoom">
            <rect x="-200" y="-200" width="1100" height="1100" fill="${land}"/>${patches}${ridges}
            <path d="${river}" fill="none" stroke="#5d7690" stroke-width="9" stroke-linecap="round"/>
            <path d="${wall}" fill="none" stroke="${wallC}" stroke-width="1.6" stroke-linecap="round"/>
            <path data-part="trail" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="${wall}" fill="none" stroke="#ffc94d" stroke-width="5" stroke-linecap="round"/></g>
            <circle cx="350" cy="350" r="${R}" fill="none" stroke="#ffffff" stroke-width="40" opacity=".05"/>
          </g>
          <circle cx="350" cy="350" r="${R + 16}" fill="none" stroke="${O}" stroke-width="44"/>
          <circle cx="350" cy="350" r="${R + 16}" fill="none" stroke="#3b4560" stroke-width="32"/>
          ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(350 + (R + 16) * Math.cos(a)).toFixed(1)}" cy="${(350 + (R + 16) * Math.sin(a)).toFixed(1)}" r="5" fill="#7d8aa6"/>`; }).join('')}
          <path d="M${350 - R * 0.62} ${350 - R * 0.55} q 60 -70 150 -86" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".18"/>
        </svg>`
      };
    }
    // hills: far ridge (bluish), middle ridge, front ridge; wall runs on the crests
    const far = [[0, 210], [110, 150], [220, 190], [330, 120], [450, 175], [560, 110], [690, 160], [800, 100], [910, 150], [1000, 130]];
    const mid = [[0, 290], [130, 250], [250, 285], [380, 215], [500, 250], [620, 200], [740, 235], [860, 185], [1000, 220]];
    const front = [[0, 360], [120, 320], [240, 345], [360, 290], [470, 330], [580, 300], [700, 350], [820, 330], [1000, 370]];
    const fill = (pts, c) => `<path d="${smooth(pts)} L 1000 460 L 0 460 Z" fill="${c}" ${st}/>`;
    const STONE = { body: '#ddd3bb', shade: '#b9ad90', line: O }, HILL = { body: '#8e8160', shade: '#7c6f51', line: '#6f6347' };
    const tf = k => `fill="${STONE[k]}" data-c0="${STONE[k]}" data-c1="${HILL[k]}"`;
    const ts = k => `stroke="${STONE[k]}" data-c0="${STONE[k]}" data-c1="${HILL[k]}" data-tint="stroke"`;
    const up = (pts, dy) => pts.map(([x, y]) => [x, y - dy]);
    const wFront = smooth(up(front, 6)), wMid = smooth(up(mid.slice(3), 4));
    const towerAt = (pts, i, s) => { const [x, y] = pts[i]; return `<g transform="translate(${x} ${y - 6}) scale(${s})" stroke-width="4" stroke-linejoin="round" ${ts('line')}>
        <rect x="-20" y="-44" width="40" height="40" ${tf('body')}/>
        <path d="M-20 -44 v -9 h 8 v 9 m 8 0 v -9 h 8 v 9 m 8 0 v -9 h 8 v 9" ${tf('body')}/>
        <rect x="-6" y="-32" width="12" height="16" rx="6" ${tf('shade')} stroke="none"/></g>`; };
    return {
      w: 1000, h: 460, pivots: {}, tint: true,
      svg: `<svg viewBox="0 0 1000 460" width="1000" height="460" overflow="visible">
        <g data-part="b0">${fill(far, '#5d6a86')}${fill(mid, '#7d7458')}${fill(front, '#8e8160')}
          <path d="M60 420 q 40 -14 90 -2 M640 430 q 50 -16 110 0 M330 400 q 30 -10 70 0" fill="none" stroke="#7c6f51" stroke-width="5" stroke-linecap="round"/></g>
        <g data-part="b1">
          <path d="${wMid}" fill="none" stroke-width="14" stroke-linecap="round" ${ts('line')}/>
          <path d="${wMid}" fill="none" stroke-width="8" stroke-linecap="round" ${ts('body')}/>
          <path d="${wFront}" fill="none" stroke-width="26" stroke-linecap="round" ${ts('line')}/>
          <path d="${wFront}" fill="none" stroke-width="18" stroke-linecap="round" ${ts('body')}/>
          <path d="${smooth(up(front, 19))}" fill="none" stroke-width="8" stroke-dasharray="9 8" ${ts('shade')}/>
        </g>
        <g data-part="b2">${towerAt(up(front, 6), 1, 1)}${towerAt(up(front, 6), 3, 1)}${towerAt(up(front, 6), 5, 1)}${towerAt(up(front, 6), 7, 0.9)}
          ${towerAt(up(mid, 4), 5, 0.55)}${towerAt(up(mid, 4), 7, 0.5)}</g>
      </svg>`
    };
  }
  /* ---------- firework: a shell rises and bursts into coloured sparks (+ a friendly atom: why each metal has its own colour) ---------- */
  // `firework` (Mitte-Anker = burst centre, 600 × 600): variant = colour `red` (strontium), `green` (barium), `yellow` (sodium),
  //   `blue` (copper), `orange`, `purple`, `white`, `gold`. `burst: <time> | {at, rise?, life?} | [...]` = the shell climbs `rise`
  //   SVG px (default 420) with a glowing trail for 0.8 s, then bursts: sparks fly out, droop, twinkle and fade after `life` s
  //   (default 2.4; a long life keeps it up for labels). `tint: {at, to: 1, dur}` = the sparks wash out to white (blue gets too hot).
  //   Variant `atom` (Mitte-Anker, 460 × 460): friendly nucleus with a face and two dashed electron shells; `bristle: {at, dur, until}` =
  //   the electron (upper right, inner shell) jumps to the outer shell (heat) and falls back at `until` – the light = fx beam from there.
  function firework(variant) {
    const C = { red: '#ff4d5e', green: '#3ee08a', yellow: '#ffd23f', blue: '#3d7bff', orange: '#ff9a3c', purple: '#b36bff', white: '#f2f6ff', gold: '#ffc94d' };
    if (variant === 'atom') {
      const n = '#ff8a7a', e0 = [314.9, 145.1];
      const face = (cx, cy, s, fill) => {
        const e = 7.5 * s, p = 4.6 * s, dx = 12 * s;
        return `<circle cx="${cx - dx}" cy="${cy}" r="${e}" fill="#fff" stroke="${O}" stroke-width="${3 * s}"/>
          <circle cx="${cx + dx}" cy="${cy}" r="${e}" fill="#fff" stroke="${O}" stroke-width="${3 * s}"/>
          <circle cx="${cx - dx + 1.5 * s}" cy="${cy + 1 * s}" r="${p}" fill="${O}"/><circle cx="${cx + dx + 1.5 * s}" cy="${cy + 1 * s}" r="${p}" fill="${O}"/>
          <circle cx="${cx - dx + 3 * s}" cy="${cy - 1.6 * s}" r="${1.8 * s}" fill="#fff"/><circle cx="${cx + dx + 3 * s}" cy="${cy - 1.6 * s}" r="${1.8 * s}" fill="#fff"/>
          <path d="M${cx - 7 * s} ${cy + 13 * s} q ${7 * s} ${7 * s} ${14 * s} 0" fill="none" stroke="${O}" stroke-width="${3.2 * s}" stroke-linecap="round"/>
          <circle cx="${cx - 21 * s}" cy="${cy + 11 * s}" r="${5 * s}" fill="#ff5f7e" opacity=".45"/><circle cx="${cx + 21 * s}" cy="${cy + 11 * s}" r="${5 * s}" fill="#ff5f7e" opacity=".45"/>
          <g data-part="lid" style="display:none"><circle cx="${cx - dx}" cy="${cy}" r="${e + 1}" fill="${fill}"/><circle cx="${cx + dx}" cy="${cy}" r="${e + 1}" fill="${fill}"/>
            <path d="M${cx - dx - e} ${cy + 1} q ${e} ${5 * s} ${2 * e} 0 M${cx + dx - e} ${cy + 1} q ${e} ${5 * s} ${2 * e} 0" fill="none" stroke="${O}" stroke-width="${2.6 * s}" stroke-linecap="round"/></g>`;
      };
      const el = (x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="#7cc4ff" opacity=".25"/><circle cx="${x}" cy="${y}" r="15" fill="#9fd6ff" stroke="${O}" stroke-width="4"/>
        <circle cx="${x - 4}" cy="${y - 5}" r="4" fill="#fff" opacity=".8"/>`;
      return { w: 460, h: 460, anchor: 'center', pivots: { body: [230, 230] },
        bristle: [{ part: 'electron', shift: [[0, 0], [56.6, -56.6]] }, { part: 'hot', op: [0, 1] }],
        svg: `<svg viewBox="0 0 460 460" width="460" height="460" overflow="visible">
          <circle cx="230" cy="230" r="200" fill="none" stroke="#7cc4ff" stroke-width="4" stroke-dasharray="10 12" opacity=".4"/>
          <circle cx="230" cy="230" r="120" fill="none" stroke="#7cc4ff" stroke-width="4" stroke-dasharray="10 12" opacity=".7"/>
          <g data-part="hot" style="opacity:0"><circle cx="230" cy="230" r="96" fill="#ffb547" opacity=".22"/></g>
          <g data-part="body"><circle cx="230" cy="230" r="66" fill="${n}" stroke="${O}" stroke-width="5"/>
            <path d="M190 200 q 18 -26 50 -30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/></g>
          ${face(230, 224, 1.3, n)}
          ${el(145.1, 314.9)}${el(30, 230)}
          <g data-part="electron">${el(e0[0], e0[1])}</g>
        </svg>` };
    }
    const c = C[variant] || C.red, wt = '#f4f7ff', tn = (k = 'fill') => `${k}="${c}" data-c0="${c}" data-c1="${wt}"${k === 'stroke' ? ' data-tint="stroke"' : ''}`;
    const spark = (a, k, r, L) => `<g data-a="${a.toFixed(1)}" data-k="${k}" style="opacity:0"><line x1="${-L}" y1="0" x2="0" y2="0" ${tn('stroke')} stroke-width="${(r * 0.8).toFixed(1)}" stroke-linecap="round" opacity=".55"/>
      <circle r="${(r * 2).toFixed(1)}" ${tn()} opacity=".25"/><circle r="${r}" ${tn()}/><circle r="${(r * 0.45).toFixed(1)}" fill="#fff" opacity=".85"/></g>`;
    const sp = [];
    for (let i = 0; i < 30; i++) sp.push(spark(i * 12 + (i % 2) * 4, 1, 8, 52));
    for (let i = 0; i < 18; i++) sp.push(spark(i * 20 + 10, 0.62, 6.5, 34));
    for (let i = 0; i < 8; i++) sp.push(spark(i * 45 + 22, 0.3, 5, 18));
    return { w: 600, h: 600, anchor: 'center', pivots: {}, tint: true, firework: { cx: 300, cy: 300, R: 250 },
      svg: `<svg viewBox="0 0 600 600" width="600" height="600" overflow="visible">
        <g data-part="fwflash" style="opacity:0"><circle cx="300" cy="300" r="120" ${tn()} opacity=".28"/><circle cx="300" cy="300" r="46" fill="#fff" opacity=".7"/></g>
        <line data-part="fwtrail" x1="300" y1="300" x2="300" y2="300" stroke="#ffe3a8" stroke-width="6" stroke-linecap="round" style="opacity:0"/>
        <g data-part="fwshell" style="opacity:0"><circle r="16" fill="#ffe3a8" opacity=".35"/><circle r="8" fill="#fff6d8"/></g>
        <g data-part="fwsparks">${sp.join('')}</g>
      </svg>` };
  }

  // calendar: tear-off wall calendar ('dec31-jan1' = front page DEC 31, back page JAN 1; `bristle` tears the front page off)
  //   and 'row' = the 12 months as tiles (old Roman order: MAR … DEC numbered 1–10; `bristle` = JAN + FEB slide in front, renumbered 1–12)
  function calendar(variant) {
    const v = variant || 'dec31-jan1';
    const NAMES = { jan: 'JANUARY', feb: 'FEBRUARY', mar: 'MARCH', apr: 'APRIL', may: 'MAY', jun: 'JUNE', jul: 'JULY', aug: 'AUGUST', sep: 'SEPTEMBER', oct: 'OCTOBER', nov: 'NOVEMBER', dec: 'DECEMBER' };
    const AB = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const txt = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
    if (v === 'row') {
      const tile = (i, ab) => {
        const x = i * 80 + 5, late = ['sep', 'oct', 'nov', 'dec'].includes(ab), jf = ab === 'jan' || ab === 'feb', spring = ab === 'mar';
        const fill = jf ? '#ffc94d' : late ? '#35c6a8' : spring ? '#3ee08a' : '#3d7bff', tc = jf || spring ? O : '#fff';
        return `<rect x="${x}" y="66" width="72" height="118" rx="14" fill="${fill}" stroke="${O}" stroke-width="4.5"/>
          <rect x="${x + 8}" y="74" width="56" height="10" rx="5" fill="#fff" opacity=".25"/>${txt(x + 36, 136, ab.toUpperCase(), 27, tc)}`;
      };
      const num = (i, n, fill) => txt(i * 80 + 40, 50, n, 42, fill, `stroke="${O}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"`);
      const old = AB.slice(2).map((ab, k) => num(k + 2, k + 1, k >= 6 ? '#ffc94d' : '#9fb4e8')).join('');
      const nw = AB.map((ab, i) => num(i, i + 1, i < 2 ? '#ffc94d' : i >= 8 ? '#ff6b6b' : '#9fb4e8')).join('');
      return { w: 960, h: 200, anchor: 'center', pivots: {},
        bristle: [{ part: 'row', shift: [[-80, 0], [0, 0]] }, { part: 'oldnum', op: [1, 0] }, { part: 'newnum', op: [0, 1] },
          { part: 'jf', shift: [[-40, -70], [0, 0]], op: [0, 1] }],
        svg: `<svg viewBox="0 0 960 200" width="960" height="200" overflow="visible">
          <g data-part="jf">${tile(0, 'jan')}${tile(1, 'feb')}</g>
          <g data-part="row">${AB.slice(2).map((ab, k) => tile(k + 2, ab)).join('')}<g data-part="oldnum">${old}</g></g>
          <g data-part="newnum" style="opacity:0">${nw}</g></svg>` };
    }
    const [f, b] = v.split('-').map(s => { const m = /^([a-z]{3})(\d{0,2})$/.exec(s) || []; return { name: NAMES[m[1]] || 'JANUARY', day: m[2] || '1' }; });
    const page = (p) => {
      const fs = Math.min(46, Math.round(250 / (p.name.length * 0.66)));
      return `<rect x="36" y="46" width="288" height="338" rx="16" fill="#f2f6ff" stroke="${O}" stroke-width="5"/>
        <path d="M36 128 L36 62 Q36 46 52 46 L308 46 Q324 46 324 62 L324 128 Z" fill="#ff5d6c" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        ${txt(180, 104, p.name, fs, '#fff')}
        ${txt(180, 318, p.day, 170, O)}
        <path d="M70 352 L290 352" stroke="#c8d3ee" stroke-width="5" stroke-linecap="round"/>`;
    };
    const rings = [86, 140, 220, 274].map(x => `<rect x="${x - 7}" y="22" width="14" height="44" rx="7" fill="#c8d3ee" stroke="${O}" stroke-width="4"/>`).join('');
    return { w: 360, h: 420, anchor: 'center', pivots: {},
      bristle: [{ part: 'page', pivot: [324, 56], rot: [0, 32], shift: [[0, 0], [110, 360]], op: [1, 0] }],
      svg: `<svg viewBox="0 0 360 420" width="360" height="420" overflow="visible">
        <rect x="22" y="32" width="316" height="372" rx="22" fill="#24407a" stroke="${O}" stroke-width="5"/>
        ${page(b || f)}<g data-part="page">${b ? page(f) : ''}</g>${rings}</svg>` };
  }

  // janus: the two-faced Roman god of doors and beginnings as a friendly bust on top of a marble doorway
  //   (left face = old, bearded, looks back; right face = young, looks ahead). `bristle` = the doors swing open, golden light shines out.
  function janus() {
    const skin = '#f5c9a0', marble = '#e6e1f0', wood = '#b0703a';
    const face = (dir) => {  // dir -1 = looking left, +1 = right: profile face at the outer edge of the head
      const cx = 220 + dir * 46, e = 220 + dir * 72;
      return `<path d="M${e} 84 Q ${220 + dir * 98} 104 ${220 + dir * 70} 120" fill="${skin}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
        <circle cx="${cx}" cy="94" r="10" fill="#fff" stroke="${O}" stroke-width="3.5"/><circle cx="${cx + dir * 4}" cy="95" r="5.5" fill="${O}"/>
        <circle cx="${cx + dir * 6}" cy="92" r="2" fill="#fff"/>
        <path d="M${cx - dir * 8} 76 q ${dir * 10} -7 ${dir * 20} -1" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
        <path d="M${220 + dir * 40} 134 q ${dir * 12} 8 ${dir * 24} -4" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${220 + dir * 30}" cy="116" r="8" fill="#ff8fab" opacity=".45"/>`;
    };
    const hair = `<path d="M220 27 Q202 30 200 60 Q197 96 203 128 Q208 156 220 170 Z" fill="#cfd3de" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M220 27 Q238 30 240 60 Q243 96 237 128 Q232 156 220 170 Z" fill="#7a4f2c" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M208 62 q 7 6 0 14 M209 100 q 7 6 0 14 M232 62 q -7 6 0 14 M231 100 q -7 6 0 14" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`;
    const beard = `<path d="M150 116 Q 146 150 176 168 Q 196 176 198 150 Q 186 150 176 140 Q 166 132 160 112 Z" fill="#e8ebf2" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
    const leaves = Array.from({ length: 9 }, (_, i) => { const a = (200 + i * 17.5) * Math.PI / 180, x = 220 + 74 * Math.cos(a), y = 100 + 74 * Math.sin(a);
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="8" transform="rotate(${(200 + i * 17.5 + 90 + (i % 2 ? 30 : -30)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#3ee08a" stroke="${O}" stroke-width="3"/>`; }).join('');
    const opening = 'M110 560 L110 340 A110 110 0 0 1 330 340 L330 560 Z';
    const rays = Array.from({ length: 9 }, (_, i) => { const a = (200 + i * 17.5) * Math.PI / 180;
      return `<path d="M220 470 L ${(220 + 160 * Math.cos(a)).toFixed(1)} ${(470 + 160 * Math.sin(a)).toFixed(1)}" stroke="#fff3c4" stroke-width="10" stroke-linecap="round" opacity=".6"/>`; }).join('');
    const sparks = [[160, 300], [282, 330], [200, 410], [256, 260], [176, 480], [270, 450]].map(([x, y], i) => `<path d="M${x} ${y - 11} L${x + 3} ${y - 3} L${x + 11} ${y} L${x + 3} ${y + 3} L${x} ${y + 11} L${x - 3} ${y + 3} L${x - 11} ${y} L${x - 3} ${y - 3} Z" fill="#fff" opacity="${0.6 + (i % 3) * 0.13}"/>`).join('');
    const planks = (x0, x1) => [1, 2].map(k => { const x = x0 + (x1 - x0) * k / 3; return `<path d="M${x} 250 L${x} 556" stroke="#8a5428" stroke-width="4"/>`; }).join('');
    return { w: 440, h: 560, pivots: { head: [220, 176] },
      bristle: [{ part: 'doorL', pivot: [110, 400], scale: [[1, 1], [0.1, 1]] }, { part: 'doorR', pivot: [330, 400], scale: [[1, 1], [0.1, 1]] }, { part: 'hot', op: [0, 1] }],
      svg: `<svg viewBox="0 0 440 560" width="440" height="560" overflow="visible">
        <defs><radialGradient id="janusLight" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="#fff6cf"/><stop offset=".55" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff9a3c"/></radialGradient></defs>
        <path d="M54 560 L54 330 A166 166 0 0 1 386 330 L386 560 Z" fill="${marble}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M54 400 L110 400 M330 400 L386 400 M54 480 L110 480 M330 480 L386 480 M76 260 L118 286 M364 260 L322 286" stroke="#b9b2cc" stroke-width="4"/>
        <path d="${opening}" fill="#13254f" stroke="${O}" stroke-width="5"/>
        <g data-part="hot" style="opacity:0"><path d="${opening}" fill="url(#janusLight)"/>${rays}${sparks}</g>
        <g data-part="doorL"><path d="M110 560 L110 340 A110 110 0 0 1 220 230 L220 560 Z" fill="${wood}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>${planks(110, 220)}<circle cx="204" cy="420" r="8" fill="#ffc94d" stroke="${O}" stroke-width="3"/></g>
        <g data-part="doorR"><path d="M220 560 L220 230 A110 110 0 0 1 330 340 L330 560 Z" fill="${wood}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>${planks(220, 330)}<circle cx="236" cy="420" r="8" fill="#ffc94d" stroke="${O}" stroke-width="3"/></g>
        <path d="M196 158 L244 158 L250 182 L190 182 Z" fill="${marble}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <g data-part="head">
          <path d="M184 150 Q220 190 256 150 L256 176 Q220 196 184 176 Z" fill="${skin}" stroke="${O}" stroke-width="5"/>
          <circle cx="220" cy="100" r="74" fill="${skin}" stroke="${O}" stroke-width="5.5"/>
          ${hair}${beard}
          ${face(-1)}${face(1)}
          <g data-part="lid" style="display:none"><circle cx="174" cy="94" r="11.5" fill="${skin}"/><circle cx="266" cy="94" r="11.5" fill="${skin}"/>
            <path d="M164 95 q10 6 20 0 M256 95 q10 6 20 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/></g>
          ${leaves}</g></svg>` };
  }

  // bubbly: sparkling-wine bottle, car tyre and pressure gauge (pressure, gas, pops)
  //   'bottle' (default) / 'chilled' (in an ice bucket): green glass with pale-gold wine, gold foil, cork and a friendly face on the label.
  //     `flow: {at}` = bubbles rise, `glow: {at, dur}` = red pressure arrows push outward one after another,
  //     `bristle: {at, dur}` = the cork shoots up (short dur = fast cork) and foam sprays out.
  //   'tyre' = car tyre from the side with a face on the rim (`glow` = a few small pressure arrows in the rubber).
  //   'gauge<v>' (e.g. 'gauge2', 'gauge6') = pressure gauge 0–8 bar; `bristle` = the needle sweeps from 0 to v bar.
  function bubbly(variant) {
    const v = variant || 'bottle';
    const arrow = (x, y, a, L = 44, c = '#ff6b6b') => `<g><g transform="translate(${x} ${y}) rotate(${a})">
      <path d="M${-L / 2} 0 L${L / 2 - 12} 0" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M${-L / 2} 0 L${L / 2 - 12} 0" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
      <path d="M${L / 2 + 4} 0 L${L / 2 - 16} -14 L${L / 2 - 16} 14 Z" fill="${c}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/></g></g>`;
    const eyes = (cx, cy, s, skin) => `<circle cx="${cx - 20 * s}" cy="${cy}" r="${9 * s}" fill="#fff" stroke="${O}" stroke-width="${3.2 * s}"/><circle cx="${cx + 20 * s}" cy="${cy}" r="${9 * s}" fill="#fff" stroke="${O}" stroke-width="${3.2 * s}"/>
      <circle cx="${cx - 18 * s}" cy="${cy + 1 * s}" r="${5 * s}" fill="${O}"/><circle cx="${cx + 22 * s}" cy="${cy + 1 * s}" r="${5 * s}" fill="${O}"/>
      <circle cx="${cx - 16 * s}" cy="${cy - 2 * s}" r="${1.8 * s}" fill="#fff"/><circle cx="${cx + 24 * s}" cy="${cy - 2 * s}" r="${1.8 * s}" fill="#fff"/>
      <path d="M${cx - 9 * s} ${cy + 16 * s} q ${9 * s} ${8 * s} ${18 * s} 0" fill="none" stroke="${O}" stroke-width="${3.4 * s}" stroke-linecap="round"/>
      <circle cx="${cx - 31 * s}" cy="${cy + 14 * s}" r="${6 * s}" fill="#ff8fab" opacity=".5"/><circle cx="${cx + 31 * s}" cy="${cy + 14 * s}" r="${6 * s}" fill="#ff8fab" opacity=".5"/>
      <g data-part="lid" style="display:none"><circle cx="${cx - 20 * s}" cy="${cy}" r="${10.5 * s}" fill="${skin}"/><circle cx="${cx + 20 * s}" cy="${cy}" r="${10.5 * s}" fill="${skin}"/>
        <path d="M${cx - 29 * s} ${cy + 1} q ${9 * s} ${6 * s} ${18 * s} 0 M${cx + 11 * s} ${cy + 1} q ${9 * s} ${6 * s} ${18 * s} 0" fill="none" stroke="${O}" stroke-width="${3 * s}" stroke-linecap="round"/></g>`;
    const g = /^gauge(\d+(?:\.\d+)?)?$/.exec(v);
    if (g) {
      const val = Math.max(0, Math.min(8, parseFloat(g[1] || '0'))), ang = (b) => (-120 + 30 * b) * Math.PI / 180;
      const P = (b, R) => [150 + R * Math.sin(ang(b)), 150 - R * Math.cos(ang(b))].map(n => n.toFixed(1));
      const arc = (b0, b1, R, c) => { const [x0, y0] = P(b0, R), [x1, y1] = P(b1, R); return `<path d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}" fill="none" stroke="${c}" stroke-width="16"/>`; };
      let ticks = '';
      for (let b = 0; b <= 8; b += 0.5) { const [x0, y0] = P(b, 124), [x1, y1] = P(b, b % 1 ? 112 : 104);
        ticks += `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${O}" stroke-width="${b % 1 ? 3 : 5}" stroke-linecap="round"/>`;
        if (!(b % 1)) { const [tx, ty] = P(b, 80); ticks += `<text x="${tx}" y="${(+ty + 11).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="30" fill="${O}">${b}</text>`; } }
      return { w: 300, h: 300, anchor: 'center', pivots: {},
        bristle: [{ part: 'needle', pivot: [150, 150], rot: [-120, -120 + 30 * val] }],
        svg: `<svg viewBox="0 0 300 300" width="300" height="300" overflow="visible">
          <rect x="132" y="272" width="36" height="40" rx="6" fill="#c8d3ee" stroke="${O}" stroke-width="5"/>
          <circle cx="150" cy="150" r="146" fill="#c8d3ee" stroke="${O}" stroke-width="6"/>
          <circle cx="150" cy="150" r="132" fill="#f2f6ff" stroke="${O}" stroke-width="4"/>
          ${arc(0, 3, 118, '#35c6a8')}${arc(5, 8, 118, '#ff6b6b')}${ticks}
          <text x="150" y="222" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="30" fill="#5a6b96">bar</text>
          <g data-part="needle"><path d="M142 158 L150 42 L158 158 Z" fill="#ff5d6c" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/></g>
          <circle cx="150" cy="150" r="15" fill="${O}"/><circle cx="146" cy="146" r="4" fill="#fff" opacity=".6"/>
        </svg>` };
    }
    if (v === 'tyre') {
      let tread = '';
      for (let i = 0; i < 24; i++) { const a = i * 15; tread += `<rect x="163" y="4" width="14" height="26" rx="4" fill="#2a3352" transform="rotate(${a} 170 170)"/>`; }
      const spokes = [0, 72, 144, 216, 288].map(a => `<path d="M170 170 L170 88" stroke="#9fb0d6" stroke-width="20" stroke-linecap="round" transform="rotate(${a + 36} 170 170)"/>`).join('');
      const ar = [45, 135, 225, 315].map(a => { const r = 128, x = 170 + r * Math.sin(a * Math.PI / 180), y = 170 - r * Math.cos(a * Math.PI / 180); return arrow(x.toFixed(1), y.toFixed(1), a - 90, 30); }).join('');
      return { w: 340, h: 340, pivots: {},
        svg: `<svg viewBox="0 0 340 340" width="340" height="340" overflow="visible">
          <circle cx="170" cy="170" r="166" fill="#46527a" stroke="${O}" stroke-width="6"/>${tread}
          <circle cx="170" cy="170" r="150" fill="none" stroke="${O}" stroke-width="3" opacity=".5"/>
          <circle cx="170" cy="170" r="100" fill="#c8d3ee" stroke="${O}" stroke-width="6"/>
          <circle cx="170" cy="170" r="84" fill="#24407a" stroke="${O}" stroke-width="4"/>${spokes}
          <circle cx="170" cy="170" r="50" fill="#dfe6f7" stroke="${O}" stroke-width="5"/>
          ${eyes(170, 162, 1, '#dfe6f7')}
          <rect x="226" y="236" width="10" height="26" rx="4" fill="${O}" transform="rotate(-45 231 249)"/>
          <g data-part="glow">${ar}</g>
        </svg>` };
    }
    const chilled = v === 'chilled', glass = '#1f8a62', wine = '#f3d36b';
    const body = 'M35 596 Q35 610 50 610 L170 610 Q185 610 185 596 L185 300 Q185 236 136 192 L136 100 L84 100 L84 192 Q35 236 35 300 Z';
    const inner = 'M48 596 L172 596 L172 304 Q172 250 126 208 L94 208 Q48 250 48 304 Z';
    const bubbles = [66, 94, 124, 152].map((x, i) => `<path d="M${x} 590 L${x + (i % 2 ? 4 : -4)} 240" stroke="#fffbe6" stroke-width="${6 + (i % 2) * 2}" stroke-linecap="round" stroke-dasharray="0.1 ${24 + i * 5}" opacity=".85"/>`).join('');
    const ar = arrow(110, 236, -90, 40) + arrow(70, 318, 180) + arrow(150, 318, 0) + arrow(70, 548, 180) + arrow(150, 548, 0);
    const cork = `<g data-part="cork"><path d="M90 66 L130 66 L128 104 L92 104 Z" fill="#d9ad6e" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M78 44 Q78 18 110 18 Q142 18 142 44 L142 60 Q142 70 132 70 L88 70 Q78 70 78 60 Z" fill="#e8c48a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M92 30 q 10 -6 22 -4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
      <circle cx="98" cy="48" r="3" fill="#b88a4e"/><circle cx="124" cy="40" r="2.5" fill="#b88a4e"/><circle cx="116" cy="56" r="2.5" fill="#b88a4e"/></g>`;
    const drops = [[82, -20, 9], [140, -34, 8], [64, 28, 7], [158, 24, 7], [110, -70, 10], [96, -118, 6], [128, -96, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d8" stroke="${O}" stroke-width="3"/>`).join('');
    const spray = `<g data-part="spray" style="opacity:0"><path d="M92 102 Q66 40 84 -8 Q110 -56 136 -8 Q154 40 128 102 Z" fill="#fff6d8" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M102 80 Q92 40 104 4" fill="none" stroke="${wine}" stroke-width="6" stroke-linecap="round" opacity=".6"/>${drops}</g>`;
    const bucket = chilled ? `<path d="M2 372 L218 372 L204 620 L16 620 Z" fill="#c8d3ee" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M8 398 L212 398" stroke="${O}" stroke-width="4" opacity=".35"/><path d="M28 420 L40 596" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>
      <path d="M2 410 q -26 0 -26 26 q 0 26 24 26" fill="none" stroke="${O}" stroke-width="7"/><path d="M218 410 q 26 0 26 26 q 0 26 -24 26" fill="none" stroke="${O}" stroke-width="7"/>
      ${[[14, 352, -12], [52, 344, 18], [168, 346, -20], [196, 356, 10], [30, 334, 30]].map(([x, y, r]) => `<rect x="${x - 21}" y="${y - 21}" width="42" height="42" rx="8" fill="#d8f1ff" fill-opacity=".9" stroke="${O}" stroke-width="4" transform="rotate(${r} ${x} ${y})"/>`).join('')}` : '';
    const frost = chilled ? [[58, 280], [160, 270], [64, 350], [150, 352], [108, 226]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#eaf6ff" opacity=".8"/>`).join('') : '';
    return { w: 220, h: 620, pivots: {},
      bristle: [{ part: 'cork', pivot: [110, 60], shift: [[0, 0], [50, -1700]], rot: [0, 900] }, { part: 'spray', pivot: [110, 100], scale: [[0.2, 0.2], [1, 1]], op: [0, 1] }],
      svg: `<svg viewBox="0 0 220 620" width="220" height="620" overflow="visible">
        ${spray}
        <path d="${body}" fill="${glass}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${inner}" fill="${wine}" opacity=".5"/>
        <g data-part="flow" style="opacity:0">${bubbles}</g>
        <path d="M52 300 Q54 262 80 236 M50 330 L50 560" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".35"/>
        <path d="M82 100 L138 100 L138 196 Q154 208 162 222 L58 222 Q66 208 82 196 Z" fill="#ffc94d" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M82 112 L138 112 M96 104 L96 212" stroke="#d99a1c" stroke-width="4" opacity=".7"/>
        ${frost}
        <rect x="52" y="384" width="116" height="104" rx="14" fill="#f2f6ff" stroke="${O}" stroke-width="5"/>
        <path d="M52 466 L168 466" stroke="#ffc94d" stroke-width="8"/>
        ${eyes(110, 420, 0.95, '#f2f6ff')}
        <g data-part="glow">${ar}</g>
        ${cork}${bucket}
      </svg>` };
  }

  /* ---------- cosmos: friendly space figures with faces. 'sun' (smiling Sun, rays turn – raySpeed), 'earth' (smiling Earth),
     'earthparty' (Earth with a party hat), 'galaxy' (Milky Way from above: spiral arms turn with `raySpeed`, the Sun rides
     along at half the radius; `trail` draws its orbit in gold, `glow` = "you are here" ring pulses in) ---------- */
  function cosmos(variant) {
    const v = variant || 'sun', id = 'cos' + (++n);
    const face = (cx, cy, s, skin) => `<circle cx="${cx - 22 * s}" cy="${cy}" r="${10 * s}" fill="#fff" stroke="${O}" stroke-width="${3.4 * s}"/><circle cx="${cx + 22 * s}" cy="${cy}" r="${10 * s}" fill="#fff" stroke="${O}" stroke-width="${3.4 * s}"/>
      <circle cx="${cx - 20 * s}" cy="${cy + 1 * s}" r="${5.6 * s}" fill="${O}"/><circle cx="${cx + 24 * s}" cy="${cy + 1 * s}" r="${5.6 * s}" fill="${O}"/>
      <circle cx="${cx - 18 * s}" cy="${cy - 2 * s}" r="${2 * s}" fill="#fff"/><circle cx="${cx + 26 * s}" cy="${cy - 2 * s}" r="${2 * s}" fill="#fff"/>
      <path d="M${cx - 12 * s} ${cy + 18 * s} q ${12 * s} ${11 * s} ${24 * s} 0" fill="none" stroke="${O}" stroke-width="${3.8 * s}" stroke-linecap="round"/>
      <circle cx="${cx - 36 * s}" cy="${cy + 16 * s}" r="${7 * s}" fill="#ff8fab" opacity=".55"/><circle cx="${cx + 36 * s}" cy="${cy + 16 * s}" r="${7 * s}" fill="#ff8fab" opacity=".55"/>
      <g data-part="lid" style="display:none"><circle cx="${cx - 22 * s}" cy="${cy}" r="${11.8 * s}" fill="${skin}"/><circle cx="${cx + 22 * s}" cy="${cy}" r="${11.8 * s}" fill="${skin}"/>
        <path d="M${cx - 32 * s} ${cy + 1} q ${10 * s} ${7 * s} ${20 * s} 0 M${cx + 12 * s} ${cy + 1} q ${10 * s} ${7 * s} ${20 * s} 0" fill="none" stroke="${O}" stroke-width="${3.2 * s}" stroke-linecap="round"/></g>`;
    if (v === 'sun') {
      const R = 110, S = 380, C = S / 2;
      const rays = Array.from({ length: 12 }, (_, i) => `<path d="M${C} ${C - R - 24} l 18 -50 l 18 50 z" transform="rotate(${i * 30} ${C} ${C}) translate(-18 0)" fill="${i % 2 ? '#ffc94d' : '#ffb547'}" stroke="#e07a1f" stroke-width="3" stroke-linejoin="round"/>`).join('');
      return { w: S, h: S, anchor: 'center', pivots: { rays: [C, C], core: [C, C] },
        svg: `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" overflow="visible">
          <defs><radialGradient id="${id}g" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".6" stop-color="#ffd257"/><stop offset="1" stop-color="#ffab45"/></radialGradient>
          <radialGradient id="${id}h" r="50%"><stop offset=".55" stop-color="#ffb547" stop-opacity=".45"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient></defs>
          <circle data-part="halo" cx="${C}" cy="${C}" r="${C}" fill="url(#${id}h)"/>
          <g data-part="rays">${rays}</g>
          <g data-part="core"><circle cx="${C}" cy="${C}" r="${R}" fill="url(#${id}g)" stroke="#e07a1f" stroke-width="6"/>
            <path d="M${C - 66} ${C - 52} q 22 -30 60 -34" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".45"/>
            ${face(C, C + 4, 1.35, '#ffd257')}</g>
        </svg>` };
    }
    if (v === 'earth' || v === 'earthparty') {
      const R = 120, S = 300, C = S / 2, c = PLANET.earth;
      const hat = v === 'earthparty' ? `<g transform="rotate(16 ${C + 40} ${C - R + 6})">
          <path d="M${C + 4} ${C - R + 14} L${C + 40} ${C - R - 96} L${C + 76} ${C - R + 14} Z" fill="#ff6b9a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M${C + 20} ${C - R - 30} L${C + 60} ${C - R - 30} M${C + 12} ${C - R - 6} L${C + 68} ${C - R - 6}" stroke="#ffe08a" stroke-width="8" stroke-linecap="round"/>
          <circle cx="${C + 40}" cy="${C - R - 100}" r="14" fill="#ffe08a" stroke="${O}" stroke-width="4.5"/>
          <ellipse cx="${C + 40}" cy="${C - R + 14}" rx="40" ry="9" fill="#ffe08a" stroke="${O}" stroke-width="4.5"/></g>` : '';
      return { w: S, h: S, anchor: 'center', pivots: {},
        svg: `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" overflow="visible">
          <defs><clipPath id="${id}c"><circle cx="${C}" cy="${C}" r="${R}"/></clipPath>
          <radialGradient id="${id}g" cx="36%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
          <circle cx="${C}" cy="${C}" r="${R}" fill="${c.base}"/>
          <g clip-path="url(#${id}c)">
            <path d="M${C - 112} ${C - 70} c 26 -30 70 -34 88 -12 c 12 16 -8 30 -30 32 c -22 2 -34 20 -58 12 c -16 -6 -14 -20 0 -32z" fill="${c.dark}"/>
            <path d="M${C + 30} ${C - 104} c 36 -8 80 10 84 40 c 4 26 -26 28 -44 18 c -20 -10 -44 -6 -50 -26 c -4 -14 -2 -28 10 -32z" fill="${c.dark}"/>
            <path d="M${C - 104} ${C + 50} c 24 -10 50 0 52 22 c 2 24 -16 44 -36 44 c -20 0 -34 -26 -34 -44 c 0 -10 6 -18 18 -22z" fill="${c.dark}"/>
            <path d="M${C + 56} ${C + 56} c 24 -6 48 8 44 28 c -4 18 -36 24 -52 12 c -12 -10 -8 -34 8 -40z" fill="${c.dark}"/>
            <ellipse cx="${C}" cy="${C - R + 6}" rx="${R * 0.55}" ry="14" fill="#f4f8ff"/><ellipse cx="${C}" cy="${C + R - 6}" rx="${R * 0.55}" ry="14" fill="#f4f8ff"/>
          </g>
          <circle cx="${C}" cy="${C}" r="${R}" fill="url(#${id}g)"/>
          <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${O}" stroke-width="6"/>
          ${face(C, C - 2, 1.25, c.base)}${hat}
        </svg>` };
    }
    // galaxy: Milky Way from above
    const S = 900, C = S / 2, RS = 228;
    let arms = '';
    for (let k = 0; k < 4; k++) {
      const a0 = k * Math.PI / 2; let d = '';
      for (let i = 0; i <= 40; i++) { const u = i / 40, r = 60 + u * 360, a = a0 + u * 3.3; d += (i ? ' L' : 'M') + (C + r * Math.cos(a)).toFixed(1) + ' ' + (C + r * Math.sin(a)).toFixed(1); }
      arms += `<path d="${d}" fill="none" stroke="#5b7bd6" stroke-width="${k % 2 ? 46 : 58}" stroke-linecap="round" opacity=".28"/><path d="${d}" fill="none" stroke="#9fb8ff" stroke-width="${k % 2 ? 14 : 20}" stroke-linecap="round" opacity=".55"/>`;
    }
    let stars = ''; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 170; i++) { const u = rnd(), k = Math.floor(rnd() * 4), r = 60 + u * 360, a = k * Math.PI / 2 + u * 3.3 + (rnd() - 0.5) * 0.5;
      stars += `<circle cx="${(C + r * Math.cos(a)).toFixed(1)}" cy="${(C + r * Math.sin(a)).toFixed(1)}" r="${(1.6 + rnd() * 3).toFixed(1)}" fill="#eaf1ff" opacity="${(0.45 + rnd() * 0.5).toFixed(2)}"/>`; }
    // the Sun sits on an arm at radius RS (angle chosen so it lies on arm 0 at u = (RS-60)/360)
    const uS = (RS - 60) / 360, aS = uS * 3.3, sx = C + RS * Math.cos(aS), sy = C + RS * Math.sin(aS);
    const sunDot = `<g data-upright="${sx.toFixed(1)} ${sy.toFixed(1)}"><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="34" fill="#ffb547" opacity=".35"/>
      <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="19" fill="#ffd257" stroke="#e07a1f" stroke-width="5"/>
      <circle cx="${(sx - 6).toFixed(1)}" cy="${(sy - 2).toFixed(1)}" r="2.8" fill="${O}"/><circle cx="${(sx + 6).toFixed(1)}" cy="${(sy - 2).toFixed(1)}" r="2.8" fill="${O}"/>
      <path d="M${(sx - 5).toFixed(1)} ${(sy + 5).toFixed(1)} q 5 5 10 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <g data-part="glow"><g><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="50" fill="none" stroke="#ffe08a" stroke-width="6" stroke-dasharray="12 9"/></g></g></g>`;
    return { w: S, h: S, anchor: 'center', pivots: { rays: [C, C] },
      svg: `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" overflow="visible">
        <defs><radialGradient id="${id}b" r="50%"><stop offset="0" stop-color="#fff6d0"/><stop offset=".25" stop-color="#ffd98a" stop-opacity=".9"/><stop offset=".6" stop-color="#8fa8ff" stop-opacity=".25"/><stop offset="1" stop-color="#2a3f8f" stop-opacity="0"/></radialGradient></defs>
        <circle cx="${C}" cy="${C}" r="${C}" fill="url(#${id}b)" opacity=".55"/>
        <circle data-part="trail" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" cx="${C}" cy="${C}" r="${RS}" fill="none" stroke="#ffc94d" stroke-width="7" transform="rotate(${(aS * 180 / Math.PI).toFixed(1)} ${C} ${C})"/>
        <g data-part="rays">${arms}${stars}${sunDot}</g>
        <circle cx="${C}" cy="${C}" r="70" fill="#fff3c4" opacity=".9"/><circle cx="${C}" cy="${C}" r="40" fill="#fff"/>
      </svg>` };
  }

  /* ---------- dino: small early dinosaur (like Eoraptor, ≈ 230 million years ago) from the side, walks on two legs (legL/legR),
     tail swishes, blinks. Variant = colour 'teal' | 'sand'. ---------- */
  const DINO = { teal: { body: '#35c6a8', far: '#249a83', belly: '#c9f3e6', stripe: '#1c7f6c' }, sand: { body: '#e3b26a', far: '#b98a48', belly: '#f8e6c4', stripe: '#a0733a' } };
  function dino(variant) {
    const c = DINO[variant] || DINO.teal;
    const leg = (part, x, fill) => `<g data-part="${part}"><path d="M${x} 150 q -8 40 0 74 l -10 14 l 34 0 l -6 -14 q 8 -36 4 -74 z" fill="${fill}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>`;
    return { w: 320, h: 250,
      pivots: { legL: [150, 150], legR: [176, 150], tail: [96, 128], head: [230, 110], lid: [0, 0], body: [160, 190] },
      svg: `<svg viewBox="0 0 320 250" width="320" height="250" overflow="visible">
        ${leg('legL', 146, c.far)}
        <g data-part="tail"><path d="M110 112 Q 50 112 4 150 Q 56 140 112 150 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M40 136 l 10 -6 M64 128 l 10 -6" stroke="${c.stripe}" stroke-width="4" stroke-linecap="round"/></g>
        <g data-part="body">
          <ellipse cx="160" cy="132" rx="66" ry="42" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <ellipse cx="166" cy="150" rx="44" ry="18" fill="${c.belly}"/>
          <path d="M130 100 l 8 -12 M156 94 l 8 -12 M182 96 l 8 -12" stroke="${c.stripe}" stroke-width="5" stroke-linecap="round"/>
          <path d="M206 140 q 18 10 22 26 l -8 4" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M206 140 q 18 10 22 26 l -8 4" fill="none" stroke="${c.body}" stroke-width="3" stroke-linecap="round"/>
        </g>
        ${leg('legR', 172, c.body)}
        <g data-part="head">
          <path d="M200 118 Q 214 80 236 62 L 252 94 Q 236 118 222 134 Z" fill="${c.body}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <ellipse cx="262" cy="64" rx="48" ry="34" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          <path d="M226 38 l 6 -10 l 6 10 M242 32 l 6 -10 l 6 10" fill="${c.stripe}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="270" cy="56" r="12" fill="#fff" stroke="${O}" stroke-width="4"/><circle cx="273" cy="57" r="6.5" fill="${O}"/><circle cx="275" cy="54" r="2.2" fill="#fff"/>
          <g data-part="lid" style="display:none"><circle cx="270" cy="56" r="13.5" fill="${c.body}"/><path d="M258 57 q 12 8 24 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/></g>
          <path d="M282 80 q 14 6 26 -4" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="302" cy="60" r="3" fill="${O}"/><circle cx="252" cy="78" r="8" fill="#ff8fab" opacity=".5"/>
        </g>
      </svg>` };
  }

  /* ---------- tickle: tickling & the self-predicting brain. Variants (person style, 200 × 352, foot anchor; colour letter
     as suffix, e.g. `self-b`, `giggle-a`, `friend-c`):
     `self` = person tickles their own belly with a feather (part wingL wiggles with `flap` ≈ 0.35 + `flapSpeed` ≈ 16),
     bored face; `giggle` = person without feather; `friend` = person holding a feather out to the right (use `face: "left"`
     to flip). All three: **`bristle: {at, dur, until?}`** = bursts out laughing (eyes ^ ^, open mouth, tears, laugh lines).
     `robot` (260 × 330, foot anchor, faces left): friendly robot arm with screen face; forearm (part tail) sways, feather
     at the gripper wiggles; **`bristle`** = golden stopwatch appears (delay). `brain` (640 × 420, centre anchor): brain from
     the side with a face, cerebellum (teal, lower back) + a 5-bar "feeling" meter; **`bristle`** = cerebellum glows gold and
     the top 3 bars fade (feeling turned down; `until` = back up). ---------- */
  function tickle(variant) {
    const [v0, pc] = (variant || 'self').split('-'), v = v0 || 'self', id = 'tk' + (++n);
    const feather = (x, y, deg, s = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">
        <path d="M-10 0 C -28 -24, -74 -28, -104 -4 C -76 16, -32 18, -10 0 Z" fill="#f4f8ff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-30 -3 l -9 -13 M-50 -4 l -9 -14 M-70 -4 l -8 -12 M-88 -3 l -6 -8 M-30 3 l -9 11 M-50 4 l -9 12 M-70 4 l -8 10" stroke="#a9c2ee" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M6 0 L -98 -2" stroke="#ffc94d" stroke-width="4" stroke-linecap="round"/></g>`;
    if (v === 'self' || v === 'giggle' || v === 'friend') {
      const c = PERSON[pc] || PERSON[v === 'friend' ? 'c' : v === 'giggle' ? 'b' : 'd'];
      const leg = (part, x) => `<g data-part="${part}"><rect x="${x}" y="250" width="30" height="92" rx="14" fill="${c.pants}" stroke="${O}" stroke-width="5"/><path d="M${x - 4} 330 h 40 a 8 8 0 0 1 8 8 v 4 a 6 6 0 0 1 -6 6 h -42 a 6 6 0 0 1 -6 -6 v -6 a 6 6 0 0 1 6 -6z" fill="${c.shoe}" stroke="${O}" stroke-width="4"/></g>`;
      const arm = (part, x) => `<g data-part="${part}"><rect x="${x}" y="158" width="26" height="100" rx="13" fill="${c.shirt}" stroke="${O}" stroke-width="5"/><circle cx="${x + 13}" cy="262" r="15" fill="${c.skin}" stroke="${O}" stroke-width="5"/></g>`;
      const stick = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L ${x2} ${y2}" stroke="${O}" stroke-width="36" stroke-linecap="round"/><path d="M${x1} ${y1} L ${x2} ${y2}" stroke="${c.shirt}" stroke-width="26" stroke-linecap="round"/>`;
      let armBack = arm('armR', 137), armFront = '';
      if (v === 'self') { armBack = ''; armFront = `<g data-part="armR">${stick(150, 172, 104, 238)}<g data-part="wingL">${feather(104, 242, 38)}</g><circle cx="102" cy="244" r="15" fill="${c.skin}" stroke="${O}" stroke-width="5"/></g>`; }
      if (v === 'friend') { armBack = `<g data-part="armR">${stick(150, 172, 236, 178)}<g data-part="wingL">${feather(246, 178, 186)}</g><circle cx="244" cy="178" r="15" fill="${c.skin}" stroke="${O}" stroke-width="5"/></g>`; }
      const calmEyes = v === 'self'
        ? `<circle cx="83" cy="93" r="6.5" fill="${O}"/><circle cx="119" cy="93" r="6.5" fill="${O}"/><rect x="73" y="80" width="20" height="12" fill="${c.skin}"/><rect x="109" y="80" width="20" height="12" fill="${c.skin}"/>
           <path d="M74 91 h 18 M110 91 h 18" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M90 115 h 22" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`
        : `<circle cx="83" cy="92" r="6.5" fill="${O}"/><circle cx="119" cy="92" r="6.5" fill="${O}"/><circle cx="85" cy="90" r="2" fill="#fff"/><circle cx="121" cy="90" r="2" fill="#fff"/>
           <g data-part="lid"><rect x="74" y="84" width="18" height="12" rx="6" fill="${c.skin}"/><rect x="110" y="84" width="18" height="12" rx="6" fill="${c.skin}"/><path d="M76 92 h 14 M112 92 h 14" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
           <path d="M88 112 q 13 ${v === 'friend' ? 14 : 9} 26 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
      return {
        w: 200, h: 352,
        pivots: { legL: [81, 254], legR: [119, 254], armL: [52, 166], armR: [150, 166], head: [101, 140], body: [101, 250], wingL: v === 'self' ? [104, 242] : [246, 178] },
        bristle: [{ part: 'calm', op: [1, 0] }, { part: 'laugh', op: [0, 1] }],
        svg: `<svg viewBox="0 0 200 352" width="200" height="352" overflow="visible">
          ${armBack}${leg('legR', 104)}${leg('legL', 66)}
          <g data-part="body"><path d="M56 170 q 0 -22 22 -24 h 46 q 22 2 22 24 v 74 q 0 16 -16 16 h -58 q -16 0 -16 -16z" fill="${c.shirt}" stroke="${O}" stroke-width="5"/>
            <path d="M84 148 q 17 16 34 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
          ${arm('armL', 39)}
          <g data-part="head">
            ${c.long ? `<path d="M48 92 q -4 64 12 70 h 82 q 16 -6 12 -70z" fill="${c.hair}" stroke="${O}" stroke-width="5"/>` : ''}
            <circle cx="101" cy="88" r="52" fill="${c.skin}" stroke="${O}" stroke-width="5"/>
            <path d="M49 84 q 2 -50 52 -50 q 50 0 52 50 q -20 -26 -52 -24 q -34 -2 -52 24z" fill="${c.hair}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
            <g data-part="calm">${calmEyes}<circle cx="72" cy="108" r="7" fill="#ff8fab" opacity=".45"/><circle cx="130" cy="108" r="7" fill="#ff8fab" opacity=".45"/></g>
            <g data-part="laugh" style="opacity:0">
              <path d="M74 95 q 9 -12 18 0 M110 95 q 9 -12 18 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
              <path d="M82 106 q 19 30 38 0 z" fill="#7a1f3d" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
              <path d="M91 120 q 10 -8 20 0 q -10 6 -20 0z" fill="#ff7a9c"/>
              <circle cx="70" cy="110" r="9" fill="#ff8fab" opacity=".75"/><circle cx="132" cy="110" r="9" fill="#ff8fab" opacity=".75"/>
              <path d="M70 96 q -6 10 0 14 q 6 -4 0 -14z M132 96 q 6 10 0 14 q -6 -4 0 -14z" fill="#7fd4ff" stroke="${O}" stroke-width="2.5"/>
              <path d="M36 58 l -16 -10 M30 86 h -20 M36 112 l -16 8 M166 58 l 16 -10 M172 86 h 20 M166 112 l 16 8" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/>
            </g>
          </g>
          ${armFront}
        </svg>`,
      };
    }
    if (v === 'robot') {
      return {
        w: 260, h: 330, pivots: { tail: [170, 112], wingL: [56, 168] },
        bristle: [{ part: 'clock', op: [0, 1], pivot: [200, 40], scale: [[0.4, 0.4], [1, 1]] }],
        svg: `<svg viewBox="0 0 260 330" width="260" height="330" overflow="visible">
          <rect x="70" y="300" width="200" height="26" rx="10" fill="#2a4a8a" stroke="${O}" stroke-width="5"/>
          <path d="M170 300 V 118" stroke="${O}" stroke-width="40" stroke-linecap="round"/><path d="M170 300 V 118" stroke="#c9d6f2" stroke-width="28" stroke-linecap="round"/>
          <rect x="104" y="196" width="132" height="104" rx="22" fill="#3b82f6" stroke="${O}" stroke-width="5"/>
          <rect x="120" y="212" width="100" height="62" rx="14" fill="#0f1d40" stroke="${O}" stroke-width="4"/>
          <path d="M140 240 q 9 -12 18 0 M182 240 q 9 -12 18 0" fill="none" stroke="#7fd4ff" stroke-width="5" stroke-linecap="round"/>
          <path d="M156 254 q 14 10 28 0" fill="none" stroke="#7fd4ff" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="132" cy="286" r="5" fill="#ffc94d"/><circle cx="208" cy="286" r="5" fill="#22c3a6"/>
          <g data-part="tail">
            <path d="M170 116 L 62 164" stroke="${O}" stroke-width="36" stroke-linecap="round"/><path d="M170 116 L 62 164" stroke="#c9d6f2" stroke-width="24" stroke-linecap="round"/>
            <g data-part="wingL">${feather(44, 170, 16, 0.95)}</g>
            <path d="M66 150 l -20 -8 M66 178 l -20 6" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M66 150 l -20 -8 M66 178 l -20 6" stroke="#6f86b8" stroke-width="5" stroke-linecap="round"/>
            <circle cx="64" cy="164" r="16" fill="#ffc94d" stroke="${O}" stroke-width="5"/>
          </g>
          <circle cx="170" cy="114" r="20" fill="#ffc94d" stroke="${O}" stroke-width="5"/>
          <g data-part="clock" style="opacity:0">
            <rect x="193" y="-4" width="14" height="14" rx="3" fill="#ffc94d" stroke="${O}" stroke-width="4"/>
            <circle cx="200" cy="40" r="30" fill="#f4f8ff" stroke="${O}" stroke-width="5"/><circle cx="200" cy="40" r="23" fill="none" stroke="#ffc94d" stroke-width="4"/>
            <path d="M200 40 V 24 M200 40 L 212 46" stroke="${O}" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="40" r="4" fill="${O}"/>
          </g>
        </svg>`,
      };
    }
    // brain: side view facing right, with face, teal cerebellum and a 5-bar feeling meter
    const W = 640, H = 420;
    const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${O}" stroke-width="4"/><circle cx="${x + 3}" cy="${y + 1}" r="6.5" fill="${O}"/><circle cx="${x + 5}" cy="${y - 2}" r="2.2" fill="#fff"/>`;
    const bars = (from, to) => Array.from({ length: to - from }, (_, k) => { const i = from + k, h = 36 + i * 30, col = ['#22c3a6', '#7fd4ff', '#ffc94d', '#ff9f5a', '#ff6b8a'][i];
      return `<rect x="${500 + i * 26}" y="${392 - h}" width="18" height="${h}" rx="5" fill="${col}" stroke="${O}" stroke-width="4"/>`; }).join('');
    return {
      w: W, h: H, anchor: 'center', pivots: {},
      bristle: [{ part: 'cbGlow', op: [0, 1] }, { part: 'mhigh', op: [1, 0.12] }],
      svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="visible">
        <defs><radialGradient id="${id}g" r="50%"><stop offset=".3" stop-color="#ffc94d" stop-opacity=".95"/><stop offset="1" stop-color="#ffc94d" stop-opacity="0"/></radialGradient></defs>
        <path d="M262 262 C 262 310 272 350 292 392 L 336 392 C 318 350 312 310 314 262 Z" fill="#e58db0" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <g data-part="cbGlow" style="opacity:0"><ellipse cx="176" cy="296" rx="128" ry="96" fill="url(#${id}g)"/></g>
        <ellipse cx="180" cy="292" rx="82" ry="52" fill="#22c3a6" stroke="${O}" stroke-width="6"/>
        <path d="M112 280 q 66 -22 136 0 M108 300 q 72 -20 144 2 M118 320 q 62 -16 124 0" fill="none" stroke="#138a76" stroke-width="5" stroke-linecap="round"/>
        <path d="M92 248 C 48 212 50 132 100 92 C 150 48 236 28 318 34 C 404 40 476 86 494 152 C 510 210 482 262 430 276 C 392 286 350 276 316 270 C 280 266 250 276 212 272 C 160 268 120 272 92 248 Z" fill="#f7a8c8" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M120 120 q 40 -30 80 -6 q 30 -34 74 -14 M96 178 q 44 -26 84 0 q 34 -30 76 -4 M130 232 q 36 -20 70 2 q 30 -22 66 -2 M260 88 q 40 -22 90 0 M240 160 q 16 30 -6 60 M300 200 q 30 -18 64 0" fill="none" stroke="#d9789f" stroke-width="6" stroke-linecap="round"/>
        ${eye(392, 170)}${eye(444, 170)}
        <path d="M400 208 q 24 18 48 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="376" cy="204" r="10" fill="#ff6b9a" opacity=".5"/><circle cx="470" cy="204" r="10" fill="#ff6b9a" opacity=".5"/>
        <g data-part="lid" style="display:none"><circle cx="392" cy="170" r="14" fill="#f7a8c8"/><circle cx="444" cy="170" r="14" fill="#f7a8c8"/><path d="M380 171 q 12 8 24 0 M432 171 q 12 8 24 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
        <g data-part="mlow">${bars(0, 2)}</g><g data-part="mhigh">${bars(2, 5)}</g>
      </svg>`,
    };
  }

  /* ---------- crow: American crow & friends (crows remember faces). Side view facing right, foot anchor.
     `perch` (default, 260 × 210) = crow standing; parts like `bird` (wingL flaps – `flap: 0` = perched, wingR, tail, head,
     lid, legL/legR hop). **`bristle: {at, dur, until?}`** = scolds: beak opens, angry brows, raised head feathers,
     golden shout lines (add `restless: true` for an agitated head). `tilt` = same crow, **`bristle`** = cocks its head
     (≈ 50°, beak up) and a "?" appears. `band` = perch with a golden leg band (= caught and banded). `young` = fledgling (lighter, fluffier, pale blue eyes, pink gape), bristle = scolds.
     Flying = `perch` with `motion: "float"`, `shadow: false`, `moves` + `walk: false`. `brain` (480 × 360, centre anchor) =
     big crow head in profile with the brain inside; **`bristle`** = the fear centre glows (rings) + angry brow. ---------- */
  function crow(variant) {
    const v = variant || 'perch', young = v === 'young', id = 'cr' + (++n);
    const c = young ? { body: '#4a5788', far: '#343f69', wing: '#3b477a', sheen: '#8aa4e6', beak: '#4d5a84', leg: '#4d5a84', eye: '#9fd4ff' }
      : { body: '#3a4673', far: '#252e52', wing: '#2b355e', sheen: '#7d9be0', beak: '#46527c', leg: '#46527c', eye: '#0a1020' };
    if (v === 'brain') {
      return {
        w: 480, h: 360, anchor: 'center', pivots: {},
        bristle: [{ part: 'fear', op: [0, 1], pivot: [236, 204], scale: [[0.5, 0.5], [1, 1]] }, { part: 'angry', op: [0, 1] }, { part: 'calmEye', op: [1, 0] }],
        svg: `<svg viewBox="0 0 480 360" width="480" height="360" overflow="visible">
          <defs><radialGradient id="${id}f" r="50%"><stop offset=".25" stop-color="#ff6b5a" stop-opacity=".95"/><stop offset=".6" stop-color="#ffc94d" stop-opacity=".55"/><stop offset="1" stop-color="#ffc94d" stop-opacity="0"/></radialGradient></defs>
          
          <circle cx="210" cy="176" r="142" fill="${c.body}" stroke="${O}" stroke-width="6"/>
          <path d="M96 100 q 30 -40 80 -50 M86 150 q 20 -30 56 -40 M300 72 q 30 20 40 50" fill="none" stroke="${c.sheen}" stroke-width="6" stroke-linecap="round" opacity=".55"/>
          <path d="M342 126 C 390 124, 440 134, 476 160 C 440 170, 392 172, 346 168 Z" fill="${c.beak}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M346 168 C 392 176, 434 176, 466 164 C 436 188, 392 196, 348 192 Z" fill="${c.beak}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M352 138 C 392 136, 428 142, 456 154" fill="none" stroke="#8ea4d6" stroke-width="5" stroke-linecap="round" opacity=".7"/>
          <path d="M120 150 C 118 96, 178 70, 236 86 C 290 100, 304 160, 280 204 C 262 238, 214 250, 172 240 C 132 230, 122 196, 120 150 Z" fill="#f7a8c8" fill-opacity=".9" stroke="${O}" stroke-width="5"/>
          <path d="M138 118 q 18 -18 40 -6 q 14 -16 36 -6 q 16 -12 34 0 M128 150 q 20 -14 38 0 q 18 -16 40 -2 q 18 -14 44 2 M134 186 q 16 -12 34 2 q 14 -12 30 0 M150 222 q 18 -10 36 2 M262 124 q 14 16 0 32 M272 176 q -16 10 -8 28" fill="none" stroke="#d9789f" stroke-width="5" stroke-linecap="round"/>
          <g data-part="fear" style="opacity:0">
            <circle cx="236" cy="204" r="70" fill="url(#${id}f)"/>
            <circle cx="236" cy="204" r="46" fill="none" stroke="#ffc94d" stroke-width="4" stroke-dasharray="8 8"/>
            <circle cx="236" cy="204" r="70" fill="none" stroke="#ff8a5a" stroke-width="3" stroke-dasharray="6 10" opacity=".8"/>
          </g>
          <ellipse cx="236" cy="204" rx="13" ry="9" fill="#c94f7c" stroke="${O}" stroke-width="3.5"/>
          <circle cx="312" cy="120" r="22" fill="#d9e4ff" stroke="${O}" stroke-width="5"/>
          <g data-part="calmEye"><circle cx="316" cy="121" r="12" fill="${c.eye}"/><circle cx="320" cy="116" r="4" fill="#fff"/></g>
          <g data-part="angry" style="opacity:0"><circle cx="316" cy="124" r="11" fill="${c.eye}"/><circle cx="320" cy="120" r="3.5" fill="#fff"/>
            <path d="M284 92 L 340 112" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M288 98 L 336 114 L 336 104 Z" fill="${c.body}"/></g>
        </svg>`,
      };
    }
    const wing = `<path d="M148 92 C 122 80, 74 88, 48 122 C 30 146, 26 158, 22 166 C 56 160, 96 146, 126 128 C 142 118, 150 106, 148 92 Z" fill="${c.wing}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M124 106 C 100 112, 76 126, 58 144 M128 118 C 104 128, 84 142, 70 154" fill="none" stroke="${c.sheen}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
    const leg = (part, x) => `<g data-part="${part}"><path d="M${x} 150 L ${x - 3} 194" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M${x} 150 L ${x - 3} 194" stroke="${c.leg}" stroke-width="5" stroke-linecap="round"/>
      <path d="M${x - 20} 198 h 32 M${x - 3} 196 l 14 -2" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 20} 198 h 32" stroke="${c.leg}" stroke-width="4" stroke-linecap="round"/>${v === 'band' && part === 'legR' ? `<rect x="${x - 10}" y="166" width="16" height="14" rx="3" fill="#ffc94d" stroke="${O}" stroke-width="3.5"/>` : ''}</g>`;
    const hx = 192, hy = 70;
    const head = `
        <g data-part="tiltg">
          <path d="M150 104 C 156 84, 170 72, 184 70 L 200 110 C 184 120, 164 118, 150 104 Z" fill="${c.body}"/>
          <circle cx="${hx}" cy="${hy}" r="${young ? 32 : 30}" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          ${young ? `<path d="M168 44 l 4 -12 l 6 10 l 6 -12 l 4 12" fill="${c.body}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` : ''}
          <path d="M172 52 q 14 -10 30 -4" fill="none" stroke="${c.sheen}" stroke-width="4" stroke-linecap="round" opacity=".6"/>
          <g data-part="gape" style="opacity:0"><path d="M214 72 L 250 66 L 250 96 Z" fill="#c2415e" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
          <g data-part="beakLow"><path d="M214 76 C 228 80, 240 82, ${young ? 240 : 250} 80 C 238 90, 226 92, 214 88 Z" fill="${c.beak}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
          <path d="M212 58 C 228 58, 244 64, ${young ? 244 : 256} 76 C 240 80, 226 80, 212 78 Z" fill="${c.beak}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M218 63 C 230 64, 240 68, 246 73" fill="none" stroke="#8ea4d6" stroke-width="3" stroke-linecap="round" opacity=".8"/>
          ${young ? `<circle cx="214" cy="80" r="5" fill="#ff9fb4" stroke="${O}" stroke-width="3"/>` : ''}
          <circle cx="200" cy="62" r="9" fill="#d9e4ff" stroke="${O}" stroke-width="3.5"/>
          <circle cx="201.5" cy="62.5" r="5.5" fill="${c.eye}"/><circle cx="203.5" cy="59.5" r="2" fill="#fff"/>
          <g data-part="lid"><circle cx="200" cy="62" r="10" fill="${c.body}"/><path d="M191 63 h 18" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
          <g data-part="angry" style="opacity:0"><path d="M186 46 L 212 56" stroke="${O}" stroke-width="7" stroke-linecap="round"/></g>
          <g data-part="ruff" style="opacity:0"><path d="M162 50 l -10 -16 l 14 6 l -2 -18 l 12 12 l 2 -16 l 8 16" fill="${c.body}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>
          <g data-part="caw" style="opacity:0"><path d="M264 56 l 18 -12 M268 76 h 22 M264 96 l 18 12" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/></g>
        </g>
        <g data-part="q" style="opacity:0"><text x="206" y="18" font-family="Nunito, Arial, sans-serif" font-weight="900" font-size="54" fill="#ffc94d" stroke="${O}" stroke-width="5" paint-order="stroke">?</text></g>`;
    const scold = [{ part: 'beakLow', rot: [0, 24], pivot: [214, 80] }, { part: 'gape', op: [0, 1] }, { part: 'angry', op: [0, 1] },
      { part: 'ruff', op: [0, 1] }, { part: 'caw', op: [0, 1], pivot: [256, 76], scale: [[0.4, 0.4], [1, 1]] }];
    return {
      w: 260, h: 210,
      pivots: { wingL: [146, 96], wingR: [144, 90], tail: [72, 128], head: [176, 100], body: [120, 150], legL: [108, 150], legR: [132, 150], lid: [0, 0] },
      bristle: v === 'tilt' ? [{ part: 'tiltg', rot: [0, -48], pivot: [180, 96] }, { part: 'q', op: [0, 1] }] : scold,
      svg: `<svg viewBox="0 0 260 210" width="260" height="210" overflow="visible">
        <g data-part="wingR"><path d="M150 86 C 128 66, 86 66, 60 88 C 86 100, 118 104, 150 98 Z" fill="${c.far}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        <g data-part="tail"><path d="M80 118 C 56 128, 26 146, 6 ${young ? 160 : 172} L 20 ${young ? 170 : 184} C 44 170, 70 152, 92 136 Z" fill="${c.far}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>
        ${leg('legL', 108)}${leg('legR', 134)}
        <g data-part="body">
          <path d="M68 124 C 64 96, 100 78, 142 78 C 178 80, 196 100, 190 128 C 184 152, 150 164, 118 160 C 90 156, 70 146, 68 124 Z" fill="${c.body}" stroke="${O}" stroke-width="5"/>
          ${young ? `<path d="M132 158 q 6 8 14 0 q 6 8 14 -2" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>` : ''}
        </g>
        <g data-part="wingL">${wing}</g>
        <g data-part="head">${head}</g>
      </svg>`,
    };
  }

  /* ---------- masked: person wearing a rubber mask (crows & faces, disguises). Person style (200 × 352), variant
     `<mask>-<colour>` with colour a–e like `person` (e.g. `danger-e`). `danger` = shaggy caveman mask (the "dangerous"
     face), `neutral` = calm pale mask, `flip` = the caveman mask worn upside down, `net` = caveman mask + hoop net on a
     pole held up to the right (hoop ≈ 160·scale px right of the figure, 300·scale px up). Walks/points like `person`.
     `face-danger` / `face-neutral` (140 × 160, centre anchor) = the mask alone. ---------- */
  function masked(variant) {
    const [m0, pc] = (variant || 'danger').split('-');
    const m = m0 || 'danger';
    const caveman = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
        <path d="M-58 -10 C -66 -56, -30 -74, 0 -72 C 34 -74, 68 -54, 58 -8 C 66 26, 52 58, 30 66 L -30 66 C -54 56, -66 26, -58 -10 Z" fill="#6b4a32" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-46 -20 C -46 -52, -22 -62, 0 -62 C 24 -62, 46 -52, 46 -20 C 48 18, 30 50, 0 52 C -30 50, -48 18, -46 -20 Z" fill="#e3b98f" stroke="${O}" stroke-width="5"/>
        <path d="M-42 -26 C -26 -40, -10 -38, -4 -28 C 4 -38, 24 -40, 42 -26 C 34 -14, 20 -18, 4 -16 L -4 -16 C -20 -18, -34 -14, -42 -26 Z" fill="#4a3020" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="-18" cy="-8" rx="9" ry="7" fill="#1a0f08"/><ellipse cx="18" cy="-8" rx="9" ry="7" fill="#1a0f08"/>
        <circle cx="-16" cy="-9" r="2.6" fill="#fff"/><circle cx="20" cy="-9" r="2.6" fill="#fff"/>
        <path d="M-10 0 C -12 12, -18 18, -10 22 C -4 24, 4 24, 10 22 C 18 18, 12 12, 10 0" fill="#d7a57a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-24 32 C -10 40, 10 40, 24 32 L 20 42 C 8 48, -8 48, -20 42 Z" fill="#fff8ee" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-12 34 v 10 M0 36 v 11 M12 34 v 10" stroke="${O}" stroke-width="2.5"/>
      </g>`;
    const calm = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
        <path d="M-46 -22 C -46 -54, -22 -64, 0 -64 C 24 -64, 46 -54, 46 -22 C 48 18, 30 52, 0 54 C -30 52, -48 18, -46 -22 Z" fill="#f4e6d4" stroke="${O}" stroke-width="5"/>
        <path d="M-30 -22 q 10 -8 20 0 M10 -22 q 10 -8 20 0" fill="none" stroke="#8a7560" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="-19" cy="-8" rx="7" ry="5" fill="#1a0f08"/><ellipse cx="19" cy="-8" rx="7" ry="5" fill="#1a0f08"/>
        <path d="M0 0 v 14 q -4 4 -8 2" fill="none" stroke="#b89a7c" stroke-width="4" stroke-linecap="round"/>
        <path d="M-14 30 q 14 8 28 0" fill="none" stroke="#8a7560" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="-30" cy="16" r="7" fill="#ffb3a8" opacity=".45"/><circle cx="30" cy="16" r="7" fill="#ffb3a8" opacity=".45"/>
      </g>`;
    if (m === 'face') {
      const f = pc === 'neutral' ? calm(70, 82, 1.05) : caveman(70, 86, 1.02);
      return { w: 140, h: 160, anchor: 'center', pivots: {}, svg: `<svg viewBox="0 0 140 160" width="140" height="160" overflow="visible">${f}</svg>` };
    }
    const c = PERSON[pc] || PERSON[m === 'neutral' ? 'b' : 'e'];
    const leg = (part, x) => `<g data-part="${part}"><rect x="${x}" y="250" width="30" height="92" rx="14" fill="${c.pants}" stroke="${O}" stroke-width="5"/><path d="M${x - 4} 330 h 40 a 8 8 0 0 1 8 8 v 4 a 6 6 0 0 1 -6 6 h -42 a 6 6 0 0 1 -6 -6 v -6 a 6 6 0 0 1 6 -6z" fill="${c.shoe}" stroke="${O}" stroke-width="4"/></g>`;
    const arm = (part, x) => `<g data-part="${part}"><rect x="${x}" y="158" width="26" height="100" rx="13" fill="${c.shirt}" stroke="${O}" stroke-width="5"/><circle cx="${x + 13}" cy="262" r="15" fill="${c.skin}" stroke="${O}" stroke-width="5"/></g>`;
    const stick = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L ${x2} ${y2}" stroke="${O}" stroke-width="36" stroke-linecap="round"/><path d="M${x1} ${y1} L ${x2} ${y2}" stroke="${c.shirt}" stroke-width="26" stroke-linecap="round"/>`;
    const armR = m === 'net'
      ? `<g data-part="armR">${stick(150, 172, 212, 150)}
          <path d="M210 152 L 262 -10" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M210 152 L 262 -10" stroke="#c98a57" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="274" cy="-52" rx="40" ry="46" fill="#86aef0" fill-opacity=".12" stroke="${O}" stroke-width="9"/>
          <ellipse cx="274" cy="-52" rx="40" ry="46" fill="none" stroke="#c9d6f2" stroke-width="4"/>
          <path d="M246 -84 L 302 -20 M240 -56 L 290 0 M258 -96 L 312 -40 M302 -84 L 246 -20 M310 -56 L 258 0 M290 -96 L 236 -40" stroke="#c9d6f2" stroke-width="2" opacity=".7"/>
          <circle cx="212" cy="150" r="15" fill="${c.skin}" stroke="${O}" stroke-width="5"/></g>`
      : arm('armR', 137);
    const face = m === 'neutral' ? calm(101, 90, 1.02) : m === 'flip' ? `<g transform="rotate(180 101 90)">${caveman(101, 86, 1)}</g>` : caveman(101, 90, 1);
    return {
      w: 200, h: 352,
      pivots: { legL: [81, 254], legR: [119, 254], armL: [52, 166], armR: [150, 166], head: [101, 140], body: [101, 250] },
      svg: `<svg viewBox="0 0 200 352" width="200" height="352" overflow="visible">
        ${m === 'net' ? '' : armR}${leg('legR', 104)}${leg('legL', 66)}
        <g data-part="body"><path d="M56 170 q 0 -22 22 -24 h 46 q 22 2 22 24 v 74 q 0 16 -16 16 h -58 q -16 0 -16 -16z" fill="${c.shirt}" stroke="${O}" stroke-width="5"/>
          <path d="M84 148 q 17 16 34 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
        ${arm('armL', 39)}
        <g data-part="head">
          ${c.long ? `<path d="M48 92 q -4 64 12 70 h 82 q 16 -6 12 -70z" fill="${c.hair}" stroke="${O}" stroke-width="5"/>` : ''}
          <circle cx="101" cy="88" r="52" fill="${c.skin}" stroke="${O}" stroke-width="5"/>
          <path d="M49 84 q 2 -50 52 -50 q 50 0 52 50 q -20 -26 -52 -24 q -34 -2 -52 24z" fill="${c.hair}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M50 92 h 102" stroke="${O}" stroke-width="3" opacity=".6"/>
          ${face}
        </g>
        ${m === 'net' ? armR : ''}
      </svg>`,
    };
  }

  return { cow, planet, globe, sun, person, bird, maze, jar, pterosaur, reindeer, mountain, plate, penguin, nest, shark, tree, bee, honey, comb, skin, cat, rocket, phone, lander, rope, wombat, scat, rock, gut, tower, balance, mistletoe, berry, branch, storm, college, temple, cactus, pineapple, sloth, torso, starship, launchtower, pairs, eyeview, flamingo, shrimp, onion, eye, plutomap, countrymap, probe, spine, heightboard, elephant, cloud, peanut, snow, otter, reflector, tides, shell, xmastree, ant, bust, geoid, sky, waggle, earworm, statue, cards, bridge, greatwall, seahorse, microbe, firework, calendar, janus, bubbly, cosmos, dino, tickle, crow, masked };
})();
