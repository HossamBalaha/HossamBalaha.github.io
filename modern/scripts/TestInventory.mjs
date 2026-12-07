// Fixture test: the works-inventory builder against the real OpenAlex
// works shape (authorships[].author.display_name). Run from modern/.
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

// Extract the pure helpers from the hook source (they are module-scope
// functions before the hook definitions).
const hook = (await import("node:fs")).readFileSync("src/Hooks/UseScholarApi.js", "utf-8");
const start = hook.indexOf("function NormalizeTitle");
const end = hook.indexOf("// Export the live scholar-API hook");
const helpers = hook.slice(start, end).replace(/^\/\/ [^\n]*\n/gm, "");

// A minimal real-shape works payload (as returned by the works API):
// one self-authored work, one co-authored.
const works = [
  {
    authorships: [
      { author: { display_name: "Hossam Magdy Balaha" } },
      { author: { display_name: "Ayman El-Baz" } },
    ],
    cited_by_count: 183,
    open_access: { is_oa: true },
    primary_location: { source: { display_name: "Medical Image Analysis" } },
    publication_year: 2018,
    title: "Study A",
  },
  {
    authorships: [
      { author: { display_name: "Hossam Magdy Balaha" } },
      { author: { display_name: "Ayman El-Baz" } },
      { author: { display_name: "Manal Abdelwahab" } },
    ],
    cited_by_count: 20,
    open_access: { is_oa: false },
    primary_location: { source: { display_name: "IEEE Access" } },
    publication_year: 2020,
    title: "Study B",
  },
];

const test = helpers + "\n" + `
const result = BuildWorksInventory(${JSON.stringify(works)});
console.log(JSON.stringify({
  oa: result.ByOa,
  coAuthors: result.CoAuthors,
  latest: result.Latest,
  venues: result.Venues,
  byYear: result.ByYear,
  cited: result.CitedByTitle,
}, null, 1));
`;
writeFileSync("/tmp/inventory-test.mjs", test);
console.log(execSync("node /tmp/inventory-test.mjs", { encoding: "utf-8" }));
