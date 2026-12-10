import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const pass = process.argv[2] || "pass1";
const base = path.join(".shots", pass);
fs.mkdirSync("evidence/redesign/sheets", { recursive: true });
for (const page of fs
  .readdirSync(base, { withFileTypes: true })
  .filter((f) => f.isDirectory())) {
  const dir = path.join(base, page.name);
  const images = fs.readdirSync(dir).filter((f) => f.endsWith(".png"));
  for (let start = 0; start < images.length; start += 9) {
    const group = images.slice(start, start + 9);
    const tiles = [];
    for (let i = 0; i < group.length; i++) {
      const name = group[i];
      const thumb = await sharp(path.join(dir, name))
        .resize(420, 340, { fit: "contain", background: "#14171b" })
        .png()
        .toBuffer();
      const label = Buffer.from(
        `<svg width="420" height="28"><rect width="420" height="28" fill="#222833"/><text x="10" y="19" fill="white" font-family="Arial" font-size="12">${page.name} / ${name}</text></svg>`,
      );
      tiles.push(
        {
          input: thumb,
          left: (i % 3) * 420,
          top: Math.floor(i / 3) * 368 + 28,
        },
        { input: label, left: (i % 3) * 420, top: Math.floor(i / 3) * 368 },
      );
    }
    const out = `evidence/redesign/sheets/${pass}-${page.name}-${Math.floor(start / 9) + 1}.png`;
    await sharp({
      create: {
        width: 1260,
        height: Math.ceil(group.length / 3) * 368,
        channels: 4,
        background: "#14171b",
      },
    })
      .composite(tiles)
      .png()
      .toFile(out);
    console.log(out);
  }
}
