const DICTIONARY = [
  ['Pure White', 'White', '#FFFFFF'],
  ['Soft White', 'White', '#F5F5F3'],
  ['Warm White', 'White', '#F8F4EC'],
  ['Cool White', 'White', '#F0F4F8'],
  ['Ivory', 'Off-White', '#FFFFF0'],
  ['Cream', 'Off-White', '#FFF8DC'],
  ['Eggshell', 'Off-White', '#F0EAD6'],
  ['Light Gray', 'Light Gray', '#D4D4D8'],
  ['Silver Gray', 'Light Gray', '#C0C2C9'],
  ['Medium Gray', 'Gray', '#8E8E93'],
  ['Neutral Gray', 'Gray', '#808080'],
  ['Slate Gray', 'Gray', '#64748B'],
  ['Dark Gray', 'Dark Gray', '#4A4A4F'],
  ['Charcoal', 'Dark Gray', '#33363B'],
  ['Graphite', 'Dark Gray', '#27292D'],
  ['Jet Black', 'Black', '#121214'],
  ['True Black', 'Black', '#000000'],
  ['True Red', 'Red', '#DC2626'],
  ['Bright Red', 'Bright Red', '#EF233C'],
  ['Scarlet', 'Bright Red', '#E62E00'],
  ['Tomato Red', 'Red', '#E04735'],
  ['Cherry Red', 'Red', '#B91C1C'],
  ['Crimson', 'Red', '#A41623'],
  ['Brick Red', 'Dark Red', '#8F2D24'],
  ['Burgundy', 'Dark Red', '#6E1423'],
  ['Maroon', 'Dark Red', '#58111A'],
  ['Pale Pink', 'Light Pink', '#FADADD'],
  ['Blush Pink', 'Light Pink', '#F4C2C2'],
  ['Rose Pink', 'Pink', '#E56B8C'],
  ['Salmon', 'Pink', '#FA8072'],
  ['Dusty Rose', 'Pink', '#AC6B75'],
  ['Hot Pink', 'Bright Pink', '#EC268F'],
  ['Magenta', 'Bright Pink', '#D91B7A'],
  ['Raspberry', 'Dark Pink', '#A61C55'],
  ['Peach', 'Light Orange', '#FFCBA4'],
  ['Apricot', 'Light Orange', '#FBCEB1'],
  ['Coral', 'Orange', '#FF7F50'],
  ['Bright Orange', 'Bright Orange', '#FF6700'],
  ['Tangerine', 'Orange', '#F28500'],
  ['True Orange', 'Orange', '#EA580C'],
  ['Terracotta', 'Dark Orange', '#C65D3B'],
  ['Burnt Orange', 'Dark Orange', '#B54816'],
  ['Rust', 'Dark Orange', '#9E3B18'],
  ['Beige', 'Beige / Tan', '#E5D8C0'],
  ['Sand', 'Beige / Tan', '#D8C7A8'],
  ['Khaki', 'Beige / Tan', '#C3B091'],
  ['Warm Tan', 'Beige / Tan', '#C99E6E'],
  ['Taupe', 'Brown', '#8B7D70'],
  ['Light Brown', 'Light Brown', '#A67B5B'],
  ['Caramel', 'Light Brown', '#AF6E37'],
  ['Cinnamon', 'Brown', '#9A572D'],
  ['Medium Brown', 'Brown', '#734A2C'],
  ['Walnut Brown', 'Dark Brown', '#5C3A21'],
  ['Chocolate Brown', 'Dark Brown', '#4A2C18'],
  ['Espresso', 'Dark Brown', '#2A1A12'],
  ['Pale Yellow', 'Light Yellow', '#FEF9C3'],
  ['Butter Yellow', 'Light Yellow', '#FCEEA7'],
  ['Lemon Yellow', 'Bright Yellow', '#FDE018'],
  ['True Yellow', 'Yellow', '#EAB308'],
  ['Golden Yellow', 'Yellow', '#D99B00'],
  ['Amber Yellow', 'Yellow', '#FFBF00'],
  ['Mustard Yellow', 'Dark Yellow', '#B88914'],
  ['Ochre', 'Dark Yellow', '#A6781E'],
  ['Pale Mint', 'Light Green', '#D8F3DC'],
  ['Mint Green', 'Light Green', '#98E2B4'],
  ['Lime Green', 'Bright Green', '#65A30D'],
  ['Indicator Green', 'Bright Green', '#22C55E'],
  ['Spring Green', 'Green', '#2EA44F'],
  ['Grass Green', 'Green', '#3A8E3D'],
  ['Emerald Green', 'Green', '#059669'],
  ['Sage Green', 'Green', '#849B82'],
  ['Olive Green', 'Dark Green', '#5C662B'],
  ['Forest Green', 'Dark Green', '#1E5631'],
  ['Pine Green', 'Dark Green', '#134E3A'],
  ['Ice Cyan', 'Light Teal', '#CFFAFE'],
  ['Turquoise', 'Teal', '#2AC2B8'],
  ['Aqua', 'Teal', '#06B6D4'],
  ['True Teal', 'Teal', '#0D9488'],
  ['Deep Teal', 'Dark Teal', '#0F5E63'],
  ['Ice Blue', 'Light Blue', '#DBEAFE'],
  ['Baby Blue', 'Light Blue', '#A7C7E7'],
  ['Sky Blue', 'Light Blue', '#60A5FA'],
  ['Bright Blue', 'Bright Blue', '#2563EB'],
  ['Royal Blue', 'Blue', '#1D4ED8'],
  ['True Blue', 'Blue', '#1E5AA8'],
  ['Steel Blue', 'Blue', '#4682B4'],
  ['Denim Blue', 'Blue', '#3B5C85'],
  ['Navy Blue', 'Dark Blue', '#1B2E59'],
  ['Midnight Blue', 'Dark Blue', '#0F172A'],
  ['Pale Lavender', 'Light Purple', '#EDE9FE'],
  ['Lavender', 'Light Purple', '#C4B5FD'],
  ['Lilac', 'Light Purple', '#C8A2C8'],
  ['Orchid', 'Purple', '#B565C9'],
  ['True Purple', 'Purple', '#7C3AED'],
  ['Violet', 'Purple', '#6D28D9'],
  ['Indigo', 'Dark Purple', '#4338CA'],
  ['Royal Purple', 'Dark Purple', '#581C87'],
  ['Plum', 'Dark Purple', '#672958'],
];

const EXTRA_DICTS = {
  css: [
    ['Coral', 'Orange', '#FF7F50'],
    ['Crimson', 'Red', '#DC143C'],
    ['DodgerBlue', 'Bright Blue', '#1E90FF'],
    ['ForestGreen', 'Dark Green', '#228B22'],
    ['Gold', 'Yellow', '#FFD700'],
    ['HotPink', 'Bright Pink', '#FF69B4'],
    ['Indigo', 'Dark Purple', '#4B0082'],
    ['MediumSeaGreen', 'Green', '#3CB371'],
    ['MidnightBlue', 'Dark Blue', '#191970'],
    ['RebeccaPurple', 'Purple', '#663399'],
    ['RoyalBlue', 'Blue', '#4169E1'],
    ['SlateGray', 'Gray', '#708090'],
    ['Teal', 'Teal', '#008080'],
    ['Tomato', 'Red', '#FF6347'],
    ['Turquoise', 'Teal', '#40E0D0'],
  ],
  ral: [
    ['RAL 3020 Traffic Red', 'Red', '#CC0605'],
    ['RAL 2004 Pure Orange', 'Orange', '#E75B12'],
    ['RAL 1023 Traffic Yellow', 'Yellow', '#FAD201'],
    ['RAL 6018 Yellow Green', 'Bright Green', '#57A639'],
    ['RAL 6005 Moss Green', 'Dark Green', '#2F4538'],
    ['RAL 5015 Sky Blue', 'Blue', '#2271B3'],
    ['RAL 5002 Ultramarine Blue', 'Dark Blue', '#20214F'],
    ['RAL 4005 Blue Lilac', 'Purple', '#6C4675'],
    ['RAL 7016 Anthracite Grey', 'Dark Gray', '#293133'],
    ['RAL 9010 Pure White', 'White', '#FFFFFF'],
    ['RAL 9005 Jet Black', 'Black', '#0A0A0A'],
  ],
  pantone: [
    ['Classic Blue', 'Blue', '#0F4C81'],
    ['Living Coral', 'Orange', '#FF6F61'],
    ['Ultra Violet', 'Purple', '#5F4B8B'],
    ['Greenery', 'Bright Green', '#88B04B'],
    ['Rose Quartz', 'Light Pink', '#F7CAC9'],
    ['Serenity', 'Light Blue', '#92A8D1'],
    ['Marsala', 'Dark Red', '#964F4C'],
    ['Emerald', 'Green', '#009B77'],
    ['Tangerine Tango', 'Bright Orange', '#DD4124'],
    ['Peach Fuzz', 'Light Orange', '#FFBE98'],
    ['Mocha Mousse', 'Brown', '#A47864'],
  ],
};

const FAMILY_BM = {
  White: 'Putih',
  'Off-White': 'Putih Krim',
  'Light Gray': 'Kelabu Muda',
  Gray: 'Kelabu',
  'Dark Gray': 'Kelabu Gelap',
  Black: 'Hitam',
  Red: 'Merah',
  'Bright Red': 'Merah Terang',
  'Dark Red': 'Merah Gelap',
  'Light Pink': 'Merah Jambu Muda',
  Pink: 'Merah Jambu',
  'Bright Pink': 'Merah Jambu Terang',
  'Dark Pink': 'Merah Jambu Gelap',
  'Light Orange': 'Oren Muda',
  Orange: 'Oren',
  'Bright Orange': 'Oren Terang',
  'Dark Orange': 'Oren Gelap',
  'Beige / Tan': 'Kuning Air / Krim',
  'Light Brown': 'Coklat Muda',
  Brown: 'Coklat',
  'Dark Brown': 'Coklat Gelap',
  'Light Yellow': 'Kuning Muda',
  Yellow: 'Kuning',
  'Bright Yellow': 'Kuning Terang',
  'Dark Yellow': 'Kuning Gelap',
  'Light Green': 'Hijau Muda',
  Green: 'Hijau',
  'Bright Green': 'Hijau Terang',
  'Dark Green': 'Hijau Gelap',
  'Light Teal': 'Biru Kehijauan Muda',
  Teal: 'Biru Kehijauan',
  'Dark Teal': 'Biru Kehijauan Gelap',
  'Light Blue': 'Biru Muda',
  Blue: 'Biru',
  'Bright Blue': 'Biru Terang',
  'Dark Blue': 'Biru Gelap',
  'Light Purple': 'Ungu Muda',
  Purple: 'Ungu',
  'Dark Purple': 'Ungu Gelap',
};

const COPY = {
  en: {
    pick: 'Pick Color',
    ready: 'Ready',
    readyHint: 'Click Pick Color to sample any pixel on screen.',
    shadePrefix: 'Shade',
    speak: 'Speak',
    copyHex: 'Copy Hex',
    copied: 'Copied',
    recent: 'Recent Colors',
    clear: 'Clear',
    shades: 'Shades & Gradient',
    copyCss: 'Copy CSS',
    unsupported: 'EyeDropper API is not supported in this browser.',
    dark: 'Dark',
    light: 'Light',
    dictLabel: 'Names',
  },
  bm: {
    pick: 'Pilih Warna',
    ready: 'Sedia',
    readyHint: 'Tekan Pilih Warna untuk sampel mana-mana piksel di skrin.',
    shadePrefix: 'Tona',
    speak: 'Sebut',
    copyHex: 'Salin Hex',
    copied: 'Disalin',
    recent: 'Warna Terkini',
    clear: 'Padam',
    shades: 'Tona & Gradien',
    copyCss: 'Salin CSS',
    unsupported: 'EyeDropper tidak disokong dalam pelayar ini.',
    dark: 'Gelap',
    light: 'Cerah',
    dictLabel: 'Kamus',
  },
};

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

function rgbToLab(r, g, b) {
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const rl = lin(r), gl = lin(g), bl = lin(b);
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.072175;
  const z = (rl * 0.0193339 + gl * 0.119192 + bl * 0.9503041) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

function labToHex(lab) {
  const fy = (lab.l + 16) / 116;
  const fx = lab.a / 500 + fy;
  const fz = fy - lab.b / 200;
  const eps = 216 / 24389;
  const kap = 24389 / 27;
  const xr = Math.pow(fx, 3) > eps ? Math.pow(fx, 3) : (116 * fx - 16) / kap;
  const yr = lab.l > kap * eps ? Math.pow((lab.l + 16) / 116, 3) : lab.l / kap;
  const zr = Math.pow(fz, 3) > eps ? Math.pow(fz, 3) : (116 * fz - 16) / kap;
  const X = xr * 0.95047, Y = yr, Z = zr * 1.08883;
  const toSrgb = (c) => {
    const cl = Math.max(0, Math.min(1, c));
    const v = cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
    return Math.round(v * 255);
  };
  return rgbToHex(
    toSrgb(X * 3.2404542 - Y * 1.5371385 - Z * 0.4985314),
    toSrgb(-X * 0.969266 + Y * 1.8760108 + Z * 0.041556),
    toSrgb(X * 0.0556434 - Y * 0.2040259 + Z * 1.0572252)
  );
}

function deltaE2000(lab1, lab2) {
  const deg = Math.PI / 180;
  const rad = 180 / Math.PI;
  const C1 = Math.hypot(lab1.a, lab1.b);
  const C2 = Math.hypot(lab2.a, lab2.b);
  const meanC = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Math.pow(meanC, 7) / (Math.pow(meanC, 7) + 6103515625)));
  const a1p = (1 + G) * lab1.a;
  const a2p = (1 + G) * lab2.a;
  const C1p = Math.hypot(a1p, lab1.b);
  const C2p = Math.hypot(a2p, lab2.b);
  const h1p = C1p === 0 ? 0 : (Math.atan2(lab1.b, a1p) * rad + 360) % 360;
  const h2p = C2p === 0 ? 0 : (Math.atan2(lab2.b, a2p) * rad + 360) % 360;
  const dLp = lab2.l - lab1.l;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    const diff = h2p - h1p;
    dhp = Math.abs(diff) <= 180 ? diff : diff > 180 ? diff - 360 : diff + 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * deg);
  const meanLp = (lab1.l + lab2.l) / 2;
  const meanCp = (C1p + C2p) / 2;
  let meanhp = h1p + h2p;
  if (C1p * C2p !== 0) {
    meanhp = Math.abs(h1p - h2p) <= 180 ? (h1p + h2p) / 2 : h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2;
  }
  const T = 1 - 0.17 * Math.cos((meanhp - 30) * deg) + 0.24 * Math.cos(2 * meanhp * deg) + 0.32 * Math.cos((3 * meanhp + 6) * deg) - 0.2 * Math.cos((4 * meanhp - 63) * deg);
  const dTheta = 30 * Math.exp(-Math.pow((meanhp - 275) / 25, 2));
  const RC = 2 * Math.sqrt(Math.pow(meanCp, 7) / (Math.pow(meanCp, 7) + 6103515625));
  const SL = 1 + (0.015 * Math.pow(meanLp - 50, 2)) / Math.sqrt(20 + Math.pow(meanLp - 50, 2));
  const SC = 1 + 0.045 * meanCp;
  const SH = 1 + 0.015 * meanCp * T;
  const RT = -Math.sin(2 * dTheta * deg) * RC;
  return Math.sqrt(Math.pow(dLp / SL, 2) + Math.pow(dCp / SC, 2) + Math.pow(dHp / SH, 2) + RT * (dCp / SC) * (dHp / SH));
}

function precompute(list) {
  return list.map(([shade, family, hex]) => {
    const [r, g, b] = hexToRgb(hex);
    return { shade, family, hex, lab: rgbToLab(r, g, b) };
  });
}

const PRECOMPUTED_MAP = {
  everyday: precompute(DICTIONARY),
  css: precompute(EXTRA_DICTS.css),
  ral: precompute(EXTRA_DICTS.ral),
  pantone: precompute(EXTRA_DICTS.pantone),
};

function buildDescriptor(lab, lang) {
  const chroma = Math.hypot(lab.a, lab.b);
  const light =
    lab.l < 18 ? (lang === 'bm' ? 'sangat gelap' : 'very dark')
    : lab.l < 38 ? (lang === 'bm' ? 'gelap' : 'dark')
    : lab.l < 65 ? (lang === 'bm' ? 'sederhana' : 'medium')
    : lab.l < 84 ? (lang === 'bm' ? 'cerah' : 'light')
    : (lang === 'bm' ? 'sangat cerah' : 'very light');
  if (chroma < 7) return `${lang === 'bm' ? 'Neutral' : 'Neutral'}, ${light}`;
  const sat =
    chroma < 18 ? (lang === 'bm' ? 'Lembut' : 'Muted')
    : chroma < 36 ? (lang === 'bm' ? 'Sederhana lembut' : 'Soft')
    : chroma < 60 ? (lang === 'bm' ? 'Pekat' : 'Rich')
    : (lang === 'bm' ? 'Terang' : 'Vivid');
  return `${sat}, ${light}`;
}

function identifyColor(hex, dictId = 'everyday') {
  const [r, g, b] = hexToRgb(hex);
  const lab = rgbToLab(r, g, b);
  const list = PRECOMPUTED_MAP[dictId] || PRECOMPUTED_MAP.everyday;
  let best = list[0];
  let bestDist = Infinity;
  for (const item of list) {
    const d = deltaE2000(lab, item.lab);
    if (d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return { shade: best.shade, family: best.family, hex: hex.toUpperCase(), lab };
}

function buildLabShades(lab) {
  const targets = [16, 28, 40, 52, 66, 79, 91];
  const seen = new Set();
  const out = [];
  for (const l of targets) {
    const s = l < 25 || l > 82 ? 0.65 : 1.0;
    const h = labToHex({ l, a: lab.a * s, b: lab.b * s });
    if (!seen.has(h)) {
      seen.add(h);
      out.push(h);
    }
  }
  return out;
}

let lang = localStorage.getItem('wa-ext-lang') || 'en';
let theme = localStorage.getItem('wa-ext-theme') || 'light';
let dictId = localStorage.getItem('wa-ext-dict') || 'everyday';
let history = [];
try {
  history = JSON.parse(localStorage.getItem('wa-ext-history') || '[]');
} catch {
  history = [];
}
let lastResult = history[0] || null;

const langBtn = document.getElementById('langBtn');
const themeBtn = document.getElementById('themeBtn');
const pickBtn = document.getElementById('pickBtn');
const speakBtn = document.getElementById('speakBtn');
const copyBtn = document.getElementById('copyBtn');
const familyText = document.getElementById('familyText');
const shadeText = document.getElementById('shadeText');
const descText = document.getElementById('descText');
const hexText = document.getElementById('hexText');
const swatch = document.getElementById('swatch');
const recentSection = document.getElementById('recentSection');
const recentTitle = document.getElementById('recentTitle');
const clearRecentBtn = document.getElementById('clearRecentBtn');
const recentList = document.getElementById('recentList');
const shadesSection = document.getElementById('shadesSection');
const shadesTitle = document.getElementById('shadesTitle');
const shadesRow = document.getElementById('shadesRow');
const shadeStatus = document.getElementById('shadeStatus');
const gradBar = document.getElementById('gradBar');
const copyCssBtn = document.getElementById('copyCssBtn');
const dictLabel = document.getElementById('dictLabel');
const dictSelect = document.getElementById('dictSelect');

function displayFamily(fam) {
  return lang === 'bm' ? FAMILY_BM[fam] || fam : fam;
}

function renderAll() {
  const t = COPY[lang];
  document.documentElement.setAttribute('data-theme', theme);
  langBtn.textContent = lang === 'en' ? 'BM' : 'EN';
  themeBtn.textContent = theme === 'light' ? t.dark : t.light;
  pickBtn.textContent = t.pick;
  speakBtn.textContent = t.speak;
  copyBtn.textContent = t.copyHex;
  recentTitle.textContent = t.recent;
  clearRecentBtn.textContent = t.clear;
  shadesTitle.textContent = t.shades;
  copyCssBtn.textContent = t.copyCss;
  dictLabel.textContent = t.dictLabel;
  dictSelect.value = dictId;

  if (!lastResult) {
    familyText.textContent = t.ready;
    shadeText.textContent = t.readyHint;
    descText.textContent = '';
    hexText.textContent = '';
    swatch.style.background = '#f4f4f5';
    speakBtn.disabled = true;
    copyBtn.disabled = true;
    shadesSection.classList.add('hidden');
  } else {
    familyText.textContent = displayFamily(lastResult.family);
    shadeText.textContent = `${t.shadePrefix}: ${lastResult.shade}`;
    descText.textContent = buildDescriptor(lastResult.lab, lang);
    hexText.textContent = lastResult.hex;
    swatch.style.background = lastResult.hex;
    speakBtn.disabled = false;
    copyBtn.disabled = false;

    shadesSection.classList.remove('hidden');
    shadesRow.innerHTML = '';
    for (const hex of buildLabShades(lastResult.lab)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shade-btn';
      btn.style.background = hex;
      btn.setAttribute('aria-label', `Copy ${hex}`);
      btn.addEventListener('click', async () => {
        await navigator.clipboard.writeText(hex);
        shadeStatus.textContent = `${t.copied}: ${hex}`;
        shadeStatus.classList.remove('hidden');
        setTimeout(() => shadeStatus.classList.add('hidden'), 1400);
      });
      shadesRow.appendChild(btn);
    }
    gradBar.style.background = `linear-gradient(90deg, ${lastResult.hex}, #FFFFFF)`;
  }

  if (history.length > 0) {
    recentSection.classList.remove('hidden');
    recentList.innerHTML = '';
    for (const item of history) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'recent-chip';
      chip.innerHTML = `<span class="chip-dot" style="background:${item.hex}"></span><span>${displayFamily(item.family)}</span>`;
      chip.addEventListener('click', () => {
        lastResult = item;
        renderAll();
      });
      recentList.appendChild(chip);
    }
  } else {
    recentSection.classList.add('hidden');
  }
}

langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'bm' : 'en';
  localStorage.setItem('wa-ext-lang', lang);
  renderAll();
});

themeBtn.addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('wa-ext-theme', theme);
  renderAll();
});

pickBtn.addEventListener('click', async () => {
  if (!('EyeDropper' in window)) {
    shadeText.textContent = COPY[lang].unsupported;
    return;
  }
  try {
    const dropper = new window.EyeDropper();
    const res = await dropper.open();
    const identified = identifyColor(res.sRGBHex, dictId);
    lastResult = identified;
    history = [identified, ...history.filter((x) => x.hex !== identified.hex)].slice(0, 6);
    localStorage.setItem('wa-ext-history', JSON.stringify(history));
    renderAll();
  } catch {
    // User cancelled
  }
});

speakBtn.addEventListener('click', () => {
  if (!lastResult || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const fam = displayFamily(lastResult.family);
  const text =
    lang === 'bm'
      ? `${fam}, tona ${lastResult.shade}.`
      : `${fam}, ${lastResult.shade} shade.`;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'bm' ? 'ms-MY' : 'en-US';
  window.speechSynthesis.speak(u);
});

copyBtn.addEventListener('click', async () => {
  if (!lastResult) return;
  await navigator.clipboard.writeText(lastResult.hex);
  copyBtn.textContent = COPY[lang].copied;
  setTimeout(() => {
    copyBtn.textContent = COPY[lang].copyHex;
  }, 1200);
});

copyCssBtn.addEventListener('click', async () => {
  if (!lastResult) return;
  await navigator.clipboard.writeText(`background: linear-gradient(90deg, ${lastResult.hex}, #FFFFFF);`);
  copyCssBtn.textContent = COPY[lang].copied;
  setTimeout(() => {
    copyCssBtn.textContent = COPY[lang].copyCss;
  }, 1200);
});

clearRecentBtn.addEventListener('click', () => {
  history = [];
  localStorage.removeItem('wa-ext-history');
  renderAll();
});

dictSelect.addEventListener('change', (e) => {
  dictId = e.target.value;
  localStorage.setItem('wa-ext-dict', dictId);
  if (lastResult) {
    lastResult = identifyColor(lastResult.hex, dictId);
  }
  renderAll();
});

renderAll();
