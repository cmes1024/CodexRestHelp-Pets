const fs = require("node:fs");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const {chromium} = require("playwright");
const {pathToFileURL} = require("node:url");
process.chdir(__dirname);
const location = "../../dist/carved/life/";
const score = require("../dialogue/score.cjs");

async function verify() {
  const clips = require("./repertoire.cjs");
  for (const key of [...Object.keys(require("../../pet.json").clips), "rest", "visit"]) {
    assert.ok(clips[key], "缺少基础动作 " + key);
  }
  assert.equal(Object.keys(clips).length, 31);
  for (const story of score.scenes) {
    const clip = clips[story.id];
    assert.equal(clip.cues.length, 4);
    assert.ok(clip.cues.every(c => c.index < clip.count && c.lines.length));
  }
  const edge = (id, frame) => sharp(location + id + ".webp").extract({
    left:frame%16*clips[id].cell + (clips[id].cell-112)/2,
    top:Math.floor(frame/16)*clips[id].cell + clips[id].cell-120, width:112, height:112
  }).raw().toBuffer();
  const neutral = await edge("nursery",0);
  for (const [id, clip] of Object.entries(clips)) {
    if (clip.cues) {
      for (const frame of [0,clip.count-1]) {
        const data = await edge(id,frame);
        const delta = data.reduce((sum,v,i) => sum + (i%4===3 ? Math.abs(v-neutral[i]) : 0), 0);
        assert.ok(delta / 255 < 12, id + " 道具在边界帧仍然可见 " + frame + " " + delta/255);
      }
    }
    const {width, height, hasAlpha} = await sharp(location + id + ".webp").metadata();
    assert.ok(hasAlpha && width === clip.columns * clip.cell && width*height <= 16000000);
    assert.equal(height, clip.cell * Math.ceil(clip.count / clip.columns));
  }
  const browser = await chromium.launch({channel:"chrome", args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({deviceScaleFactor:2, viewport:{width:1100,height:850}});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(pathToFileURL(location+"index.html").href);
    await page.waitForSelector("nav button.active");
    for (const [id, meta] of Object.entries(clips)) {
      await page.locator('button[data-id="'+id+'"]').click();
      await page.waitForFunction(id => clip.id === id && playing, id);
      await page.waitForFunction(() => position > 1);
      await page.locator("#play").click();
      assert.equal(await page.locator("input").getAttribute("max"),String(meta.count-1));
      const base = await page.evaluate(() => {
        const canvas = $("#corner");
        const box = canvas.getBoundingClientRect();
        const factor = box.width / clip.cell;
        return [factor*112, $("#paper").getBoundingClientRect().bottom-parseFloat(getComputedStyle($("#paper")).borderBottomWidth)-box.bottom+(clip.cell>112 ? 8*factor : 0)];
      });
      assert.ok(Math.abs(base[0]-64)<.1 && Math.abs(base[1]-16)<.1, id+" 基准尺寸或脚底漂移 "+base);
      await page.locator("input").press("End");
      assert.equal(await page.evaluate(()=>Math.floor(position)), meta.count-1);
      if (meta.cues) {
        const texts = await page.evaluate(() => clip.cues.map(cue => {
          position = cue.index;
          draw();
          return document.querySelector("#line").textContent;
        }));
        meta.cues.forEach((cue, j) => assert.ok(cue.lines.includes(texts[j]), id+" "+cue.label));
      }
    }
    await page.locator("#mirror").click();
    await page.locator("#theme").click();
    await page.locator("#speed").click();
    for (const w of [40,120,64]) {
      await page.getByText(String(w),{exact:true}).click();
      assert.equal(await page.evaluate(()=>Math.round(parseFloat($("#corner").style.width)*112/clip.cell)), w);
    }
    assert.ok(await page.locator("#large").evaluate(c=>c.width >= c.clientWidth * devicePixelRatio && !!c.getContext("webgl2")));
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log("31 段实播、18 项台词定位、尺寸切换与窄屏通过");
  } finally {
    await browser.close();
  }
}
verify();
