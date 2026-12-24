const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const {pathToFileURL} = require("node:url");
(async () => {
  const browser = await chromium.launch({channel:"chrome"});
  try {
    const p = await browser.newPage({viewport:{width:900,height:820}});
    await p.goto(pathToFileURL(process.argv[2]).href);
    await p.waitForFunction(()=>!!player);
    const r = await p.locator("#host").boundingBox();
    const types = await p.locator("option").evaluateAll(els=>els.map(el=>el.value));
    for (const [i,type] of types.entries()) {
      await p.locator("#cursor").selectOption(type);
      await p.locator("#modes button").nth(i%3).click();
      if (i===4) await p.locator("#sit").click();
      await p.evaluate(flip=>canvas.style.transform=flip?"scaleX(-1)":"scaleX(1)",i%2);
      await p.mouse.move(r.x+(i%2?180:35),r.y+(i>=4?175:147));
      await p.waitForTimeout(850);
      const info=await p.evaluate(()=>shadow.querySelector("[data-paw]")?.dataset.cursor);
      assert.equal(info,type);
      if(process.argv[3]) await p.screenshot({path:process.argv[3]+"/"+type+".png",clip:{x:r.x-30,y:r.y-30,width:300,height:300}});
      await p.mouse.click(r.x+40,r.y+140);
      assert.equal(await p.evaluate(()=>canvas.style.opacity),"");
      console.log(type);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
