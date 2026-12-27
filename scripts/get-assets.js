// Downloads the two button icons from Figma. The links expire 7 days after 24 Dec 2026.
const fs = require('fs');
const base = 'https://www.figma.com/api/mcp/asset/2cba75d3-2c0c-4603-adf0-776202187b66';
const files = { 'play.svg': '2b379eea7a3face9.svg', 'chevrons.svg': '55e0a86e3dbface1.svg' };

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  for (const [name, id] of Object.entries(files)) {
    const res = await fetch(`${base}/${id}`);
    if (!res.ok) throw new Error(`${name}: download failed (${res.status})`);
    fs.writeFileSync(`assets/${name}`, Buffer.from(await res.arrayBuffer()));
    console.log(`saved assets/${name}`);
  }
})();
