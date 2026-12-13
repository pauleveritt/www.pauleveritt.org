// One-off: make the default 1200x630 social sharing image.
//
//   node scripts/make-og-image.mjs
//
// Run it locally and commit the PNG: the fonts come from this machine.
import sharp from "sharp";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="warm" cx="85%" cy="10%" r="55%">
      <stop offset="0" stop-color="#c2410c" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cool" cx="10%" cy="100%" r="45%">
      <stop offset="0" stop-color="#155e75" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0f172a"/>
  <rect width="1200" height="630" fill="url(#warm)"/>
  <rect width="1200" height="630" fill="url(#cool)"/>
  <text x="90" y="250" font-family="Georgia, serif" font-size="96" fill="#f8fafc">Paul Everitt</text>
  <text x="90" y="355" font-family="Georgia, serif" font-style="italic" font-size="84" fill="#fdba74">AI Our Way</text>
  <text x="92" y="440" font-family="Helvetica, Arial, sans-serif" font-size="34" fill="#cbd5e1">AI engineering you own: spec-driven agents, local models, Python.</text>
  <text x="92" y="560" font-family="Menlo, monospace" font-size="28" fill="#94a3b8">pauleveritt.org</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile("public/img/og-default.png");
console.log("Wrote public/img/og-default.png");
