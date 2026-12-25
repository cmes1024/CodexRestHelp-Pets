const {execFileSync} = require("node:child_process");
for (const id of ["owl","draco","tick"]) {
  execFileSync(process.execPath, ["tools/build-companions.cjs", ...process.argv.slice(2)], {
    cwd: "characters/" + id, stdio: "inherit"
  });
}
