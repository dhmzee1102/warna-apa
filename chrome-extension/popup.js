const DICTIONARY = [
  ['Pure White', 'White', '#FFFFFF'],
  ['Soft White', 'White', '#F5F5F3'],
  ['Cream', 'Off-White', '#FFF8DC'],
  ['Light Gray', 'Light Gray', '#D4D4D8'],
  ['Medium Gray', 'Gray', '#8E8E93'],
  ['Dark Gray', 'Dark Gray', '#4A4A4F'],
  ['Charcoal', 'Dark Gray', '#33363B'],
  ['Jet Black', 'Black', '#121214'],
  ['True Red', 'Red', '#DC2626'],
  ['Bright Red', 'Bright Red', '#EF233C'],
  ['Crimson', 'Red', '#A41623'],
  ['Burgundy', 'Dark Red', '#6E1423'],
  ['Maroon', 'Dark Red', '#58111A'],
  ['Pale Pink', 'Light Pink', '#FADADD'],
  ['Rose Pink', 'Pink', '#E56B8C'],
  ['Hot Pink', 'Bright Pink', '#EC268F'],
  ['Peach', 'Light Orange', '#FFCBA4'],
  ['True Orange', 'Orange', '#EA580C'],
  ['Bright Orange', 'Bright Orange', '#FF6700'],
  ['Burnt Orange', 'Dark Orange', '#B54816'],
  ['Beige', 'Beige / Tan', '#E5D8C0'],
  ['Khaki', 'Beige / Tan', '#C3B091'],
  ['Medium Brown', 'Brown', '#734A2C'],
  ['Chocolate Brown', 'Dark Brown', '#4A2C18'],
  ['Pale Yellow', 'Light Yellow', '#FEF9C3'],
  ['True Yellow', 'Yellow', '#EAB308'],
  ['Mustard Yellow', 'Dark Yellow', '#B88914'],
  ['Mint Green', 'Light Green', '#98E2B4'],
  ['Lime Green', 'Bright Green', '#65A30D'],
  ['Spring Green', 'Green', '#2EA44F'],
  ['Forest Green', 'Dark Green', '#1E5631'],
  ['Olive Green', 'Dark Green', '#5C662B'],
  ['Turquoise', 'Teal', '#2AC2B8'],
  ['True Teal', 'Teal', '#0D9488'],
  ['Sky Blue', 'Light Blue', '#60A5FA'],
  ['Bright Blue', 'Bright Blue', '#2563EB'],
  ['Royal Blue', 'Blue', '#1D4ED8'],
  ['Navy Blue', 'Dark Blue', '#1B2E59'],
  ['Lavender', 'Light Purple', '#C4B5FD'],
  ['True Purple', 'Purple', '#7C3AED'],
  ['Royal Purple', 'Dark Purple', '#581C87'],
];

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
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
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function identifyColor(hex) {
  const [r, g, b] = hexToRgb(hex);
  const [l1, a1, b1] = rgbToLab(r, g, b);
  let best = DICTIONARY[0];
  let bestDist = Infinity;
  for (const item of DICTIONARY) {
    const [cr, cg, cb] = hexToRgb(item[2]);
    const [l2, a2, b2] = rgbToLab(cr, cg, cb);
    const d = Math.hypot(l1 - l2, a1 - a2, b1 - b2);
    if (d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return { shade: best[0], family: best[1], hex: hex.toUpperCase() };
}

const pickBtn = document.getElementById('pickBtn');
const speakBtn = document.getElementById('speakBtn');
const copyBtn = document.getElementById('copyBtn');
const familyText = document.getElementById('familyText');
const shadeText = document.getElementById('shadeText');
const hexText = document.getElementById('hexText');
const swatch = document.getElementById('swatch');

let lastResult = null;

pickBtn.addEventListener('click', async () => {
  if (!('EyeDropper' in window)) {
    shadeText.textContent = 'EyeDropper API is not supported in this browser.';
    return;
  }
  try {
    const dropper = new window.EyeDropper();
    const res = await dropper.open();
    const identified = identifyColor(res.sRGBHex);
    lastResult = identified;
    familyText.textContent = identified.family;
    shadeText.textContent = `Shade: ${identified.shade}`;
    hexText.textContent = identified.hex;
    swatch.style.background = identified.hex;
    speakBtn.disabled = false;
    copyBtn.disabled = false;
  } catch {
    // Cancelled by user
  }
});

speakBtn.addEventListener('click', () => {
  if (!lastResult || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(
    new SpeechSynthesisUtterance(`${lastResult.family}, ${lastResult.shade} shade.`)
  );
});

copyBtn.addEventListener('click', async () => {
  if (!lastResult) return;
  await navigator.clipboard.writeText(lastResult.hex);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => {
    copyBtn.textContent = 'Copy Hex';
  }, 1200);
});
