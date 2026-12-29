const { chromium } = require("playwright");
const assert = require("node:assert/strict");
// Run with npm run pets:build followed by node tools/check-pet-library.cjs.
// A temporary extension copy grants page access only in this disposable browser.
const fs = require("node:fs"),
  folder = fs.mkdtempSync(require("node:os").tmpdir() + "/crh-test-");
const names = ["小蓝", "星环", "芽芽", "钟羽", "幼龙", "发条"];
(async () => {
  const ctx = await chromium.launchPersistentContext("", {
    channel: "chrome",
    headless: true,
    args: [
      "--enable-unsafe-extension-debugging",
      "--disable-background-networking",
      "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
    ],
    ignoreDefaultArgs: ["--disable-extensions"],
  });
  try {
    const browser = ctx.browser();
    const cdp = await browser.newBrowserCDPSession();
    fs.cpSync("../CodexRestHelp/extension", folder, { recursive: true });
    assert.deepEqual(
      fs
        .readdirSync(folder)
        .filter((f) => /\.(webp|png)$/.test(f))
        .sort(),
      ["128.png", "16.png", "32.png", "48.png"],
    );
    // Deterministic activity selection only in this disposable copy.
    fs.appendFileSync(
      folder + "/pet-behavior.js",
      `
      ;(()=>{const create=globalThis.createPetBehavior;
      globalThis.createPetBehavior=o=>globalThis.testBehavior=create({...o,random:()=>.08});})();`,
    );
    fs.appendFileSync(
      folder + "/pet-assets.js",
      `
      ;(()=>{const send=chrome.runtime.sendMessage.bind(chrome.runtime);
        chrome.runtime.sendMessage=(m,...args)=>globalThis.blockChunks && m.assetRequest ? Promise.resolve(null):send(m,...args);
        const draw=petAssets.draw;
        petAssets.draw=(ctx,img,c,i)=>{
          if(c.slot==="activity:stand" || c.slot==="activity:micro")globalThis.standingFrames=(globalThis.standingFrames||0)+1;
          draw(ctx,img,c,i);
        };
        globalThis.Translator={availability:async()=>"available",create:async()=>({translate:async()=>{globalThis.didTranslate=true;return "样本";},destroy(){}})};
      })();`,
    );
    const manifest = JSON.parse(fs.readFileSync(folder + "/manifest.json"));
    manifest.host_permissions.push(...manifest.optional_host_permissions);
    delete manifest.optional_host_permissions;
    fs.writeFileSync(folder + "/manifest.json", JSON.stringify(manifest));
    const ext = await cdp.send("Extensions.loadUnpacked", { path: folder });
    const url = "chrome-extension://" + ext.id + "/";
    const page = ctx.pages()[0];
    page.setDefaultTimeout(15000);
    const errors = [];
    const watch = (p) => {
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error")
          errors.push(
            m.text().slice(0, 140) + " " + m.location().url.slice(0, 130),
          );
      });
    };
    // This profile blocks DNS. Serve only the exact gallery icons from the
    // built library, leaving stale hashes and other requests visible as errors.
    const path = require("node:path");
    const library = path.resolve("dist/CodexPets-v2.27");
    const hashes = new Set(), boltHashes = new Set();
    for (const entry of require(path.join(library,"library.json")).entries) {
      for (const file of Object.values(require(path.join(library,entry.manifest)).assets)) {
        hashes.add(file.sha256);
        if (entry.kind === "shared" || entry.key === "codexrest/bolt") boltHashes.add(file.sha256);
      }
    }
    const {petSource} = await import("../../CodexRestHelp/extension/pet-online.js");
    for (const entry of require(path.join(library,"library.json")).entries) {
      if (entry.kind !== "pet") continue;
      const file = path.join(library,entry.manifest);
      const pet = require(file);
      const icon = pet.assets[pet.icon];
      const src = new URL("assets/"+icon.sha256+path.extname(icon.path),petSource);
      await page.route(src.href,route => route.fulfill({
        path:path.join(path.dirname(file),icon.path),
      }));
    }
    watch(page);
    await page.goto(url + "pet-library.html");
    console.log("started", await page.title());
    const pop = await ctx.newPage();
    watch(pop);
    await pop.goto(url + "popup.html#pets");
    await pop.waitForFunction(() =>
      document.querySelector("#pet-current").textContent === "尚未安装伙伴",
    );
    assert.equal(await pop.locator("#pet-grid button").count(), 0);
    assert.ok(await pop.locator("#pet-enabled").isDisabled());
    assert.ok(await pop.locator("#header-pet").isHidden());
    const prefs = {
      petChoice: {
        mode: "fixed",
        fixed: "owl",
        byFace: { swiss: "orbit" },
        seed: 537,
      },
      petEnabled: true,
      petInput: true,
      petSize: 64,
      petPosition: { x: 0.8, y: 0.7 },
      petTalk: "standard",
    };
    const target = await page.evaluate(async (prefs) => {
      await chrome.storage.local.set(prefs);
      const at = Date.now() + 7200000;
      await chrome.runtime.sendMessage({ type: "set", index: 0, at });
      return at;
    }, prefs);
    const verifyTimer = async () => {
      const [at, alarms] = await page.evaluate(async () => [
        (await chrome.storage.local.get("state")).state.times[0]?.at,
        (await chrome.alarms.getAll()).map((a) => a.name),
      ]);
      assert.equal(at, target);
      for (const key of ["timer", "poll", "tick"])
        assert.ok(alarms.includes(key));
    };
    await verifyTimer();
    const tab = await ctx.newPage();
    watch(tab);
    await tab.route("https://sample.invalid/**", (r) =>
      r.fulfill({
        contentType: "text/html",
        headers: { "content-security-policy": "default-src 'none'" },
        body: "<!doctype html><p>sample</p>",
      }),
    );
    await tab.goto("https://sample.invalid/");

    await tab.waitForTimeout(700);
    assert.equal(
      await page.evaluate(
        async () => (await chrome.storage.session.get("dotVisible")).dotVisible,
      ),
      undefined,
    );
    assert.equal(
      await page.evaluate(async () => {
        const [t] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        return (
          await chrome.scripting.executeScript({
            target: { tabId: t.id },
            func: () => !!globalThis.__crhPet,
          })
        )[0].result;
      }),
      false,
    );
    console.log("空库未注入，两个计时闹钟与轮询正常");
    await page.bringToFront();
    // Keep each install under the same 64 MiB batch limit as the UI.
    for(const firstPair of [true,false]){
      await page.locator("#folder").setInputFiles(library);
      await page.waitForSelector("#install:visible");
      await page.locator("#preview input").evaluateAll((boxes,firstPair)=>{
        boxes.forEach((b,i)=>{ if((i<2)!==firstPair)b.click(); });
      },firstPair);
      await page.locator("#install").click();
      await page.waitForSelector("#install",{state:"hidden"});
      await page.waitForFunction(()=>!document.body.inert);
    }
    const chooseFolder = page.waitForEvent("filechooser");
    await page
      .locator("#installed div")
      .filter({ hasText: "小蓝" })
      .getByText("重载素材")
      .click();
    await (await chooseFolder).setFiles(process.cwd() + "/dist/CodexPets-v2.27");
    await page.waitForSelector("#install:visible");
    assert.equal(await page.locator("#preview input").count(), 1);
    await page.locator("#install").click();
    await page.waitForSelector("#install", { state: "hidden" });
    await page.waitForFunction(() => !document.body.inert);
    assert.equal(await page.locator("#installed div").count(), 7);
    await page.reload();
    await page.waitForSelector("#installed button");
    const use = async (name) => {
      await page
        .locator("#installed div")
        .filter({ hasText: name })
        .getByText("使用")
        .click();
      await page.waitForFunction(
        (n) =>
          document.querySelector("#status").textContent.includes("已选择 " + n),
        name,
      );
    };
    await pop.bringToFront();
    if (!await pop.locator("#pets").isVisible()) await pop.locator("#open-pets").click();
    await pop.waitForSelector("#pet-grid button[aria-pressed=true]");
    assert.deepEqual(
      await page.evaluate(
        (keys) => chrome.storage.local.get(keys),
        Object.keys(prefs),
      ),
      prefs,
    );
    assert.equal(
      await pop.locator("#pet-grid button[aria-pressed=true]").innerText(),
      "钟羽",
    );
    console.log("导入后恢复旧版钟羽选择和原偏好");
    await use("云朵");
    await pop.waitForFunction(
      () =>
        document.querySelector("#pet-grid button[aria-pressed=true]")
          ?.textContent === "云朵",
    );
    const current = () =>
      pop.locator("#pet-grid button[aria-pressed=true]").innerText();
    console.log(
      "gallery",
      await pop.locator("#pet-grid button").count(),
      await current(),
    );
    assert.equal(await current(), "云朵");
    await pop.waitForTimeout(400);
    assert.ok(
      (
        await pop.evaluate(() =>
          [...document.querySelectorAll("#pet-grid canvas")].map(
            (c) => c.getContext("2d").getImageData(96, 96, 1, 1).data[3],
          ),
        )
      ).every(Boolean),
    );
    await pop.getByRole("button", { name: "小蓝", exact: true }).click();
    await pop.waitForTimeout(300);
    assert.equal(await current(), "小蓝");
    await pop.evaluate(()=>document.querySelector("#pets").close());
    await pop.setViewportSize({width:374,height:590});
    for (const [selector,target] of [["#pet-library-link","pet-library.html"],["#study-link","learning.html"]]) {
      const box = await pop.locator(selector).boundingBox();
      assert.ok(box && box.y<250 && box.width>120);
      const opened = ctx.waitForEvent("page");
      await pop.locator(selector).click();
      const destination = await opened;
      await destination.waitForURL(url+target);
      await destination.close();
    }
    await pop.evaluate(()=>document.querySelector("#open-pets").click());
    await pop.setViewportSize({width:1280,height:720});
    await page.bringToFront();
    await use("云朵");
    await page.evaluate(() =>
      chrome.storage.local.set({ petEnabled: true, petInput: true }),
    );
    await tab.bringToFront();
    const check = async (name) => {
      await tab.waitForTimeout(1400);
      const pixels = await page.evaluate(async () => {
        const [t] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        return (
          await chrome.scripting.executeScript({
            target: { tabId: t.id },
            func: () => {
              const h = [...document.querySelectorAll("div")].find(
                (e) => e.style.zIndex === "2147483647",
              );
              const c =
                h &&
                chrome.dom.openOrClosedShadowRoot(h)?.querySelector("canvas");
              if (!c) return [];
              const data = c.getContext("2d").getImageData(0, 0, 240, 240).data;
              return [
                !!h,
                getComputedStyle(c).visibility,
                data.filter((v, i) => i % 4 === 3 && v > 0).length,
                Array.from(data.slice(115680, 115684)),
              ];
            },
          })
        )[0].result;
      });
      console.log(name, pixels);
      assert.ok(pixels[2] > 0);
      assert.equal(pixels[1], "visible");
      return pixels[3];
    };
    const cloud = await check("cloud");
    await use("小蓝");
    assert.notDeepEqual(await check("bolt"), cloud);
    // Exercise actual network events without relying on external services.
    const server = require("node:http").createServer((req,res) => {
      if (req.url === "/") return res.end("<!doctype html><p>network test</p>");
      if (req.url === "/cancel") return;
      if (req.url === "/sample.bin") {
        res.writeHead(200, {"Content-Disposition": "attachment; filename=sample.bin", "Content-Length": 4096});
        res.write(Buffer.alloc(2048));
        return setTimeout(()=>res.end(Buffer.alloc(2048)),4200);
      }
      if(req.url.startsWith("/slowOrders?")) return setTimeout(()=>res.end("ok"),3200);
      if(req.url==="/fast") return res.end("ok");
      res.writeHead(req.url.startsWith("/customConfig") ? 403 : 503);
      res.end("test");
    });
    await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
    const probeTab = await ctx.newPage();
    try {
      await page.evaluate(() => chrome.storage.local.set({petTalk:"off",petAutonomy:false}));
      await probeTab.goto("http://127.0.0.1:" + server.address().port + "/");
      await probeTab.waitForTimeout(1800);
      const bubble = () => page.evaluate(async () => {
        const [t] = await chrome.tabs.query({active:true,currentWindow:true});
        return (await chrome.scripting.executeScript({target:{tabId:t.id},func:()=>{
          const host = [...document.querySelectorAll("div")].find(e=>e.style.zIndex==="2147483647");
          const box = host && chrome.dom.openOrClosedShadowRoot(host)?.querySelector("span:not([hidden])");
          return box?.getClientRects().length ? box.textContent : "";
        }}))[0].result;
      });
      await probeTab.evaluate(async () => {
        await fetch("/customConfig?token=private");
        await fetch("/customConfig?token=private");
        await fetch("/another");
        const c = new AbortController();
        setTimeout(()=>c.abort(),150);
        await fetch("/cancel",{signal:c.signal}).catch(()=>{});
      });
      await probeTab.waitForTimeout(1400);
      const first = await bubble();
      console.log("network",first);
      assert.equal(first,"customConfig、another 接口报错了");
      await probeTab.waitForTimeout(4900);
      assert.doesNotMatch((await bubble()) || "", /cancel|another|customConfig/);
      console.log("接口报错只显示前两个接口名，关闭对话时提醒通过");
      const inspectHelper = () => page.evaluate(async () => {
        const [t] = await chrome.tabs.query({active:true,currentWindow:true});
        return (await chrome.scripting.executeScript({target:{tabId:t.id},func:()=>{
          const host = [...document.querySelectorAll("div")].find(e=>e.style.zIndex==="2147483647");
          const root = chrome.dom.openOrClosedShadowRoot(host);
          const layer = root.querySelector("canvas[style*='absolute']");
          const progress = root.querySelector("progress");
          return {visible:host.checkVisibility({opacityProperty:true,visibilityProperty:true}),layer:layer?.style.display,bar:progress?.style.display,
            value:progress?.value,box:host.getBoundingClientRect().toJSON()};
        }}))[0].result;
      });
      const initial = await inspectHelper();
      await probeTab.evaluate(({left,top})=>{
        const el=document.createElement("input");
        el.type="password";
        el.style.cssText="position:fixed;width:120px;height:50px;left:"+left+"px;top:"+top+"px";
        document.body.append(el);
        el.focus();
      },initial.box);
      await probeTab.waitForTimeout(2300);
      const cover=await inspectHelper();
      console.log("password",cover);
      assert.equal(cover.layer,"block");
      assert.equal(cover.box.top,initial.box.top);
      assert.equal(cover.box.left,initial.box.left);
      await probeTab.evaluate(()=>{
        const input=document.querySelector("input");
        const button=document.createElement("button");
        button.style.cssText=input.style.cssText;
        input.replaceWith(button);
        button.focus();
      });
      await probeTab.waitForTimeout(1300);
      const back=await inspectHelper();
      assert.equal(back.layer,"none");
      assert.equal(back.box.top,initial.box.top);
      assert.equal(back.box.left,initial.box.left);
      await probeTab.evaluate(()=>document.querySelector("button").remove());
      await page.evaluate(()=>chrome.storage.local.set({petTalk:"standard",petAutonomy:true}));
      await probeTab.waitForTimeout(600);
      await probeTab.evaluate(async()=>{for(let i=0;i<8;i++) await fetch("/fast");});
      await probeTab.waitForTimeout(450);
      assert.equal(await bubble(),"接口在重复请求");
      const downloadEvent=probeTab.waitForEvent("download");
      await probeTab.evaluate(()=>{const a=document.createElement("a");a.href="/sample.bin";a.download="sample.bin";a.click();});
      const job=await downloadEvent;
      await probeTab.waitForTimeout(2850);
      const carrying=await inspectHelper();
      console.log("download",carrying);
      assert.equal(carrying.bar,"block");
      assert.equal(carrying.layer,"block");
      await job.path();
      await probeTab.waitForTimeout(1500);
      assert.equal((await inspectHelper()).bar,"none");
      console.log("捂眼、表单不移位、重复请求和下载进度通过");
      await probeTab.evaluate(async ({left,top})=>{
        const video=document.createElement("video"), source=document.createElement("canvas");
        video.muted=true;
        video.style.cssText="position:fixed;object-fit:fill;width:140px;height:100px;left:"+left+"px;top:"+top+"px";
        document.body.append(video);
        video.srcObject=source.captureStream(5);
        source.getContext("2d").fillRect(0,0,100,100);
        await video.play();
      },initial.box);
      const assertStationary=async()=>{
        await probeTab.waitForTimeout(500);
        const state=await inspectHelper();
        assert.equal(state.visible,true);
        assert.equal(state.box.left,initial.box.left);
        assert.equal(state.box.top,initial.box.top);
      };
      await assertStationary();
      await probeTab.evaluate(()=>{
        document.querySelector("video").style.cssText="position:fixed;inset:0;width:100vw;height:100vh";
        window.dispatchEvent(new Event("resize"));
      });
      await assertStationary();
      await probeTab.evaluate(()=>document.querySelector("video").pause());
      await assertStationary();
      const noteProbe=async (name="")=>page.evaluate(async name=>{
        const [t]=await chrome.tabs.query({active:true,currentWindow:true});
        return (await chrome.scripting.executeScript({target:{tabId:t.id},args:[name],func:name=>{
          const host=[...document.querySelectorAll("div")].find(el=>el.style.zIndex==="2147483647");
          const root=chrome.dom.openOrClosedShadowRoot(host);
          if(!name) return root.querySelector("textarea")?.value;
          const el=[...root.querySelectorAll("button")].find(el=>el.textContent===name);
          if(!el) return [...root.querySelectorAll("button")].map(el=>el.textContent);
          el.scrollIntoView({block:"nearest"});
          const r=el.getBoundingClientRect();
          return {x:r.left+r.width/2,y:r.top+r.height/2};
        }}))[0].result;
      },name);
      const button=async(name)=>{
        const point=await noteProbe(name);
        assert.ok(point?.x,JSON.stringify(point));
        await probeTab.mouse.click(point.x,point.y);
        await probeTab.waitForTimeout(350);
      };
      await probeTab.mouse.click(initial.box.left+32,initial.box.top+30,{button:"right"});
      const mark=await noteProbe("标记页面"), view=await noteProbe("查看标记");
      assert.ok(mark.x<view.x && mark.y===view.y);
      await button("查看标记");
      await button("返回");
      await button("伙伴");
      await button("小蓝日记");
      await button("返回");
      console.log("标记按钮左右并排，查看标记和小蓝日记均可返回");
      await button("常用");
      await button("临时便签");
      await probeTab.keyboard.insertText("跨页测试");
      await button("保存");
      assert.equal(await noteProbe(),"跨页测试");
      await tab.bringToFront();
      await tab.waitForTimeout(1200);
      const readNote=await page.evaluate(async()=>{
        const [t]=await chrome.tabs.query({active:true,currentWindow:true});
        return (await chrome.scripting.executeScript({target:{tabId:t.id},
          func:()=>chrome.runtime.sendMessage({petAction:"boltNote",op:"get"})}))[0].result;
      });
      assert.equal(readNote.text,"跨页测试");
      await probeTab.bringToFront();
      await probeTab.reload();
      await probeTab.waitForTimeout(2000);
      await probeTab.evaluate(async()=>{await fetch("/slowOrders?token=private");});
      await probeTab.waitForTimeout(350);
      assert.equal(await bubble(),"slowOrders 接口有点慢");
      console.log("慢接口仅显示短名");
      console.log("视频播放、铺满窗口、暂停均不移位或隐身，跨页便签通过");

    } finally {
      await probeTab.close();
      server.closeAllConnections();
      server.close();
      await page.evaluate(() => chrome.storage.local.set({petTalk:"standard",petAutonomy:true}));
      await tab.bringToFront();
      await tab.waitForTimeout(1000);
    }
    assert.equal(await pop.locator("#study-link").getAttribute("hidden"), null);
    const study = await ctx.newPage();
    watch(study);
    await study.goto(url+"learning.html");
    await study.locator("#samples").click();
    await study.locator("article").nth(2).waitFor();
    await study.locator("#enabled").check();
    // Keep the page alive until its asynchronous settings write is persisted.
    for (let i=0;i<100;i++) {
      if (await study.evaluate(async () => (await chrome.storage.local.get("studyConfig")).studyConfig?.enabled)) break;
      await study.waitForTimeout(25);
    }
    assert.equal(await study.evaluate(async () => (await chrome.storage.local.get("studyConfig")).studyConfig.enabled),true);
    await study.close();
    await tab.bringToFront();
    await tab.waitForTimeout(1000);
    const lesson = await page.evaluate(async () => {
      const {dotLast,dotVisible} = await chrome.storage.session.get(["dotLast","dotVisible"]);
      return (await chrome.scripting.executeScript({
        target:{tabId:dotVisible},args:[dotLast.dialogue.hash],
        func:async revision => {
          const msg = {petAction:"petLine",revision,scene:"idle"};
          const card = await chrome.runtime.sendMessage(msg);
          await chrome.runtime.sendMessage({...msg,studyToken:card.token});
          return [card,await chrome.runtime.sendMessage(msg)];
        }
      }))[0].result;
    });
    assert.equal(lesson[0].seconds,12);
    assert.equal(typeof lesson[1],"string");
    await page.evaluate(() => chrome.storage.local.remove(["studyConfig","studyProgress"]));
    console.log("learning packs, receipt and cooldown OK");
    const chatter = await page.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const { dotLast } = await chrome.storage.session.get("dotLast");
      return (await chrome.scripting.executeScript({
        target: { tabId: tab.id }, args: [dotLast.dialogue.hash],
        func: (revision) => Promise.all(Array.from({length: 8}, () =>
          chrome.runtime.sendMessage({petAction:"petLine",revision,scene:"read",opening:true}))),
      }))[0].result;
    });
    assert.ok(chatter.every(Boolean));
    assert.equal(new Set(chatter).size, 8);
    const profile = () => pop.evaluate(()=>["pet-personality","pet-talk","pet-duration","pet-autonomy"]
      .map(id=>{const el=document.getElementById(id);return el.type==="checkbox"?el.checked:el.value;}));
    const setProfile = (fields) => pop.evaluate(async fields=>{
      for(const [id,value] of Object.entries(fields)){
        const el=document.getElementById("pet-"+id);
        if(el.type==="checkbox") el.checked=value;
        else el.value=value;
        await el.onchange();
      }
    },fields);
    await setProfile({personality:"natural",duration:"5"});
    await tab.waitForTimeout(500);
    const growth = await page.evaluate(async () => {
      const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
      const {dotLast} = await chrome.storage.session.get("dotLast");
      return (await chrome.scripting.executeScript({
        target:{tabId:tab.id}, args:[dotLast.lease,dotLast.dialogue.hash],
        func: async (lease,revision) => {
          const request = token => chrome.runtime.sendMessage({petAction:"boltExperience",lease:token,event:"touch"});
          const stale = await request("stale");
          const result = await request(lease);
          const text = await chrome.runtime.sendMessage({petAction:"petLine",revision,scene:"idle"});
          return {stale,result,text};
        },
      }))[0].result;
    });
    assert.equal(growth.stale,null);
    assert.ok(growth.result.bond > 0);
    assert.match(growth.text,/互动|碰了/);
    await pop.waitForFunction(() => document.querySelector("#bolt-stats").textContent.includes("互动 1 次"));
    assert.match(await pop.locator("#bolt-pages").textContent(),/你来找我玩了/);
    const downloading = pop.waitForEvent("download");
    await pop.evaluate(() => document.querySelector("#bolt-export").click());
    const backupPath = await (await downloading).path();
    const exported = JSON.parse(fs.readFileSync(backupPath,"utf8"));
    assert.equal(exported.memory.total.touch,1);
    assert.equal(exported.version,2);
    assert.equal(exported.preferences.petDuration,5);
    await setProfile({duration:"2"});
    assert.equal(exported.lines.state["start.read"].used.length,8);
    assert.ok(await pop.evaluate(() => chrome.runtime.sendMessage({petAction:"forgetBolt"})));
    await tab.waitForTimeout(500);
    assert.equal(await page.evaluate(async () => (await chrome.storage.local.get("boltMemory")).boltMemory.bond),0);
    pop.once("dialog", d => d.dismiss());
    await pop.locator("#bolt-file").setInputFiles(backupPath);
    await pop.waitForFunction(() => document.querySelector("#bolt-result").textContent.includes("取消"));
    assert.equal(await page.evaluate(async () => (await chrome.storage.local.get("boltMemory")).boltMemory.bond),0);
    pop.once("dialog", d => d.accept());
    await pop.locator("#bolt-file").setInputFiles(backupPath);
    await pop.waitForFunction(() => document.querySelector("#bolt-result").textContent.includes("已导入"));
    await tab.waitForTimeout(500);
    const restored = await page.evaluate(() => chrome.storage.local.get(["boltMemory","petLines:codexrest/bolt"]));
    assert.equal(restored.boltMemory.bond,exported.memory.bond);
    assert.deepEqual(restored["petLines:codexrest/bolt"],exported.lines);
    console.log("记忆导出、取消、恢复与台词进度验证通过");
    assert.deepEqual(await profile(),["natural","standard","5",true]);
    await setProfile({personality:"standard"});
    const oldLease = await page.evaluate(async()=> (await chrome.storage.session.get("dotLast")).dotLast.lease);
    await use("云朵");
    assert.deepEqual(await check("cloud again"), cloud);
    await pop.waitForFunction(()=>document.querySelector("#bolt-life > summary").textContent==="云朵的成长记录");
    assert.match(await pop.locator("#bolt-stats").textContent(),/互动 0 次/);
    assert.deepEqual(await profile(),["standard","standard","0",true]);
    await setProfile({personality:"quiet",talk:"off",duration:"8"});
    await pop.locator("#bolt-file").setInputFiles(backupPath);
    await pop.waitForFunction(()=>document.querySelector("#bolt-result").textContent.includes("不属于"));
    const separate = await page.evaluate(async stale=>{
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
      const {dotLast}=await chrome.storage.session.get("dotLast");
      return (await chrome.scripting.executeScript({target:{tabId:tab.id},args:[stale,dotLast],func:async (previous,current)=>{
        const touch=lease=>chrome.runtime.sendMessage({petAction:"boltExperience",lease,event:"touch"});
        const diary=key=>chrome.runtime.sendMessage({petAction:"petDiary",key});
        return [await touch(previous),await touch(current.lease),await diary("codexrest/bolt"),await diary(current.petKey)];
      }}))[0].result;
    },oldLease);
    assert.equal(separate[0],null);
    assert.ok(separate[1].bond>0);
    assert.equal(separate[2],null);
    assert.match(separate[3][0].text,/你来找我玩了/);
    assert.ok(await pop.evaluate(()=>chrome.runtime.sendMessage({petAction:"forgetBolt",key:"pilot/cloud"})));
    await pop.waitForFunction(()=>document.querySelector("#bolt-stats").textContent.includes("互动 0 次"));
    assert.equal((await page.evaluate(()=>chrome.storage.local.get("boltMemory"))).boltMemory.bond,exported.memory.bond);
    console.log("云朵和小蓝的记忆、迟到事件、日记、导入与清除互不影响");
    // Alternate with a stationary pet to isolate each local renderer.
    const colors = new Set();
    for (const name of names) {
      await use(name);
      const pixel = await check(name);
      if (name==="小蓝") assert.deepEqual(await profile(),["standard","standard","5",true]);
      assert.notDeepEqual(pixel, cloud);
      {
        // Ask the real top-frame client to load every original sheet via
        // the worker. No extension image is available for fallback.
        const loaded = await page.evaluate(async () => {
          const [t] = await chrome.tabs.query({
            active: true,
            currentWindow: true,
          });
          const { dotLast } = await chrome.storage.session.get("dotLast");
          const pets = await (await import("./pet-store.js")).installed();
          const pet = pets.find((p) => p.id === dotLast.petId);
          const slots = Object.keys(pet.refs).filter((k) =>
            k.startsWith("pet-motion-") || k === "activity:micro" || ["activity:slip","activity:jolt"].includes(k),
          );
          return (
            await chrome.scripting.executeScript({
              target: { tabId: t.id },
              args: [pet.id, slots],
              func: async (id, slots) => {
                for (const key of slots) {
                  const img = new Image();
                  await globalThis.petAssets.load(img, id, key);
                  if (!img.src.startsWith("blob:")) return key;
                  await img.decode();
                }
                return slots.length;
              },
            })
          )[0].result;
        });
        console.log(name, "local sheets", loaded);
        assert.equal(loaded, [17, 11, 11, 9, 9, 9][names.indexOf(name)]);
      }
      colors.add(String(pixel));
      await use("云朵");
      await tab.waitForTimeout(450);
    }
    assert.ok(colors.size >= 5);
    // Exercise a two-actor handoff, which reads from both installed packages.
    await use("小蓝");
    await tab.waitForTimeout(500);
    await use("星环");
    await tab.waitForTimeout(5000);
    await check("local handoff");
    await page.bringToFront();
    page.on("dialog", (d) => d.accept());
    const countBlobs = () =>
      page.evaluate(async () => {
        const db = await new Promise((resolve) => {
          const r = indexedDB.open("companion-library");
          r.onsuccess = () => resolve(r.result);
        });
        const count = await new Promise((resolve) => {
          const r = db.transaction("blobs").objectStore("blobs").count();
          r.onsuccess = () => resolve(r.result);
        });
        db.close();
        return count;
      });
    assert.equal(await countBlobs(), hashes.size);
    await use("云朵");
    for (const n of ["云朵", ...names.slice(1), "小蓝"]) {
      if (n === "小蓝") {
        assert.equal(await countBlobs(), boltHashes.size);
        await use(n);
        await tab.bringToFront();
        await check("only bolt");
        assert.ok(await pop.locator("#pet-random").isDisabled());
      }
      await page
        .locator("#installed div")
        .filter({ hasText: n })
        .getByText("移除")
        .click();
      await page.waitForFunction(
        (n) =>
          document.querySelector("#status").textContent.includes("已移除 " + n),
        n,
      );
      console.log("removed", n);
    }
    await pop.waitForTimeout(300);
    assert.equal(await countBlobs(), 0);
    await pop.waitForFunction(() =>
      document.querySelector("#pet-current").textContent === "尚未安装伙伴",
    );
    assert.equal(await pop.locator("#pet-grid button").count(), 0);
    assert.ok(await pop.locator("#header-pet").isHidden());
    await page.waitForFunction(
      async () => !(await chrome.storage.session.get("dotVisible")).dotVisible,
    );
    assert.equal(
      await tab.evaluate(() =>
        [...document.querySelectorAll("div")].some(
          (e) => e.style.zIndex === "2147483647",
        ),
      ),
      false,
    );
    assert.equal(
      await page.evaluate(
        async () =>
          (await chrome.storage.local.get("petChoice")).petChoice.fixed,
      ),
      "bolt",
    );
    await verifyTimer();
    console.log("末只卸载后空库无残留，偏好与计时保留");
    await page.bringToFront();
    await page
      .locator("#folder")
      .setInputFiles(process.cwd() + "/dist/CodexPets-v2.27");
    await page.waitForSelector("#install:visible");
    await page
      .locator("#preview input")
      .evaluateAll((boxes) => boxes.slice(1).forEach((b) => b.click()));
    await page.locator("#install").click();
    await page.waitForSelector("#installed button");
    await pop.waitForFunction(
      () =>
        document.querySelector("#pet-grid button[aria-pressed=true]")
          ?.textContent === "小蓝",
    );
    assert.equal(await countBlobs(), boltHashes.size);
    await tab.bringToFront();
    await check("reinstalled bolt");
    const state = () =>
      page.evaluate(async () => {
        const [t] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        return (
          await chrome.scripting.executeScript({
            target: { tabId: t.id },
            func: () => globalThis.testBehavior?.state,
          })
        )[0].result;
      });
    // Simulate focus in browser controls while the active document stays visible.
    const focusElsewhere = (away) =>
      page.evaluate(async (away) => {
        const [t] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        await chrome.scripting.executeScript({
          target: { tabId: t.id },
          args: [away],
          func: (away) => {
            if (away)
              Object.defineProperty(document, "hasFocus", {
                configurable: true,
                value: () => false,
              });
            else delete document.hasFocus;
          },
        });
      }, away);
    await focusElsewhere(true);
    await tab.waitForTimeout(15500);
    await focusElsewhere(false);
    const before = await state();
    console.log("reading", before);
    assert.equal(before?.id, "read");
    assert.ok(before.end);
    await tab.evaluate(()=>{
      const password=document.createElement("input");
      password.type="password";
      password.id="bolt-pass-test";
      document.body.append(password);
      password.focus();
    });
    await tab.keyboard.type("sample-input");
    await tab.waitForTimeout(1800);
    assert.equal((await state()).id,"read");
    const overlay = await page.evaluate(async()=>{
      const [t]=await chrome.tabs.query({active:true,currentWindow:true});
      return (await chrome.scripting.executeScript({target:{tabId:t.id},func:()=>{
        const host=[...document.querySelectorAll("div")].find(e=>e.style.zIndex==="2147483647");
        const root=chrome.dom.openOrClosedShadowRoot(host);
        return root.querySelector("canvas[style*='absolute']")?.style.display;
      }}))[0].result;
    });
    assert.equal(overlay,"none");
    assert.equal((await state()).end,before.end);
    await tab.evaluate(()=>document.querySelector("#bolt-pass-test").remove());
    console.log("密码聚焦不遮挡阅读，活动计时保持不变");
    const metrics = await page.evaluate(async () => {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      return (
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: async () => {
            const host = document.createElement("div"),
              shadow = host.attachShadow({ mode: "closed" }),
              canvas = document.createElement("canvas");
            host.style.cssText =
              "position:fixed;left:300px;top:250px;width:100px;height:100px";
            document.body.append(host);
            canvas.width = canvas.height = 240;
            const ctx = canvas.getContext("2d");
            const speech = createDracoSpeech({
              host,
              shadow,
              canvas,
              reduced: { matches: true },
            });
            speech.configure({ pet: { id: "bolt" }, petTalk: "standard" });
            const positions = [];
            for (const [slot, frame] of [
              ["activity:stand", 0],
              ["activity:rest", 40],
            ]) {
              const image = await petAssets.bitmap("bolt", slot);
              petAssets.draw(
                ctx,
                image,
                { slot, w: 240, h: 240, columns: 8 },
                frame,
              );
              image.close();
              speech.say({ manual: true, text: "资料", level: 2 });
              speech.place();
              positions.push(
                shadow.firstChild.getBoundingClientRect().bottom -
                  host.getBoundingClientRect().top,
              );
            }
            speech.stop();
            host.remove();
            return [globalThis.standingFrames, ...positions];
          },
        })
      )[0].result;
    });
    console.log("standing frames and bubble offsets", metrics);
    assert.ok(metrics[0] >= 32);
    assert.ok(metrics[2] - metrics[1] > 20);
    await tab.locator("p").dblclick({ position: { x: 18, y: 8 } });
    assert.equal(
      await tab.evaluate(() => getSelection().toString().trim()),
      "sample",
    );
    await check("reading while translating");
    assert.equal((await state()).end, before.end);
    await page.evaluate(async () => {
      const [t] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      await chrome.tabs.sendMessage(
        t.id,
        { dot: { action: 2, speech: { text: "今天会重置 Codex", level: 3 } } },
        { frameId: 0 },
      );
    });

    await check("reading with speech and selection");
    assert.equal((await state()).end, before.end);
    const probe = async (block = false) =>
      page.evaluate(async (block) => {
        const [t] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        return (
          await chrome.scripting.executeScript({
            target: { tabId: t.id },
            args: [block],
            func: (block) => {
              globalThis.blockChunks = block;
              if (block) globalThis.petAssets.configure([]);
              return globalThis.didTranslate;
            },
          })
        )[0].result;
      }, block);
    const translated = await probe();
    await page.bringToFront();
    await page.waitForTimeout(1000);
    await tab.bringToFront();
    await check("reading after tab switch");
    const resumed = await state();
    assert.equal(resumed?.id, "read");
    assert.ok(resumed.end > before.end);
    assert.equal(resumed.paused, false);
    // A real second document has a different performance.timeOrigin.
    const left = () => page.evaluate(async () => {
      const [t] = await chrome.tabs.query({active:true,currentWindow:true});
      return (await chrome.scripting.executeScript({
        target:{tabId:t.id},
        func:()=>globalThis.testBehavior?.snapshot()?.scene?.left,
      }))[0].result;
    });
    await setProfile({personality:"lively"});
    await tab.waitForTimeout(500);
    assert.equal((await state())?.id, "read");
    const aLeft = await left();
    const second = await ctx.newPage();
    await second.route("https://second.invalid/**", r => r.fulfill({
      contentType:"text/html", body:"<p>second page</p>",
    }));
    await second.goto("https://second.invalid/");
    await second.bringToFront();
    await check("A to B continuing the same book");
    assert.equal((await state())?.id, "read");
    const bLeft = await left();
    assert.ok(bLeft < aLeft && bLeft > aLeft - 4000);
    await second.waitForTimeout(1600);
    await tab.bringToFront();
    await check("B to A no rewind");
    assert.equal((await state())?.id, "read");
    const back = await left();
    console.log("reading milliseconds left", aLeft,bLeft,back);
    assert.ok(back < bLeft - 1200 && back > bLeft - 6000);
    await second.close();
    await setProfile({autonomy:false});
    await check("autonomy off");
    assert.equal(await state(), null);
    await setProfile({autonomy:true});
    await tab.waitForTimeout(800);
    const pawState = () => page.evaluate(async () => {
      const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
      return (await chrome.scripting.executeScript({
        target: {tabId:t.id}, func: () => {
          const h = [...document.querySelectorAll("div")].find(e => e.style.zIndex === "2147483647");
          const root = chrome.dom.openOrClosedShadowRoot(h);
          const layer = root.querySelector("[data-paw]");
          const r = h.getBoundingClientRect();
          return {x:r.left+r.width*0.07,y:r.top+r.height*0.6,
            mode:layer?.dataset.paw, hit:layer?.style.pointerEvents, opacity:root.querySelector("canvas").style.opacity};
        },
      }))[0].result;
    });
    const pawTarget = await pawState();
    await tab.mouse.move(pawTarget.x,pawTarget.y);
    await tab.waitForTimeout(750);
    const paw = await pawState();
    console.log("pointer toy", paw);
    assert.ok(["touch","pat","borrow"].includes(paw.mode));
    assert.equal(paw.hit,"none");
    await tab.mouse.move(400,250);
    assert.notEqual((await pawState()).opacity,"0");
    for (let i = 0; i < 12; i++) await tab.keyboard.press("a");
    await tab.waitForTimeout(5500);
    assert.equal((await state())?.id, "work");
    await check("bolt typing alongside user");
    await setProfile({autonomy:false});
    await tab.waitForTimeout(500);
    await probe(true);
    await page.evaluate(() => chrome.storage.local.set({ petTucked: true }));
    await tab.waitForTimeout(1800);
    await check("all chunk requests blocked, still visible");
    await verifyTimer();
    assert.deepEqual(errors, []);
    assert.equal(translated, true);
  } finally {
    await ctx.close();
    fs.rmSync(folder, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
