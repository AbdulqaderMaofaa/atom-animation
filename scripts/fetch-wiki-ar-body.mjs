import fs from "fs";
import https from "https";

const displayNames = JSON.parse(
  fs.readFileSync("messages/elementArDisplayNames.json", "utf8")
);
const meta = JSON.parse(fs.readFileSync("messages/elementMeta.json", "utf8"));
const enSource = JSON.parse(
  fs.readFileSync("messages/elementSource.en.json", "utf8")
);

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(
        url,
        {
          headers: { "User-Agent": "atom-animation-i18n/1.0 (educational)" },
        },
        (res) => {
          let data = "";
          res.on("data", (c) => (data += c));
          res.on("end", () => {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              reject(e);
            }
          });
        }
      )
      .on("error", reject);
  });
}

async function fetchDescription(arTitle, fallback) {
  const url = `https://ar.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=true&explaintext=true&redirects=1&titles=${encodeURIComponent(arTitle)}&format=json`;
  try {
    const data = await fetchJson(url);
    const pages = data.query?.pages;
    const page = pages && Object.values(pages)[0];
    if (page && !page.missing && page.extract) {
      let description = page.extract.replace(/\s+/g, " ").trim();
      if (description.length > 1200) {
        description = description.slice(0, 1197) + "...";
      }
      return description;
    }
  } catch {
    /* ignore */
  }
  return fallback;
}

const names = Object.keys(meta);

const BATCH = 12;
const out = {};

for (let i = 0; i < names.length; i += BATCH) {
  const chunk = names.slice(i, i + BATCH);
  const results = await Promise.all(
    chunk.map((enName) => {
      const arTitle = displayNames[enName];
      const fallback = enSource[enName]?.description ?? "";
      return fetchDescription(arTitle, fallback);
    })
  );
  chunk.forEach((enName, j) => {
    const symbol = meta[enName]?.symbol ?? "";
    const arTitle = displayNames[enName];
    const titleAr = symbol ? `${arTitle} (${symbol})` : arTitle;
    out[enName] = { title: titleAr, description: results[j] };
  });
  process.stderr.write(".");
}

const json = JSON.stringify(out, null, 2);
fs.mkdirSync("messages", { recursive: true });
fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync("messages/elementsArBody.json", json);
fs.writeFileSync("src/data/elementsArBody.json", json);
process.stderr.write("\nwrote messages/elementsArBody.json and src/data/elementsArBody.json\n");
