// Local, deterministic Chrome playback test. Run with Playwright installed.
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const asset = (name) =>
  path.resolve(
    __dirname,
    name.endsWith(".webp") ? "../pet-assets" : "../../CodexRestHelp/extension",
    name,
  );
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 600, height: 460 } });
    await p.setContent(
      '<div id="stage" style="position:fixed;left:220px;top:190px;font:26px monospace;color:green"></div><div id="host" style="position:fixed;left:320px;top:260px;width:120px;height:120px;pointer-events:none"></div>',
    );
    await p.addScriptTag({ path: asset("pet-explore.js") });
    await p.evaluate(
      ([src, low]) => {
        window.chrome.runtime = { id: "test" };
        window.petAssets = {
          load(img, id, slot) {
            img.src = slot.endsWith("-low.webp") ? low : src;
          },
        };
        let queue = [],
          now = 0;
        window.requestAnimationFrame = (fn) => {
          queue.push(fn);
          return queue.length;
        };
        performance.now = Date.now = () => now;
        let check;
        window.setInterval = (fn) => {
          check = fn;
          return 1;
        };
        const host = document.getElementById("host"),
          shadow = host.attachShadow({ mode: "closed" }),
          canvas = document.createElement("canvas");
        shadow.append(canvas);
        const player = globalThis.createBoltExplorer({
          host,
          shadow,
          canvas,
          ready: () => true,
          notify() {},
          playing() {},
        });
        player.configure({ pet: { id: "bolt" }, interactive: true });
        window.idleRetry = async () => {
          const stage = document.getElementById("stage");
          stage.innerHTML = "<input><span>果</span>";
          stage.firstChild.focus();
          now += 32000;
          await check();
          if (player.active) throw Error("输入框聚焦时不应探索");
          stage.replaceChildren();
          now += 2000;
          await check();
          if (player.active) throw Error("探测空白区域时不应开始播放");
          stage.innerHTML = "<span>果</span>";
          now += 8000;
          await check();
          if (player.active) throw Error("无目标时不应连续扫描");
          now += 8000;
          await check();
          if (!player.active) return false;
          player.cancel();
          now += 32000;
          await check();
          if (!player.active) throw Error("提前中断后未重试");
          now += 14000;
          queue.splice(0).forEach((fn) => fn(now));
          now += 32000;
          await check();
          if (player.active) throw Error("完整播放后应冷却");
          now += 89000;
          await check();
          if (!player.active) throw Error("冷却结束后未恢复");
          player.cancel();
          return true;
        };
        window.pose = async (left, top) => {
          player.cancel();
          const stage = document.getElementById("stage");
          stage.style.left = left + "px";
          stage.style.top = top + "px";
          stage.innerHTML = "<span>果</span>";
          await player.start();
          window.advance = (ms) => {
            now += ms;
            queue.splice(0).forEach((fn) => fn(now));
          };
          return shadow.querySelector("[data-toy]")?.dataset.reach;
        };
        window.sample = async (html, stop) => {
          const stage = document.getElementById("stage");
          stage.innerHTML = html;
          if (stage.firstChild instanceof HTMLImageElement)
            await stage.firstChild.decode();
          const original = stage.innerHTML;
          const tick = (ms) => {
            now += ms;
            queue.splice(0).forEach((fn) => fn(now));
          };
          await player.start();
          tick(4400);
          const kind = shadow.querySelector("[data-toy]")?.dataset.toy;
          const untouched =
            stage.getAnimations({ subtree: true }).length === 0 &&
            CSS.highlights.size === 0;
          if (stop) {
            tick(4600);
            window.dispatchEvent(new Event(stop));
            if (player.active) throw Error("延长段未及时停止");
          }
          tick(5800);
          tick(600);
          const stillPlaying = player.active && canvas.style.opacity === "0";
          tick(1000);
          const finished = !player.active && canvas.style.opacity === "";
          tick(3000);
          return {
            untouched,
            stillPlaying,
            finished,
            kind: kind || "none",
            restored:
              stage.innerHTML === original &&
              CSS.highlights.size === 0 &&
              stage.firstChild.getAnimations().length === 0 &&
              !player.active &&
              canvas.style.opacity === "",
          };
        };
      },
      ["explore", "low"].map(
        (id) =>
          "data:image/webp;base64," +
          fs.readFileSync(asset("pet-motion-bolt-" + id + ".webp"), "base64"),
      ),
    );
    for (const [kind, html] of [
      ["quote", '<span>"</span>'],
      ["char", "<span>果</span>"],
      [
        "icon",
        '<div role="group" tabindex="-1"><svg style="position:fixed;left:294px;top:284px" width="12" height="12"><circle r="5.5" cx="6" cy="6"/></svg></div>',
      ],
      [
        "icon",
        '<svg width="42" height="42"><circle cx="21" cy="21" r="18" fill="red"/></svg>',
      ],
      ["badge", '<span style="background:gold">NEW</span>'],
      [
        "image",
        '<img width=38 height=38 src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">',
      ],
      ["none", "<button>测试</button>"],
      [
        "char",
        '<main role="main" tabindex="-1"><article role="article">阅读更多内容</article></main>',
      ],
      ["char", '<section role="region"><h3 role="heading">消息</h3></section>'],
      ["none", "<section data-private><span>私密</span></section>"],
      ["none", '<div role="textbox">输入</div>'],
      ["none", '<input value="test">'],
      ["none", "<div contenteditable>test</div>"],
    ]) {
      for (const stop of [null, "scroll", "pointerdown", "keydown"]) {
        const state = await p.evaluate(
          ([html, stop]) => window.sample(html, stop),
          [html, stop],
        );
        assert.deepEqual(
          { kind: state.kind, restored: state.restored },
          { kind, restored: true },
          html + " " + stop,
        );
      }
    }
    const fixtures = [
      ["symbol", '<a href="#">内容</a>'],

      [
        "icon",
        '<button style="position:fixed;left:410px;top:350px;width:36px;height:36px;cursor:pointer;border-radius:50%"><svg style="pointer-events:none" width="16" height="16"><circle cx="8" cy="8" r="7" fill="gray"/></svg><sup style="position:absolute;top:0;right:0">44</sup></button>',
      ],
      [
        "icon",
        '<nav role="navigation" style="position:fixed;left:404px;top:288px;background:#101d1b"><a href="#test" style="display:grid;place-items:center;width:42px;height:42px;cursor:pointer"><svg style="pointer-events:none" width="14" height="14"><path fill="lime" d="M1 1H13V13H1Z"/></svg></a></nav>',
      ],
      [
        "symbol",
        '<div role="button" style="position:fixed;left:426px;top:331px;width:42px;height:42px;cursor:pointer">X</div>',
      ],
      [
        "symbol",
        '<div style="position:fixed;left:403px;top:370px;cursor:pointer"><sup>44</sup></div>',
      ],
      [
        "none",
        '<form><button><svg width="18" height="18"><circle r="6" cx="8" cy="8"/></svg></button></form>',
      ],
    ];
    for (const [kind, html] of fixtures) {
      const result = await p.evaluate(
        (html) => window.sample(html, "pointerdown"),
        html,
      );
      if (kind !== "none") {
        const full = await p.evaluate((html) => window.sample(html), html);
        assert.equal(full.kind, kind);
        assert(
          full.untouched && full.stillPlaying && full.finished && full.restored,
        );
      }
      assert.equal(result.kind, kind);
      assert(result.restored && result.untouched);
    }
    assert(
      await p.evaluate(() => window.idleRetry()),
      "首次无目标后应自动重试",
    );
    for (const [x, y, expected] of [
      [220, 190, "high"],
      [293, 353, "low"],
      [435, 353, "low"],
    ]) {
      assert.equal(
        await p.evaluate(([x, y]) => window.pose(x, y), [x, y]),
        expected,
      );
      for (const ms of [1920, 9080, 2100]) {
        await p.evaluate((ms) => window.advance(ms), ms);
        if (process.env.PREVIEW && ms !== 2100)
          await p.screenshot({
            path: "../pose" + x + "-" + ms + ".png",
            clip: { x: 135, y: 100, width: 425, height: 350 },
          });
      }
    }
    console.log("63 target checks and idle retry passed");
  } finally {
    await browser.close();
  }
})();
