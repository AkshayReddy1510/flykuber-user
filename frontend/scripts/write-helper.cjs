const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const write = (rel, content) => {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content.replace(/\r\n/g, "\n"), "utf8");
  console.log("wrote", rel);
};
module.exports = { write };
