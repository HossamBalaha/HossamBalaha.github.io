// Find unclosed tags in the modern export HTML by walking it.
import { readFileSync } from "node:fs";

const html = readFileSync("/home/z/my-project/work/project/HossamBalaha.github.io/test-export/modern-export.html", "utf-8");

// Strip the <style> block and comments.
const body = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<!--[\s\S]*?-->/g, "");

const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>/g;
const voidTags = new Set(["br", "hr", "img", "meta", "link", "input", "area", "base", "col", "embed", "source", "track", "wbr"]);
const stack = [];
let match;
const problems = [];
while ((match = tagRe.exec(body))) {
  const raw = match[0];
  const name = match[1].toLowerCase();
  if (voidTags.has(name)) continue;
  if (name === "!doctype") continue;
  if (raw.startsWith("</")) {
    // Closing tag: pop until match (report mismatches).
    let found = -1;
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i].name === name) { found = i; break; }
    }
    if (found === -1) {
      problems.push({ pos: match.index, type: "stray-close", name, raw: raw.slice(0, 60) });
    } else {
      for (let i = stack.length - 1; i > found; i--) {
        problems.push({ pos: stack[i].pos, type: "unclosed", name: stack[i].name, raw: stack[i].raw.slice(0, 80), context: body.slice(stack[i].pos, stack[i].pos + 120).replace(/\s+/g, " ") });
      }
      stack.length = found;
    }
  } else {
    stack.push({ name, pos: match.index, raw });
  }
}
for (const frame of stack) {
  problems.push({ pos: frame.pos, type: "unclosed-at-end", name: frame.name, raw: frame.raw.slice(0, 80), context: body.slice(frame.pos, frame.pos + 120).replace(/\s+/g, " ") });
}
console.log("Problems:", problems.length);
for (const p of problems) {
  console.log("-", p.type, "<" + p.name + "> @", p.pos);
  console.log("   ", (p.context || p.raw));
}
