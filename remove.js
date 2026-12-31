const fs = require("fs");
const file = "src/app/page.tsx";
let code = fs.readFileSync(file, "utf8");

function remove(pattern, label) {
  if (!pattern.test(code)) return console.log("Not found:", label);
  code = code.replace(pattern, "");
  console.log("Removed:", label);
}

remove(/^[ \t]*Sparkles,\r?\n/m, "Sparkles import");
remove(/^import \{ Badge \}.*\r?\n/m, "Badge import");
remove(/^[ \t]*<div className="inline-flex items-center gap-2 rounded-full[^\n]*\n\s*<Sparkles[^\n]*\n\s*Code of Duty Round 2[^\n]*\n\s*<\/div>\r?\n(\r?\n)?/m, "top badge");
remove(/^[ \t]*\{\/\* Roadmap[\s\S]*?(?=^[ \t]*\{\/\* Bottom CTA)/m, "roadmap section");

fs.writeFileSync(file, code);