import fs from "fs";

fs.mkdirSync("messages", { recursive: true });

const txt = fs.readFileSync("src/elementsData/elementsData.ts", "utf8");
const out = [];
const re =
  /name: "([^"]+)"[\s\S]*?title: "((?:[^"\\]|\\.)*)",\s*\n\s*description:\s*\n\s*"((?:[^"\\]|\\.)*)"/g;
let m;
while ((m = re.exec(txt)) !== null) {
  out.push({
    name: m[1],
    title: JSON.parse(`"${m[2].replace(/\\"/g, '"')}"`),
    description: JSON.parse(`"${m[3].replace(/\\"/g, '"')}"`),
  });
}
fs.writeFileSync(
  "messages/elementSource.en.json",
  JSON.stringify(
    Object.fromEntries(
      out.map((e) => [e.name, { title: e.title, description: e.description }])
    ),
    null,
    2
  )
);

const txt2 = fs.readFileSync("src/elementsData/elementsData.ts", "utf8");
const meta = {};
const reMeta = /name: "([^"]+)",\s*\n\s*symbol: "([^"]+)"/g;
let mm;
while ((mm = reMeta.exec(txt2)) !== null) {
  meta[mm[1]] = { symbol: mm[2] };
}
fs.writeFileSync("messages/elementMeta.json", JSON.stringify(meta, null, 2));
console.error("wrote messages/elementSource.en.json count", out.length);
