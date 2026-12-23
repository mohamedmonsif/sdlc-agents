#!/usr/bin/env node
// sdlc-agents status line: shows Claude plan usage and saves it for autopilot's helper-coder switch.
// Claude Code passes session JSON on stdin; rate_limits appears on Pro/Max after the first reply.
// Writes ~/.claude/sdlc-usage.json: {"five_hour": n, "seven_day": n, "at": epochSeconds}. Reads nothing else.
const fs = require("fs"), os = require("os"), path = require("path");
let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  let j = {};
  try { j = JSON.parse(input || "{}"); } catch (_) {}
  const rl = j.rate_limits || {};
  const pct = (w) => (w && typeof w.used_percentage === "number" ? Math.round(w.used_percentage) : null);
  const five = pct(rl.five_hour), week = pct(rl.seven_day);
  if (five !== null || week !== null) {
    const file = path.join(os.homedir(), ".claude", "sdlc-usage.json");
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file + ".tmp", JSON.stringify({ five_hour: five, seven_day: week, at: Math.floor(Date.now() / 1000) }));
      fs.renameSync(file + ".tmp", file);
    } catch (_) {}
  }
  const model = (j.model && j.model.display_name) || "Claude";
  const ctx = j.context_window && typeof j.context_window.used_percentage === "number"
    ? ` · ctx ${Math.round(j.context_window.used_percentage)}%` : "";
  const use = five !== null || week !== null ? ` · 5h ${five ?? "?"}% · week ${week ?? "?"}%` : "";
  process.stdout.write(`${model}${use}${ctx}`);
});
