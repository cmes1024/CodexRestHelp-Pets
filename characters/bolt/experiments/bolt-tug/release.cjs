const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright");
const out = path.resolve(__dirname, "../../pet-assets/bolt-parts");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const mode of ["seated", "pickup", "wake", "sleep"]) {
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
        "../../tools/pet-art.js",
        "../../tools/studio.js",
        "../../tools/bolt/model.js",
        ...(mode === "pickup"
          ? ["motion.js", "stage.js"]
          : ["../../tools/bolt/actions.js"]),
        "joint-study.js",
      ])
        await p.addScriptTag({ path: path.resolve(__dirname, file) });
      const result = await p.evaluate((mode) => {
        const scratch = document.createElement("canvas").getContext("2d");
        scratch.canvas.width = scratch.canvas.height = 240;
        const draw = renderer.render.bind(renderer);
        renderer.render = () => {};
        const pickup = mode === "pickup";
        if (pickup) setToy("photo");
        const count = pickup
          ? 336
          : mode === "seated"
            ? 96
            : mode === "wake"
              ? 42
              : 72;
        const sample = (i) => {
          if (pickup) {
            const t = (i - 36) / 24;
            const state = act(t);
            joinStride(t);
            star.visible = false;
            dropShadow.visible = false;
            return state;
          }
          renderPet(
            mode === "sleep" ? 4 : mode === "wake" ? 8 : "seated",
            i,
            count,
            scratch,
          );
        };
        // Reallocate a little of the lead-in and settle to loaded knee travel.
        // The endpoints and clip length remain the same.
        function seatClock(i) {
          if (pickup || mode === "sleep") return i;
          const f = mode === "seated" ? i : 41 - i;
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
          return mode === "seated" ? at : 41 - at;
        }
        const track = Array.from({ length: count }, (_, i) => {
          sample(seatClock(i));
          return recordKnees();
        });
        const canvas = document.createElement("canvas"),
          w = pickup ? 192 : 240,
          cols = pickup ? 16 : 8;
        canvas.width = cols * w;
        canvas.height = Math.ceil(count / cols) * w;
        const g = canvas.getContext("2d"),
          positions = [];
        for (let i = 0; i < count; i++) {
          const state = sample(seatClock(i));
          const info = fitKnees(track, i);
          if (info.error > 0.0001) throw Error("ankle");
          draw(scene, camera);
          let left = 0,
            top = 0,
            size = 720;
          if (pickup) {
            const cx = projectPoint(torso.getWorldPosition(V()))[0];
            positions.push(
              [cx, ...state.s, star.rotation.z, star.rotation.y].map(
                (v) => +v.toFixed(3),
              ),
            );
            left = (cx - 187.5) * 1.5;
            top = 12.5 * 1.5;
            size = 375 * 1.5;
          }
          if (!pickup) {
            g.putImageData(resolveBoltCell(renderer.domElement),(i%cols)*w,Math.floor(i/cols)*w);
            continue;
          }
          g.drawImage(
            renderer.domElement,
            left,
            top,
            size,
            size,
            (i % cols) * w,
            Math.floor(i / cols) * w,
            w,
            w,
          );
        }
        return {
          positions,
          webp: canvas.toDataURL("image/webp", 0.9).split(",")[1],
        };
      }, mode);
      fs.writeFileSync(
        path.join(out, "joint-" + mode + ".webp"),
        mode === "sleep"
          ? require("./sleep-marks.cjs")(Buffer.from(result.webp, "base64"))
          : Buffer.from(result.webp, "base64"),
      );
      if (mode === "pickup")
        fs.writeFileSync(
          path.join(__dirname, "positions.json"),
          JSON.stringify(result.positions),
        );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
