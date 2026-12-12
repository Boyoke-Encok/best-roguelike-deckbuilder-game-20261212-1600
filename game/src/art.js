// All art in LANTERNFALL is drawn here as inline SVG: no image files, no network.
// Creatures are layered shapes with a shared lantern-lit palette; card art is a
// glyph over a painted gradient scene with drowned-tower silhouettes.

let uid = 0;
const nextId = () => `g${++uid}`;

// ---- small glyph icons (24x24, currentColor) ----
const ICONS = {
  lantern: '<path d="M12 2v3M8 5h8l1 3H7zM7 8h10v9H7zM8 17h8l-1 3H9z"/><circle cx="12" cy="12.5" r="2.6" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 3l7 2.5V11c0 5-3 8.4-7 10-4-1.6-7-5-7-10V5.5z"/><path d="M12 6v12M8.5 8.5L12 7l3.5 1.5"/>',
  flare: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M12 17v4M6 20l2-2M18 20l-2-2"/>',
  hook: '<path d="M15 3v9a5 5 0 1 1-5-5"/><path d="M15 3l-2.5 3M15 3l2.5 3M10 12l-2-2"/>',
  flame: '<path d="M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C13.5 7.5 13 5 12 3z"/>',
  wave: '<path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0"/>',
  drop: '<path d="M12 3c3 4.5 6 8 6 11a6 6 0 1 1-12 0c0-3 3-6.5 6-11z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>',
  beam: '<circle cx="7" cy="12" r="3"/><path d="M10 9l11-4M10 15l11 4M11 12h10"/>',
  chart: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10c4-2 6 2 10 0M14 4v16M8 16l3-3 3 3"/>',
  fog: '<path d="M5 9h13M3 13h16M6 17h12M8 5h9"/>',
  heart: '<path d="M12 20s-7-4.3-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.7-9 9-9 9z"/>',
  jelly: '<path d="M5 12a7 7 0 0 1 14 0z"/><path d="M7 12c0 3-1.5 3-1.5 6M12 12v7M17 12c0 3 1.5 3 1.5 6"/>',
  sword: '<path d="M5 19L16 8M14 4l6 6-3 1-4-4zM5 15l4 4M4 20l1-1"/>',
  shell: '<path d="M12 4a8 8 0 1 1-8 8"/><path d="M12 8a4.5 4.5 0 1 1-4.5 4.5"/><circle cx="12" cy="12.5" r="1.4" fill="currentColor" stroke="none"/>',
  eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="3"/>',
  wind: '<path d="M4 8h10a3 3 0 1 0-3-3M3 13h14a3 3 0 1 1-3 3M5 18h7"/>',
  bell: '<path d="M12 4a6 6 0 0 1 6 6c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10a6 6 0 0 1 6-6z"/><circle cx="12" cy="19" r="1.8"/><path d="M12 4V2.5"/>',
  bolt: '<path d="M13 2L5 13h5l-1 9 8-11h-5z"/>',
  key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M17 6l3 3M14.5 8.5l2.5 2.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M15 9.2c-.7-1-4.8-1.2-4.8 1 0 2.6 5.6 1.2 5.6 3.8 0 2.2-4.4 2-5.3.8"/>',
  anchor: '<circle cx="12" cy="5" r="2.2"/><path d="M12 7.5V21M5 13c0 5 3 8 7 8s7-3 7-8M5 13H3m2 0l-1.5 3M19 13h2m-2 0l1.5 3M8 10.5h8"/>',
};

export function icon(name, size = 24, color = 'currentColor') {
  const body = ICONS[name] || ICONS.flare;
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// Painted card-art scene: gradient sky/water, tower silhouette, big glyph in a glow.
export function cardArt(card) {
  const id = nextId();
  const h = card.hue;
  return `<svg class="card-art-svg" viewBox="0 0 120 78" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${h},55%,34%)"/><stop offset=".62" stop-color="hsl(${h + 24},60%,18%)"/>
      <stop offset="1" stop-color="hsl(${h + 40},65%,10%)"/></linearGradient>
      <radialGradient id="${id}r"><stop offset="0" stop-color="hsla(${h},95%,78%,.95)"/>
      <stop offset=".45" stop-color="hsla(${h},90%,60%,.45)"/><stop offset="1" stop-color="hsla(${h},90%,55%,0)"/></radialGradient></defs>
    <rect width="120" height="78" fill="url(#${id})"/>
    <circle cx="92" cy="15" r="8" fill="hsla(${h},80%,85%,.8)"/>
    <path d="M6 78 L14 30 h7 l3 48z M12 30 l4.5-9 L21 30z" fill="rgba(6,12,20,.55)"/>
    <rect x="15" y="34" width="4" height="6" fill="hsla(44,95%,68%,.95)"/>
    <path d="M0 66 q10-6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V78 H0z" fill="rgba(4,10,18,.5)"/>
    <path d="M0 72 q10-5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V78 H0z" fill="rgba(3,8,15,.65)"/>
    <circle cx="60" cy="38" r="30" fill="url(#${id}r)"/>
    <g transform="translate(41,19) scale(1.58)" fill="none" stroke="hsl(${h},95%,88%)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[card.icon] || ICONS.flare}</g>
  </svg>`;
}

// ---- creatures ----
// Each returns inner SVG for a 200x170 stage, drawn around (100, 92).
function eyes(x, y, gap, r = 4, color = '#ffe9a8') {
  return `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>
    <circle cx="${x - gap}" cy="${y}" r="${r * 0.45}" fill="#10131c"/><circle cx="${x + gap}" cy="${y}" r="${r * 0.45}" fill="#10131c"/>`;
}
function teeth(x, y, n, w, h, dir = 1, color = '#f4ecd8') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const tx = x + i * w;
    s += `<path d="M${tx} ${y} l${w / 2} ${h * dir} l${w / 2} ${-h * dir}z" fill="${color}"/>`;
  }
  return s;
}

const CREATURES = {
  crab: (h) => `
    <g stroke="hsl(${h},45%,26%)" stroke-width="7" stroke-linecap="round" fill="none">
      <path d="M52 108 L24 128 M56 122 L30 146 M148 108 L176 128 M144 122 L170 146"/></g>
    <ellipse cx="100" cy="102" rx="56" ry="38" fill="hsl(${h},62%,42%)"/>
    <ellipse cx="100" cy="90" rx="48" ry="28" fill="hsl(${h},68%,52%)"/>
    <path d="M58 84 q42-20 84 0 M64 104 q36-14 72 0" stroke="hsl(${h},55%,32%)" stroke-width="4" fill="none"/>
    <circle cx="34" cy="66" r="21" fill="hsl(${h},65%,48%)"/><circle cx="166" cy="66" r="21" fill="hsl(${h},65%,48%)"/>
    <path d="M20 52 q14-14 26-4 l-12 12z M180 52 q-14-14-26-4 l12 12z" fill="hsl(${h},70%,58%)"/>
    <path d="M84 66 V46 M116 66 V46" stroke="hsl(${h},50%,30%)" stroke-width="5" stroke-linecap="round"/>
    ${eyes(100, 42, 16, 6)}
    <path d="M84 118 q16 8 32 0" stroke="#3a1408" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  eel: (h) => `
    <path d="M22 132 C60 70 96 150 128 92 C146 60 168 66 182 48" fill="none" stroke="hsl(${h},55%,34%)" stroke-width="26" stroke-linecap="round"/>
    <path d="M22 132 C60 70 96 150 128 92 C146 60 168 66 182 48" fill="none" stroke="hsl(${h},65%,46%)" stroke-width="16" stroke-linecap="round"/>
    <path d="M40 108 q10-16 24-18 M84 122 q12-8 14-22 M132 84 q14-4 20-16" stroke="hsla(${h},90%,72%,.8)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="178" cy="52" rx="24" ry="17" fill="hsl(${h},60%,42%)" transform="rotate(-24 178 52)"/>
    ${teeth(182, 62, 4, 6, 8)}${eyes(172, 44, 9, 4.5)}`,
  jelly: (h) => `
    <g stroke="hsla(${h},85%,72%,.85)" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M62 92 c-4 22 6 30 0 52 M84 98 c-2 24 6 32 2 54 M106 98 c2 24-6 32-2 54 M128 92 c4 22-6 30 0 52"/></g>
    <path d="M42 94 a58 52 0 0 1 116 0 q-14 10-29 0 q-14 10-29 0 q-15 10-29 0 q-15 10-29 0z" fill="hsla(${h},70%,58%,.88)"/>
    <path d="M58 82 a44 38 0 0 1 84 0 q-42 12-84 0z" fill="hsla(${h},85%,74%,.75)"/>
    <circle cx="78" cy="58" r="6" fill="hsla(${h},95%,85%,.9)"/><circle cx="112" cy="48" r="4.5" fill="hsla(${h},95%,85%,.9)"/>
    <circle cx="126" cy="70" r="5" fill="hsla(${h},95%,85%,.8)"/>${eyes(100, 76, 15, 5, '#fff3ff')}`,
  snail: (h) => `
    <path d="M28 142 q60-16 118-4 l18 4 q6 8-4 10 H36 q-14 0-8-10z" fill="hsl(${h},40%,44%)"/>
    <path d="M150 138 q4-34 26-44 l6 16 q-14 12-16 30z" fill="hsl(${h},42%,50%)"/>
    <path d="M172 96 l8-18 M184 100 l14-14" stroke="hsl(${h},40%,38%)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="181" cy="75" r="6" fill="#ffe9a8"/><circle cx="200" cy="83" r="6" fill="#ffe9a8"/>
    <circle cx="88" cy="92" r="54" fill="hsl(${h + 60},45%,36%)"/>
    <circle cx="88" cy="92" r="42" fill="hsl(${h + 60},52%,46%)"/>
    <circle cx="88" cy="92" r="29" fill="hsl(${h + 60},48%,38%)"/>
    <circle cx="88" cy="92" r="17" fill="hsl(${h + 60},58%,52%)"/>
    <circle cx="88" cy="92" r="7" fill="hsl(${h + 60},50%,34%)"/>
    <path d="M44 66 a54 54 0 0 1 44-26" stroke="hsla(50,90%,80%,.55)" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  angler: (h) => `
    <path d="M96 44 q26-30 58-26" stroke="hsl(${h},45%,40%)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="160" cy="20" r="17" fill="hsla(48,100%,70%,.35)"/><circle cx="160" cy="20" r="8" fill="#ffd968"/>
    <ellipse cx="96" cy="100" rx="66" ry="48" fill="hsl(${h},48%,30%)"/>
    <ellipse cx="88" cy="88" rx="54" ry="36" fill="hsl(${h},55%,38%)"/>
    <path d="M34 104 q40 26 92 8 q-8 24-44 24 q-40 0-48-32z" fill="#1b1026"/>
    ${teeth(46, 108, 8, 9, 13)}${teeth(52, 130, 7, 9, -10)}
    <path d="M150 84 l34-18-8 34z M40 70 l-22-16 4 30z" fill="hsl(${h},55%,44%)"/>
    ${eyes(88, 70, 20, 6, '#bfe9ff')}`,
  ray: (h) => `
    <path d="M100 128 q4 26-14 38" stroke="hsl(${h},45%,40%)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M100 34 C140 44 178 70 192 96 C160 92 138 104 122 128 C112 140 88 140 78 128 C62 104 40 92 8 96 C22 70 60 44 100 34z" fill="hsl(${h},42%,36%)"/>
    <path d="M100 48 C130 56 158 74 172 92 C146 88 128 98 116 116 C108 126 92 126 84 116 C72 98 54 88 28 92 C42 74 70 56 100 48z" fill="hsl(${h},50%,46%)"/>
    <circle cx="70" cy="76" r="4" fill="hsla(${h},90%,82%,.8)"/><circle cx="130" cy="76" r="4" fill="hsla(${h},90%,82%,.8)"/>
    <circle cx="100" cy="64" r="3.4" fill="hsla(${h},90%,82%,.8)"/>
    ${eyes(100, 92, 14, 5, '#e6dcff')}
    <path d="M88 112 q12 7 24 0" stroke="#17102a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  mimic: (h) => `
    <rect x="42" y="84" width="116" height="58" rx="8" fill="hsl(${h},52%,32%)"/>
    <rect x="42" y="84" width="116" height="16" rx="8" fill="hsl(${h},58%,42%)"/>
    <path d="M42 86 q58-52 116 0 q-58 16-116 0z" fill="hsl(${h},55%,38%)"/>
    <path d="M50 84 q50-14 100 0 l-4 14 q-46-12-92 0z" fill="#2a1408"/>
    ${teeth(58, 90, 8, 11, 12)}
    <path d="M84 108 q16 20 34 4 q-4 18-18 18 q-14 0-16-22z" fill="#c94f6d"/>
    <rect x="92" y="96" width="16" height="22" rx="3" fill="#e8b84b"/><circle cx="100" cy="105" r="3.4" fill="#5a3a08"/>
    <path d="M42 104 h116 M58 84v58 M142 84v58" stroke="rgba(0,0,0,.35)" stroke-width="4"/>
    ${eyes(100, 62, 24, 6)}`,
  keeper: (h) => keeperFigure(h, true),
  octopus: (h) => `
    <g stroke="hsl(${h},52%,40%)" stroke-width="13" fill="none" stroke-linecap="round">
      <path d="M56 108 q-26 18-14 40 q8 14 22 6"/><path d="M80 118 q-10 26 4 38"/>
      <path d="M120 118 q10 26-4 38"/><path d="M144 108 q26 18 14 40 q-8 14-22 6"/></g>
    <path d="M46 112 a54 58 0 0 1 108 0 q-54 14-108 0z" fill="hsl(${h},55%,46%)"/>
    <path d="M62 84 a40 42 0 0 1 76 0 q-38 10-76 0z" fill="hsl(${h},62%,56%)"/>
    <circle cx="76" cy="58" r="5" fill="hsla(${h},90%,82%,.8)"/><circle cx="122" cy="50" r="4" fill="hsla(${h},90%,82%,.8)"/>
    ${eyes(100, 88, 17, 6, '#ffe3f2')}
    <path d="M88 106 q12 6 24 0" stroke="#33102a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g transform="translate(150,118)"><path d="M0-16 a13 13 0 0 1 26 0 l3 10 H-3z" fill="#e8b84b"/><circle cx="13" cy="0" r="4" fill="#b8862e"/></g>`,
  turtle: (h) => `
    <ellipse cx="52" cy="132" rx="22" ry="11" fill="hsl(${h},42%,38%)" transform="rotate(-18 52 132)"/>
    <ellipse cx="150" cy="132" rx="22" ry="11" fill="hsl(${h},42%,38%)" transform="rotate(18 150 132)"/>
    <circle cx="172" cy="92" r="17" fill="hsl(${h},45%,46%)"/>
    <path d="M28 128 a74 62 0 0 1 144 0z" fill="hsl(${h},45%,34%)"/>
    <path d="M44 124 a58 48 0 0 1 112 0z" fill="hsl(${h},52%,44%)"/>
    <path d="M100 66 l26 18-8 30 H82 l-8-30z M74 84 l-24 10 12 24 M126 84 l24 10-12 24" fill="none" stroke="hsl(${h},45%,28%)" stroke-width="4"/>
    <path d="M52 92 a58 48 0 0 1 30-24" stroke="hsla(90,80%,82%,.5)" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eyes(174, 88, 7, 4)}`,
  widow: (h) => `
    <path d="M100 30 C70 60 58 110 48 152 h104 C142 110 130 60 100 30z" fill="hsl(${h},38%,26%)"/>
    <path d="M100 40 C78 66 68 108 62 148 h76 C132 108 122 66 100 40z" fill="hsl(${h},42%,34%)"/>
    <ellipse cx="100" cy="64" rx="21" ry="26" fill="#e8e2f2"/>
    <path d="M78 58 a22 26 0 0 1 44 0 l-4-24 a20 16 0 0 0-36 0z" fill="hsl(${h},45%,20%)"/>
    <circle cx="92" cy="64" r="3.2" fill="#241433"/><circle cx="108" cy="64" r="3.2" fill="#241433"/>
    <path d="M94 80 q6 4 12 0" stroke="#8a4a63" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M66 108 q-22 10-28 30 M134 108 q22 10 28 30" stroke="hsl(${h},40%,30%)" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="104" r="6" fill="#c9b8e8"/><path d="M100 88 v10" stroke="#c9b8e8" stroke-width="3"/>`,
  leviathan: (h) => `
    <path d="M8 150 q24-14 48 0 t48 0 t48 0 t48 0 V170 H8z" fill="hsla(${h},70%,30%,.55)"/>
    <path d="M30 148 C20 92 52 44 104 34 C150 26 186 52 192 84 C196 108 178 124 150 126 L64 132 C44 132 34 128 30 148z" fill="hsl(${h},52%,30%)"/>
    <path d="M44 128 C40 84 66 52 106 44 C142 37 172 56 178 82 C160 70 128 66 98 74 C68 82 50 102 44 128z" fill="hsl(${h},58%,40%)"/>
    <path d="M66 46 l-14-26 30 12z M104 36 l-4-30 24 20z M142 42 l8-28 16 26z" fill="hsl(${h},60%,52%)"/>
    <path d="M58 112 q58 22 118 4 q-10 26-58 26 q-48 0-60-30z" fill="#0d1c2c"/>
    ${teeth(70, 118, 9, 11, 15)}${teeth(78, 140, 8, 11, -12)}
    <circle cx="128" cy="74" r="10" fill="#ffd968"/><circle cx="128" cy="74" r="4.4" fill="#10131c"/>
    <path d="M112 58 q16-8 32 0" stroke="hsl(${h},55%,22%)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="56" cy="88" r="4" fill="hsla(${h},90%,80%,.7)"/><circle cx="76" cy="70" r="3" fill="hsla(${h},90%,80%,.7)"/>`,
};

function keeperFigure(h, dark = false) {
  const cloak = dark ? `hsl(${h},40%,24%)` : `hsl(${h},48%,34%)`;
  const cloak2 = dark ? `hsl(${h},45%,32%)` : `hsl(${h},55%,44%)`;
  return `
    <ellipse cx="100" cy="156" rx="44" ry="8" fill="rgba(0,0,0,.4)"/>
    <path d="M100 44 C76 62 66 108 60 152 h80 C134 108 124 62 100 44z" fill="${cloak}"/>
    <path d="M100 54 C84 70 76 108 72 148 h56 C124 108 116 70 100 54z" fill="${cloak2}"/>
    <path d="M84 92 h32 M80 118 h40" stroke="rgba(0,0,0,.3)" stroke-width="4"/>
    <rect x="86" y="104" width="28" height="7" rx="3" fill="#8a5a24"/><rect x="96" y="103" width="8" height="9" fill="#e8b84b"/>
    <circle cx="100" cy="42" r="17" fill="${dark ? '#cfd6e8' : '#f0c8a0'}"/>
    <path d="M78 38 q22-20 44 0 l4 6 H74z" fill="${dark ? '#232c44' : '#5a3d1e'}"/>
    <rect x="88" y="16" width="24" height="16" rx="4" fill="${dark ? '#2c3757' : '#6e4a22'}"/>
    ${dark ? '<circle cx="93" cy="43" r="2.6" fill="#a8c8ff"/><circle cx="107" cy="43" r="2.6" fill="#a8c8ff"/>' :
      '<circle cx="93" cy="43" r="2.4" fill="#2a1a10"/><circle cx="107" cy="43" r="2.4" fill="#2a1a10"/><path d="M94 52 q6 4 12 0" stroke="#8a5a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>'}
    <path d="M82 58 q18 10 36 0 l-4 12 q-14 6-28 0z" fill="${dark ? '#4a3a6e' : '#c94f3d'}"/>
    <path d="M124 84 q26 4 32 26" stroke="${cloak2}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="160" cy="122" r="26" fill="hsla(44,100%,66%,.32)"/>
    <g transform="translate(146,102)"><rect x="4" y="6" width="20" height="26" rx="3" fill="none" stroke="#e8b84b" stroke-width="3.4"/>
      <path d="M6 6 h16 l-3-6 H9z M8 32 h12 l-2 6 H10z" fill="#e8b84b"/>
      <circle cx="14" cy="19" r="6" fill="#ffd968"/><circle cx="14" cy="19" r="2.8" fill="#fff3c4"/></g>
    <path d="M76 84 q-20 12-22 34" stroke="${cloak2}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
}

export function creatureSVG(kind, hue, cls = '') {
  const body = kind === 'hero' ? keeperFigure(hue) : (CREATURES[kind] || CREATURES.crab)(hue);
  return `<svg class="creature ${cls}" viewBox="0 0 200 170" aria-hidden="true">${body}</svg>`;
}

// Small scene art for events / rest / shop headers.
export function sceneSVG(kind) {
  const scenes = {
    shrine: '<rect x="70" y="30" width="60" height="80" rx="30" fill="#3d2c14"/><rect x="80" y="42" width="40" height="56" rx="20" fill="#241a0c"/><circle cx="100" cy="66" r="12" fill="#ffd968"/><path d="M100 84v14M88 98h24" stroke="#e8b84b" stroke-width="4"/>',
    archive: '<rect x="34" y="26" width="132" height="92" fill="#2c2114"/><path d="M34 56h132M34 88h132" stroke="#17100a" stroke-width="5"/><g fill="#7a5a34"><rect x="44" y="34" width="12" height="20"/><rect x="60" y="32" width="10" height="22"/><rect x="120" y="64" width="12" height="22"/><rect x="80" y="94" width="12" height="20"/></g><rect x="96" y="92" width="44" height="22" fill="#4a351c"/><circle cx="118" cy="103" r="4" fill="#e8b84b"/>',
    gull: '<ellipse cx="100" cy="88" rx="52" ry="30" fill="#dfe6ee"/><circle cx="146" cy="62" r="20" fill="#eef3f8"/><path d="M162 62 l34 8-32 10z" fill="#e8a33d"/><circle cx="150" cy="58" r="4" fill="#10131c"/><path d="M60 80 q40-26 78-6 q-36 22-78 6z" fill="#b9c6d4"/><path d="M40 128 h120" stroke="#5a4632" stroke-width="7" stroke-linecap="round"/>',
    mirror: '<ellipse cx="100" cy="76" rx="52" ry="58" fill="#9fd4e8" opacity=".85"/><ellipse cx="100" cy="76" rx="42" ry="48" fill="#cfeef8"/><path d="M76 110 q24-40 48-64" stroke="#ffffff" stroke-width="9" opacity=".65" stroke-linecap="round"/><ellipse cx="100" cy="76" rx="52" ry="58" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    wreck: '<path d="M30 104 h140 l-18 26 H52z" fill="#5a3d22"/><rect x="92" y="44" width="7" height="62" fill="#3d2a16"/><path d="M99 48 l44 34 H99z" fill="#e8dcc2"/><path d="M92 56 L58 88 h34z" fill="#d8c8a8"/><path d="M16 136 q20-10 40 0 t40 0 t40 0 t40 0" stroke="#3d7ea6" stroke-width="6" fill="none" stroke-linecap="round"/>',
    choir: '<g fill="#bfe0f2"><circle cx="58" cy="62" r="13"/><circle cx="100" cy="50" r="15"/><circle cx="142" cy="62" r="13"/></g><path d="M34 128 q66-34 132 0" stroke="#7ab8d8" stroke-width="6" fill="none"/><path d="M58 75 v34 M100 65 v40 M142 75 v34" stroke="#8fc8e4" stroke-width="9" stroke-linecap="round"/><path d="M20 140 q20-10 40 0 t40 0 t40 0 t40 0" stroke="#3d7ea6" stroke-width="6" fill="none" stroke-linecap="round"/>',
    rest: '<path d="M100 118 c10-26-22-34-14-62 12 10 14 20 12 30 8-8 8-18 6-28 20 16 26 38 12 60z" fill="#ff9a3d"/><path d="M100 118 c6-16-12-22-8-38 8 8 10 14 8 22 6-6 6-12 4-18 12 12 14 24 6 34z" fill="#ffd968"/><path d="M62 128 l76-14 M62 114 l76 14" stroke="#5a3d22" stroke-width="9" stroke-linecap="round"/>',
    shop: '<path d="M36 58 h128 l-10-26 H46z" fill="#8a3d4a"/><path d="M36 58 q16 14 32 0 q16 14 32 0 q16 14 32 0 q16 14 32 0" fill="#a34a58"/><rect x="48" y="76" width="104" height="52" fill="#3d2c1c"/><rect x="60" y="88" width="22" height="28" fill="#e8b84b"/><rect x="92" y="88" width="22" height="28" fill="#7ab8d8"/><rect x="124" y="88" width="22" height="28" fill="#c94f6d"/>',
    treasure: '<rect x="44" y="72" width="112" height="52" rx="8" fill="#6e4a22"/><path d="M44 74 a56 34 0 0 1 112 0z" fill="#8a5f2c"/><rect x="92" y="66" width="16" height="26" rx="3" fill="#e8b84b"/><circle cx="100" cy="78" r="4" fill="#5a3a08"/><circle cx="70" cy="58" r="9" fill="#ffd968"/><circle cx="128" cy="54" r="7" fill="#ffd968"/>',
  };
  return `<svg class="scene-art" viewBox="0 0 200 150" aria-hidden="true">${scenes[kind] || scenes.shrine}</svg>`;
}

// Drowned tower backdrop silhouette used behind title / map / combat.
export function backdropSVG() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="bgsky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1626"/><stop offset=".55" stop-color="#0d2233"/><stop offset="1" stop-color="#081420"/>
    </linearGradient>
    <radialGradient id="bgmoon"><stop offset="0" stop-color="rgba(255,233,168,.9)"/><stop offset=".4" stop-color="rgba(255,217,104,.28)"/><stop offset="1" stop-color="rgba(255,217,104,0)"/></radialGradient></defs>
    <rect width="1280" height="720" fill="url(#bgsky)"/>
    <circle cx="1085" cy="108" r="150" fill="url(#bgmoon)"/><circle cx="1085" cy="108" r="42" fill="#f4e3b2"/>
    <g fill="rgba(255,255,255,.75)"><circle cx="120" cy="70" r="2"/><circle cx="300" cy="44" r="1.6"/><circle cx="520" cy="86" r="2.2"/>
    <circle cx="720" cy="52" r="1.6"/><circle cx="880" cy="96" r="2"/><circle cx="200" cy="150" r="1.5"/><circle cx="640" cy="140" r="1.5"/>
    <circle cx="60" cy="220" r="1.8"/><circle cx="1220" cy="210" r="1.8"/><circle cx="430" cy="120" r="1.4"/></g>
    <g fill="#0a1a29"><path d="M-20 720 L60 420 L150 520 L240 380 L330 540 L420 440 L520 600 L640 470 L760 590 L880 430 L990 560 L1100 460 L1300 620 L1300 720z"/></g>
    <g><path d="M1046 720 L1062 300 h46 l16 420z" fill="#16304a"/><path d="M1054 300 l31-52 31 52z" fill="#16304a"/><path d="M1058 430 h54 M1054 520 h62 M1050 610 h70" stroke="rgba(159,195,216,.28)" stroke-width="5"/>
    <rect x="1072" y="316" width="26" height="34" fill="#ffd968" opacity=".92"/>
    <path d="M1098 333 L1280 268 v130z" fill="rgba(255,217,104,.13)"/>
    <rect x="1078" y="400" width="14" height="20" fill="#ffca55" opacity=".75"/><rect x="1078" y="470" width="14" height="20" fill="#ffca55" opacity=".5"/>
    <rect x="1078" y="540" width="14" height="20" fill="#ffca55" opacity=".35"/></g>
    <path d="M0 648 q80-26 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 V720 H0z" fill="rgba(10,44,66,.72)"/>
    <path d="M0 682 q80-22 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 V720 H0z" fill="rgba(6,30,48,.85)"/>
    <g stroke="rgba(159,212,232,.35)" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M90 664 h70M330 690 h90M620 666 h76M900 694 h88M1140 668 h72"/></g>
  </svg>`;
}
