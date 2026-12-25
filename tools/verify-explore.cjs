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
        window.playback = async (html, interrupt) => {
          player.cancel();
          const stage = document.getElementById("stage");
          stage.innerHTML = html;
          if (stage.firstChild instanceof HTMLImageElement)
            await stage.firstChild.decode();
          await player.start();
          const layer = shadow.querySelector("[data-toy]");
          if (!layer) throw Error("没有目标 " + html);
          const play = layer.dataset.play;
          for (let frame = 0; frame <= 360; frame++) {
            now += 1000 / 24;
            queue.splice(0).forEach((fn) => fn(now));
            if (frame === interrupt) {
              window.dispatchEvent(new Event("wheel"));
              break;
            }
            if (frame < (play === "snap" ? 150 : 310) && !player.active)
              throw Error("动作提前中断 " + play + " " + frame);
          }
          if (
            player.active ||
            CSS.highlights.size ||
            stage.getAnimations({ subtree: true }).length ||
            shadow.querySelector("[data-toy]") ||
            canvas.style.opacity
          )
            throw Error("未归位 " + play);
          return play;
        };
        window.testPickup = async (src) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          const slot = "pet-motion-bolt-pickup.webp";
          window.petAssets.bitmap = async () => createImageBitmap(image);
          player.configure({
            pet: { id: "bolt", assetRevision: "223", refs: { [slot]: true } },
            interactive: true,
          });
          const saved = Math.random;
          try {
            Math.random = () => 0.1;
            const html =
              '<span style="position:fixed;left:324px;top:327px">7</span>';
            for (const cut of [78, 160, 230, undefined])
              if ((await window.playback(html, cut)) !== "pickup")
                throw Error("未触发捡回");
            for (const left of [130, 410]) {
              const photo =
                '<img style="position:fixed;left:' +
                left +
                'px;top:182px;width:220px;height:160px" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">';
              for (const [random, expected] of [
                [0.9, "peel"],
                [0.02, "snap"],
              ]) {
                Math.random = () => random;
                for (const cut of [89, 108, undefined]) {
                  const actual = await window.playback(photo, cut);
                  if (actual !== expected)
                    throw Error(
                      left + " expected " + expected + " got " + actual,
                    );
                }
              }
            }
          } finally {
            Math.random = saved;
          }
        };
        window.nearby = async (html) => {
          player.cancel();
          const hit = document.createElement("div");
          hit.style.cssText = "position:absolute;inset:0;pointer-events:auto";
          shadow.append(hit);
          const stage = document.getElementById("stage");
          stage.innerHTML =
            html +
            '<button style="position:fixed;left:450px;top:404px"><svg width="14" height="14"><path d="M1 1L9 7L1 13"/></svg></button>';
          await Promise.all(
            [...stage.querySelectorAll("img")].map((img) => img.decode()),
          );
          await player.start();
          const advance = (ms) => {
            now += ms;
            queue.splice(0).forEach((fn) => fn(now));
          };
          advance(4000);
          const layer = shadow.querySelector("[data-toy]");
          const kind = layer?.dataset.toy;
          const picked = [...CSS.highlights.values()].map((h) =>
            [...h][0].toString(),
          );
          const untouched = stage.getAnimations({ subtree: true }).length === 0;
          if (kind === "image") {
            stage.querySelector("img").removeAttribute("src");
            advance(100);
            if (player.active) throw Error("图片失效未退出");
          }
          player.cancel();
          hit.remove();
          if (CSS.highlights.size || shadow.querySelector("[data-toy]"))
            throw Error("未清理");
          return { kind, picked, untouched };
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
          tick(2800);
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
    for (const [play, html] of [
      ["star", "★"],
      ["heart", "♥"],
      ["wonder", "?"],
      ["bounce", "0"],
      ["flip", "月"],
      ["coin", "7"],
      ["boomerang", "→"],
      ["pin", '<span style="background:gold">NEW</span>'],
      ["top", '<svg width="26" height="26"><path d="M1 0H25L12 25Z"/></svg>'],
      ["glasses", "“"],
      [
        "photo",
        '<img width=38 height=38 src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">',
      ],
      [
        "star",
        '<button><svg class="lucide-star" width="18" height="18"><path d="M1 1L15 11L2 17"/></svg></button>',
      ],
    ]) {
      const sample = html.startsWith("<") ? html : "<span>" + html + "</span>";
      assert.equal(
        await p.evaluate((html) => window.playback(html), sample),
        play,
      );
    }
    for (const f of [47, 56, 61, 129, 281])
      await p.evaluate((f) => window.playback("<span>星</span>", f), f);
    const date =
      '<time style="position:fixed;left:356px;top:310px;font:14px sans-serif">12月11日</time>';
    const photo =
      '<img style="position:fixed;left:270px;top:245px;width:220px;height:150px" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">';
    const check = (html) => p.evaluate((html) => window.nearby(html), html);
    const results = []; // Exercise sequentially with the previous pick retained.
    for (const html of [
      date,
      '<div style="cursor:pointer">' + date + "</div>",
      '<a href="#">' + photo + "</a>",
      "<section data-private>" + date + "</section>",
      '<div role="gridcell">' + date.replace("12月11日", "周五") + "</div>",
      '<a href="#">' +
        photo.replace("220px;height:150px", "56px;height:56px") +
        "</a>",
      "<div data-private>" + photo + "</div>",
      photo.replace(
        "270px;top:245px;width:220px;height:150px",
        "0;top:0;width:600px;height:460px",
      ) +
        '<div style="cursor:pointer">' +
        date +
        "</div>",
    ])
      results.push(await check(html));
    console.log(results);
    assert.deepEqual(
      results.map((r) => r.kind),
      ["char", "symbol", "image", "icon", "symbol", "image", "icon", "symbol"],
    );
    assert.equal(results[0].picked.length, 1);
    assert.ok(results.slice(1).every((r) => r.untouched && !r.picked.length));
    await p.evaluate(
      (src) => window.testPickup(src),
      "data:image/webp;base64," +
        fs.readFileSync(asset("bolt-parts/joint-pickup.webp"), "base64"),
    );
    console.log("Exploration playback, idle retry and nearby checks passed");
  } finally {
    await browser.close();
  }
})();
