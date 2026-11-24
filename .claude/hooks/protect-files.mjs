// PreToolUse hook for Edit and Write: block changes to secrets, the database and the seed data.
// Claude Code sends the tool call as JSON on stdin. Exit code 2 blocks the call and passes the
// message on stderr back to Claude. Written in Node so it runs the same on macOS, Linux and Windows.
import { readFileSync } from "node:fs";

const PROTECTED = [
  { test: (p) => /(^|\/)\.env(\.|$)/.test(p), why: "it holds local secrets" },
  { test: (p) => p.endsWith(".db"), why: "it's the database; change data through the app or seed" },
  { test: (p) => p.includes("/backend/app/seed_data/"), why: "the demo data is shared by every test" },
  { test: (p) => p.includes("/.git/"), why: "Git's own files must not be edited directly" },
];

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0); // Nothing to check.
}

const filePath = String(input?.tool_input?.file_path ?? "").replaceAll("\\", "/");
const path = filePath.startsWith("/") ? filePath : `/${filePath}`;

for (const rule of PROTECTED) {
  if (rule.test(path)) {
    console.error(`Blocked by .claude/hooks/protect-files.mjs: ${filePath} is protected because ${rule.why}.`);
    process.exit(2);
  }
}
process.exit(0);
