const fs = require("node:fs");
const {pathToFileURL} = require("node:url");
const assert = require("node:assert/strict");
const {chromium} = require("playwright");
const sharp = require("sharp");
process.chdir(__dirname);
const out = "../../dist/carved/pilot/";
const clips = ["visit","idle","walk","rest"];

async function check() {
  const sheets = {};
  const grid = [];
  for (const id of clips) {
    const asset = fs.readFileSync(out + id + ".webp");
    sheets[id] = "data:image/webp;base64," + asset.toString("base64");
    const {data, info} = await sharp(asset).raw().toBuffer({resolveWithObject:true});
    const count = info.height / 112 * 12;
    const frames = Buffer.alloc(112*112*4*count);
    for (let i = 0; i < count; i++) {
      for (let y = 0; y < 112; y++) {
        const offset = 4*((Math.floor(i/12)*112+y)*info.width+(i%12)*112);
        data.copy(frames, (i*112+y)*448, offset, offset+448);
      }
    }
    const raw = {width:112, height:112*count, channels:4, pageHeight:112};
    if (id === "visit") {
      await sharp(frames, {raw}).webp({lossless:true, delay:42, loop:0}).toFile(out+"butterfly.webp");
      assert.equal((await sharp(out+"butterfly.webp").metadata()).pages, count);
    }
    for (const time of [0, .24, .43, .66, .82]) {
      const start = Math.floor(time*count)*112*448;
      const input = await sharp(frames.subarray(start,start+112*448), {raw:{width:112,height:112,channels:4}}).png().toBuffer();
      grid.push({input, left:grid.length%5*120+4, top:Math.floor(grid.length/5)*124+6});
    }
  }
  await sharp({create:{width:600,height:496,channels:3,background:"#eae6d7"}})
    .composite(grid).png().toFile(out+"sheet.png");
  const html = fs.readFileSync("pilot.html","utf8").replace("/*sheets*/",()=>JSON.stringify(sheets));
  const lib = require.resolve("three");
  const license = fs.readFileSync(require("node:path").resolve(lib, "../../LICENSE"), "utf8");
  const engine = "/*" + license + "*/\nconst exports = {};\n" + fs.readFileSync(lib, "utf8") + "\nconst THREE = exports;";
  const scene = engine + "\n" + require("./scene.cjs")();
  fs.writeFileSync(out+"index.html", html.replace("/*scene*/", () => scene.replaceAll("</script", "<\\/script")));
  const browser = await chromium.launch({channel:"chrome", args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({deviceScaleFactor:2, viewport:{width:1100,height:820}});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(pathToFileURL(out+"index.html").href);
    await page.waitForSelector("nav button");
    await page.locator("#play").click();
    await page.locator("input").press("Home");
    const detail = page.locator("#large");
    await detail.screenshot({path:out+"detail.png"});
    const resolution = await detail.evaluate(canvas => ({
      width:canvas.width, required:Math.ceil(canvas.clientWidth * devicePixelRatio)
    }));
    assert.ok(resolution.width >= resolution.required, JSON.stringify(resolution));
    assert.ok(await detail.evaluate(canvas => !!canvas.getContext("webgl2")), "大图必须直接渲染模型");
    assert.ok(await page.locator("#corner").evaluate(canvas => !!canvas.getContext("2d")));
    for (const [index, count] of [192,96,96,144].entries()) {
      await page.locator("nav button").nth(index).click();
      assert.equal(await page.locator("input").getAttribute("max"),String(count-1));
      await page.locator("#play").click();
      await page.locator("input").press("End");
      assert.ok((await page.locator("output").innerText()).includes(count+" / "+count));
      await page.locator("#play").click();
      await page.waitForFunction(()=>Number(document.querySelector("input").value)>1);
    }
    // 将鞋底投影和页角位移相加，检查实际屏幕坐标，避免两个播放器各自算步幅。
    await page.goto("about:blank");
    await page.setContent(html.replace("/*scene*/", () => (scene + `
      window.contact = () => boots.map(boot => ({
        height: boot.position.y,
        x: boot.localToWorld(V(0, 0, 0)).project(cam).x / 2
      }));
    `).replaceAll("</script", "<\\/script")));
    await page.waitForSelector("nav button");
    const drift = await page.evaluate(() => {
      select("walk");
      toggle(false);
      const anchors = [null, null];
      let max = 0;
      for (let i = 0; i < clip.count; i++) {
        position = i;
        draw();
        const shift = $("#corner").getBoundingClientRect().left;
        const feet = window.contact();
        if (feet.every(foot => foot.height > .001)) throw Error("双脚同时离地 " + i);
        feet.forEach(({height, x}, side) => {
          if (height > .001) {
            anchors[side] = null;
            return;
          }
          const pixel = x * $("#corner").clientWidth + shift;
          anchors[side] ??= pixel;
          max = Math.max(max, Math.abs(anchors[side] - pixel));
        });
      }
      return max;
    });
    console.log("支撑脚最大横移", drift);
    assert.ok(drift < .1, "支撑脚滑动 " + drift);
    await page.locator("nav button").first().click();
    await page.locator("#speed").click();
    await page.locator("#mirror").click();
    await page.locator("#theme").click();
    for (const width of [40,120,64]) {
      await page.getByText(String(width),{exact:true}).click();
      assert.equal(Math.round((await page.locator("#corner").boundingBox()).width),width);
    }
    await page.goto(pathToFileURL(out+"index.html").href + "#walk");
    await page.waitForSelector("nav button.active");
    assert.equal(await page.locator("nav button.active").innerText(), "转身走路");
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log("四项播放、暂停、拖到结尾、重播、切换尺寸及窄屏检查通过");
  } finally {
    await browser.close();
  }
}
check();
