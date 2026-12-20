import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const version =
  process.argv[2] ??
  JSON.parse(
    execFileSync("npm", ["view", "@earendil-works/pi-coding-agent@latest", "version", "--json"], {
      encoding: "utf8",
    }),
  );
if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error("Expected a stable Pi version");
}
const ai = JSON.parse(
  execFileSync("npm", ["view", `@earendil-works/pi-ai@${version}`, "version", "--json"], {
    encoding: "utf8",
  }),
);
if (ai !== version) throw new Error("Pi AI and coding-agent versions must match");
const dirs = [
  "apps/desktop",
  "packages/pi-sdk-driver",
  ...readdirSync(resolve(root, "examples/desktop-extensions"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => `examples/desktop-extensions/${entry.name}`),
];
for (const dir of dirs) {
  const path = resolve(root, dir, "package.json");
  const source = readFileSync(path, "utf8");
  const next = source.replace(
    /("@earendil-works\/pi-(?:coding-agent|ai)": )"[^"]+"/g,
    `$1"${version}"`,
  );
  if (next !== source) writeFileSync(path, next);
}
console.log(`Pi coding-agent and pi-ai pinned to ${version}`);
