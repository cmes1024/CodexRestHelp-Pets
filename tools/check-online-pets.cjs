// With a previous offline library: node tools/check-online-pets.cjs dist/CodexPets-v2.17
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

(async()=>{
  const folder = fs.mkdtempSync(path.join(os.tmpdir(),"crh-online-"));
  fs.cpSync("../CodexRestHelp/extension",folder,{recursive:true});
  const manifest = JSON.parse(fs.readFileSync(path.join(folder,"manifest.json")));
  manifest.host_permissions.push("https://raw.githubusercontent.com/*");
  fs.writeFileSync(path.join(folder,"manifest.json"),JSON.stringify(manifest));
  const ctx = await chromium.launchPersistentContext("",{
    channel:"chrome",headless:true,ignoreDefaultArgs:["--disable-extensions"],
    args:["--enable-unsafe-extension-debugging","--disable-background-networking"]
  });
  const page = ctx.pages()[0];
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("requestfailed",r=>console.log("request failed",r.url(),r.failure()));
  const urls = [];
  page.on("response",r=>{if (r.url().includes("CodexRestHelp-Pets")) {
    urls.push(r.url());
    if (!r.ok()) console.log(r.status(),r.url());
  }});
  try {
    const cdp = await ctx.browser().newBrowserCDPSession();
    const {id} = await cdp.send("Extensions.loadUnpacked",{path:folder});
    const url = "chrome-extension://"+id+"/pet-library.html";
    await page.goto(url);
    const snapshot = () => page.evaluate(async()=>{
      const {installed}=await import("./pet-store.js");
      return (await installed()).map(p=>[p.key,p.version,p.assetRevision,p.online?.source]);
    });
    const check = async()=>{
      await page.locator("#pet-check").click();
      await page.waitForFunction(()=>!document.body.inert);
      const status = await page.locator("#status").innerText();
      assert.ok(status.includes("检查完成"),status);
    };
    const offer = key=>page.locator('#pet-offers [data-key="'+key+'"]');
    const bolt = offer("codexrest/bolt");
    const popup = await ctx.newPage();
    await popup.setViewportSize({width:374,height:590});
    await popup.goto("chrome-extension://"+id+"/popup.html");
    await popup.evaluate(()=>document.querySelector("#open-pet-settings").click());
    await popup.locator("#pet-name").filter({hasText:"尚未安装伙伴"}).waitFor();
    assert.equal(await popup.locator("#open-pets").isVisible(),false);
    assert.equal(await popup.locator("#pet-settings a:visible").count(),1);
    const opened = ctx.waitForEvent("page");
    await popup.getByText("选择并安装伙伴",{exact:true}).click();
    const target = await opened;
    await target.waitForURL(url);
    await target.locator("#pet-offers button").nth(6).waitFor();
    assert.equal(await target.locator("#pet-offers img").count(),7);
    await target.close();
    await popup.close();
    await bolt.locator("button").click();
    await page.waitForFunction(()=>!document.body.inert,null,{timeout:150000});
    const online = await snapshot();
    console.log("fresh install",online,urls.length,"HTTP responses");
    assert.equal(online.length,1);
    assert.equal(online[0][0],"codexrest/bolt");
    assert.ok(online[0][3]);
    assert.equal(await page.locator("#pet-auto").isChecked(),false);
    await check();
    assert.match(await bolt.innerText(),/已是最新/);
    assert.equal(await page.locator("#pet-offers [data-key]").count(),7);
    if (process.env.ALL_PETS) {
      const catalog = JSON.parse(fs.readFileSync("dist/online-pets/catalog.json"));
      const saved = {petChoice:{mode:"fixed",fixed:"owl"},studyConfig:{enabled:false,packs:[]}};
      for (const [i,item] of catalog.packages.entries()) {
        saved["petPreferences:"+item.id] = {petTalk:i%2 ? "lively" : "quiet",petDuration:[0,2,3,5,6,8,0][i],petAutonomy:i%2===0,petPersonality:i%2?"quiet":"lively"};
        saved[item.id==="codexrest/bolt" ? "boltMemory" : "petMemory:"+item.id] = {note:item.name};
      }
      await page.evaluate(prefs=>chrome.storage.local.set(prefs),saved);
      for (const item of catalog.packages.slice(1)) {
        await offer(item.id).locator("button").click();
        await page.waitForFunction(()=>!document.body.inert,null,{timeout:150000});
        const msg = await page.locator("#status").innerText();
        assert.match(msg,/已安装/,msg);
        console.log("installed",item.id,item.version);
      }
      const complete = await snapshot();
      assert.equal(complete.length,7);
      for (const item of catalog.packages) {
        const descriptor = JSON.parse(fs.readFileSync(path.join("dist/online-pets",item.url)));
        assert.deepEqual(complete.find(row=>row[0]===item.id),[item.id,item.version,
          descriptor.library.entries[0].sha256,online[0][3]]);
      }
      // Only in this temporary browser, simulate older metadata for packages
      // whose original manifests have never had a previous published version.
      await page.locator("#pet-auto").check();
      await page.waitForFunction(()=>!document.body.inert);
      await page.evaluate(async()=>{
        const {commit,installed}=await import("./pet-store.js");
        const pets = (await installed()).filter(p=>p.id!=="bolt");
        await commit(pets.map(p=>({...p,version:"1.0.0"})),new Map());
        const key="resourceUpdates:pets";
        const data=(await chrome.storage.local.get(key))[key];
        if (!data.auto) throw Error("自动安装未开启");
        data.last=Date.now()-86401000;
        await chrome.storage.local.set({[key]:data});
      });
      await page.goto("about:blank");
      const worker = ctx.serviceWorkers().find(w=>w.url().includes(id));
      for(let i=0;i<240;i++) {
        const history=await worker.evaluate(async()=>(await chrome.storage.local.get("resourceUpdates:pets"))["resourceUpdates:pets"].history);
        if (history[0].action==="error") throw Error(history[0].message);
        if (history.filter(e=>e.background && e.action==="update").length===6) break;
        await page.waitForTimeout(500);
      }
      await page.goto(url);
      assert.deepEqual(await snapshot(),complete);
      assert.deepEqual(await page.evaluate(keys=>chrome.storage.local.get(keys),Object.keys(saved)),saved);
      const cloud = page.locator("#installed > div").filter({hasText:"云朵"});
      await cloud.getByText("停止更新").click();
      await page.waitForFunction(()=>!document.body.inert);
      assert.equal((await snapshot()).filter(row=>row[3]).length,6);
      await check();
      await offer("pilot/cloud").locator("button").click();
      await page.waitForFunction(()=>!document.body.inert);
      assert.deepEqual(await snapshot(),complete);
      console.log("all six background upgrades, independent preferences, unsubscribe and reconnect passed");
    }
    if (process.argv[2]) {
      page.on("dialog",dialog=>dialog.accept());
      await page.locator("#folder").setInputFiles(path.resolve(process.argv[2]));
      await page.locator("#install").click();
      await page.waitForFunction(()=>!document.body.inert);
      const before = await snapshot();
      const old = before.find(row=>row[0]==="codexrest/bolt");
      assert.notEqual(old[1],online[0][1]);
      assert.equal(old[3],undefined);
      await check();
      assert.equal(await bolt.locator("button").innerText(),"接入在线更新");
      await bolt.locator("button").click();
      await page.waitForFunction(()=>!document.body.inert);
      await page.locator("#pet-auto").check();
      await page.waitForFunction(()=>!document.body.inert);
      const saved = {petChoice:{mode:"fixed",fixed:"owl"},boltMemory:{note:"keep"},
        "petPreferences:codexrest/bolt":{petTalk:"quiet"},studyConfig:{enabled:false,packs:[]}};
      await page.evaluate(async saved=>{
        const key="resourceUpdates:pets";
        const data=(await chrome.storage.local.get(key))[key];
        if (!data.auto) throw Error("自动安装未开启");
        data.last=Date.now()-86401000;
        await chrome.storage.local.set({...saved,[key]:data});
      },saved);
      await page.goto("about:blank");
      const worker = ctx.serviceWorkers().find(w=>w.url().includes(id));
      let last;
      for (let i=0;i<180;i++) {
        last=await worker.evaluate(async()=>(await chrome.storage.local.get("resourceUpdates:pets"))["resourceUpdates:pets"].history[0]);
        if(last.background && ["error","update"].includes(last.action)) break;
        await page.waitForTimeout(500);
      }
      console.log("background",last);
      assert.equal(last.action,"update");
      assert.equal(last.from,old[1]);
      await page.goto(url);
      const after = await snapshot();
      assert.deepEqual(after.find(row=>row[0]==="codexrest/bolt"),online[0]);
      const others = rows=>rows.filter(row=>row[0]!=="codexrest/bolt");
      assert.deepEqual(others(before),others(after));
      assert.deepEqual(await page.evaluate(keys=>chrome.storage.local.get(keys),Object.keys(saved)),saved);
      console.log("preserved",others(before).length,"other pets, preferences, memory and learning config");
      await page.locator("#pet-periodic").uncheck();
      await page.waitForFunction(()=>!document.body.inert);
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(async()=>!!await chrome.alarms.get("resource-check:pets")),false);
    }
    assert.deepEqual(errors,[]);
  } catch(e) {
    console.error(errors,await page.locator("#status").allTextContents());
    throw e;
  } finally {
    await ctx.close();
    fs.rmSync(folder,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
