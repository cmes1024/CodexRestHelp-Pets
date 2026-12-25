// Build from the source inventory in a clean directory. Never include unrelated
// files left by the user in their editable dist/CodexPets-v2.24 directory.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { resolve } from "node:path";

mkdirSync("dist", { recursive: true });
const stage = mkdtempSync(resolve("dist", ".library-"));
try {
  const name = "CodexPets-v2.24";
  execFileSync(
    process.execPath,
    ["tools/build-pet-library.js", resolve(stage, name)],
    { stdio: "inherit" },
  );
  execFileSync("zip", ["-qr", name + ".zip", name], { cwd: stage });
  renameSync(resolve(stage, name + ".zip"), resolve("dist", name + ".zip"));
} finally {
  rmSync(stage, { recursive: true, force: true });
}
