import {execFileSync} from "node:child_process";
for (const id of ["owl","draco","tick"]) {
  execFileSync(process.execPath, ["tools/sync-pet-icons.js"], {
    cwd: "characters/" + id, stdio: "inherit"
  });
}
