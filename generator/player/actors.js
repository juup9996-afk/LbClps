/* 2D actors for the `stage` scene: flat SVG figures in the channel style. Every figure has named parts
   (data-part) that player.js moves frame by frame – legs (walk cycle), body (breathing), head (nod / nuzzle),
   tail, ear (flick) and lid (blink). Pivots are the rotation points of those parts in SVG coordinates.
   A new figure = a new function here with the same part names (parts it lacks are simply not animated). */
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

  return { cow };
})();
