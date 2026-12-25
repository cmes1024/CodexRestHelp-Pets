const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright");
const out = process.argv[2] || "/tmp/knee-study";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const mode of ["seat", "pickup", "wake"]) {
      const p = await browser.newPage();
      p.on("pageerror", (e) => console.error(e.message));
      await p.setContent("<canvas></canvas>");
      await p.addScriptTag({
        content:
          "(()=>{const exports={};" +
          fs.readFileSync(require.resolve("three"), "utf8") +
          ";window.THREE=exports})();",
      });
      for (const file of [
        "../../../characters/bolt/tools/pet-art.js",
        "../../../characters/bolt/tools/studio.js",
        "../../../characters/bolt/tools/bolt/model.js",
        ...(mode === "pickup"
          ? ["motion.js", "stage.js"]
          : ["../../../characters/bolt/tools/bolt/actions.js"]),
        "joint-study.js",
      ])
        await p.addScriptTag({ path: path.resolve(__dirname, file) });
      const count = await p.evaluate((mode) => {
        const scratch = document.createElement("canvas").getContext("2d");
        scratch.canvas.width = scratch.canvas.height = 240;
        const draw = renderer.render.bind(renderer);
        renderer.render = () => {};
        const pickup = mode === "pickup";
        if (pickup) setToy("photo");
        else {
          camera.left = -5.12;
          camera.right = 5.12;
          camera.top = 3.2;
          camera.bottom = -3.2;
          camera.position.set(0.02, 4.05, 18);
          camera.lookAt(0.02, 2.62, 0);
          camera.updateProjectionMatrix();
          camera.updateMatrixWorld();
          renderer.setSize(960, 600, false);
        }
        const count = pickup ? 100 : mode === "seat" ? 31 : 42;
        const sample = (i) => {
          if (pickup) return act((i + 128) / 24);
          if (mode === "seat") renderPet("seated", i, 96, scratch);
          else renderPet(8, i, 42, scratch);
        };
        // Reallocate a little of the lead-in and settle to loaded knee travel.
        // The endpoints and clip length remain the same.
        function seatClock(i) {
          if (pickup) return i;
          const f = mode === "seat" ? i : 41 - i;
          if (f < 0) return i;
          const knots = [
            [0, 0],
            [2, 4],
            [5, 7.5],
            [14, 14.5],
            [23, 21.5],
            [27, 25],
            [30, 30],
          ];
          const k = knots.findIndex(([x]) => x >= f);
          if (k <= 0) return i;
          const [x0, y0] = knots[k - 1],
            [x1, y1] = knots[k];
          const m = (n) => {
            let [xa, ya] = knots[Math.max(0, n - 1)],
              [xb, yb] = knots[Math.min(knots.length - 1, n + 1)];
            return (yb - ya) / (xb - xa);
          };
          const u = (f - x0) / (x1 - x0);
          const at =
            y0 +
            (y1 - y0) * u * u * (3 - 2 * u) +
            (x1 - x0) * u * (1 - u) * ((1 - u) * m(k - 1) - u * m(k));
          return mode === "seat" ? at : 41 - at;
        }
        const track = Array.from({ length: count }, (_, i) => {
          sample(seatClock(i));
          if (pickup) joinStride((i + 128) / 24);
          return recordKnees();
        });
        window.frameAt = (i, v) => {
          const state = sample(v ? seatClock(i) : i);
          const before = limbs.map((l) => l.ankle.getWorldPosition(V()));
          if (v && pickup) joinStride((i + 128) / 24);
          const info = v ? fitKnees(track, i) : { angles: recordKnees() };
          if (v)
            for (const [j, l] of limbs.entries())
              info.error = Math.max(
                info.error,
                before[j].distanceTo(l.ankle.getWorldPosition(V())),
              );
          draw(scene, camera);
          const canvas = document.createElement("canvas");
          canvas.width = 640;
          canvas.height = 400;
          const g = canvas.getContext("2d");
          if (pickup) stage(g, state, (i + 128) / 24);
          else {
            g.fillStyle = "#edf3ff";
            g.fillRect(0, 0, 640, 400);
            g.fillStyle = "#dae6f7";
            g.fillRect(0, 365, 640, 35);
          }
          g.drawImage(renderer.domElement, 0, 0, 640, 400);
          if (pickup) accents(g, state, (i + 128) / 24);
          return {
            ...info,
            data: canvas.toDataURL("image/webp", 0.97).split(",")[1],
          };
        };
        return count;
      }, mode);
      for (let v = 0; v < 2; v++) {
        const stats = [];
        for (let i = 0; i < count; i++) {
          const { data, ...rest } = await p.evaluate(
            ([i, v]) => frameAt(i, v),
            [i, v],
          );
          fs.writeFileSync(
            path.join(out, mode + v + "-" + i + ".webp"),
            Buffer.from(data, "base64"),
          );
          stats.push(rest);
        }
        const delta = stats
          .slice(1)
          .map((m, i) =>
            Math.max(
              ...m.angles.map(
                (a, j) => (Math.abs(a - stats[i].angles[j]) * 180) / Math.PI,
              ),
            ),
          );
        console.log(
          mode,
          v,
          "max angle step",
          Math.max(...delta).toFixed(2),
          "at",
          delta.indexOf(Math.max(...delta)) + 1,
          "error",
          Math.max(...stats.map((m) => m.error || 0)),
          "travel",
          Math.max(...stats.map((m) => m.travel || 0)),
        );
        fs.writeFileSync(
          path.join(out, mode + v + ".json"),
          JSON.stringify(stats),
        );
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
