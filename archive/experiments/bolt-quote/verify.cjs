const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ viewport: { width: 700, height: 670 } });
    p.on("pageerror", (e) => console.log(e.message));
    await p.addInitScript(() => {
      window.queue = [];
      window.requestAnimationFrame = (fn) => {
        queue.push(fn);
        return queue.length;
      };
      performance.now = () => 0;
    });
    await p.goto(
      require("url").pathToFileURL(
        require("path").resolve(process.argv[2] || "preview.html"),
      ).href,
    );
    await p.waitForFunction(
      () => document.querySelector("#msg").textContent !== "",
      null,
      { polling: 60 },
    );
    const seek = async (i) =>
      p.evaluate((i) => {
        queue.splice(0).forEach((fn) => fn((1000 * i) / 24 + 0.1));
        return [
          CSS.highlights.size,
          document.querySelector("#sample").textContent,
          document.querySelector("#msg").textContent,
        ];
      }, i);
    for (const i of [0, 46, 65, 111, 168, 206]) {
      const [hidden, text] = await seek(i);
      assert.equal(hidden, Number(i >= 46 && i < 168));
      assert.equal(text, '"540857324"');
    }
    for (const event of ["scroll", "wheel", "keydown", "pointerdown", "blur"]) {
      await p.evaluate(() => run());
      assert.equal((await seek(110))[0], 1);
      await p.evaluate((e) => window.dispatchEvent(new Event(e)), event);
      assert.equal((await seek(111))[0], 0);
    }
    await p.evaluate(() => run());
    await seek(80);
    await p.evaluate(() => {
      document.querySelector("#sample").textContent = "new text";
    });
    assert.equal((await seek(81))[0], 0);
    assert.equal(
      await p.evaluate(() => document.querySelector("#sample").textContent),
      "new text",
    );
    console.log("restore ok");
  } finally {
    await b.close();
  }
})();
