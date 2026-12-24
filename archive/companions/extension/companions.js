export const groups = {
  swiss: "瑞士极简",
  forest: "林间腕表",
  flip: "机械翻页钟",
};
export const modes = {
  fixed: "固定伙伴",
  follow: "跟随主题",
  daily: "主题内每日随机",
  all: "全部每日随机",
};
export const companions = [
  ["bolt", "小蓝", "Bolt", "信号满格！", "能量充好啦！", "滴滴！"],
  ["pico", "信使兔", "Pico", "有信要寄吗？", "特快专递到！", "来信啦！"],
  ["orbit", "星环", "Orbit", "一起绕一圈？", "进入星轨！", "收到星际信号！"],
  [
    "sprout",
    "芽芽",
    "Sprout",
    "叶子有点痒。",
    "又长高了一点！",
    "新芽冒头啦！",
  ],
  ["fenn", "时狐", "Fenn", "尾巴借你暖暖。", "抓到一束光！", "闻到新消息啦！"],
  ["owl", "钟羽", "Owl", "咕咕，我醒着。", "羽毛送给你！", "咕咕！"],
  ["moxi", "小喵", "Moxi", "喵，挠挠下巴？", "送你一颗心！", "喵！"],
  [
    "draco",
    "幼龙",
    "Draco",
    "要摸摸我的角吗？",
    "看我的小龙焰！",
    "龙焰亮啦！",
  ],
  ["tick", "发条", "Tick", "帮我上发条？", "叮铃铃！", "叮！"],
].map(([id, name, en, tap, double, call], i) => ({
  id,
  name,
  en,
  tap,
  double,
  call,
  group: Object.keys(groups)[Math.floor(i / 3)],
  icon: "pet-" + id + "-icon.webp",
  prefix: id === "draco" ? "draco-" : "pet-" + id + "-",
}));
export const keys = ["face", "petChoice", "petNap"];
const defaults = { swiss: "bolt", forest: "sprout", flip: "draco" };
export function selection(p = {}, date = new Date()) {
  const face = Object.hasOwn(groups, p.face) ? p.face : "forest",
    choice = p.petChoice || {};
  const mode = Object.hasOwn(modes, choice.mode) ? choice.mode : "fixed";
  const pool = companions.filter((c) => c.group === face);
  let pet =
    companions.find((c) => c.id === choice.fixed) ||
    companions.find((c) => c.id === "draco");
  if (mode === "follow")
    pet =
      pool.find((c) => c.id === choice.byFace?.[face]) ||
      pool.find((c) => c.id === defaults[face]);
  if (mode === "daily" || mode === "all") {
    const list = mode === "all" ? companions : pool;
    // Permute each cycle, keeping adjacent cycles from repeating the same pet.
    const day =
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
    const n = list.length,
      cycle = Math.floor(day / n),
      slot = day - cycle * n;
    let seed = (choice.seed || 1) >>> 0;
    function shuffle(round) {
      let x = seed ^ Math.imul(round, 2654435761);
      const order = list.slice();
      for (let i = n - 1; i > 0; i--) {
        x = (Math.imul(1664525, x) + 1013904223) >>> 0;
        let j = x % (i + 1);
        [order[i], order[j]] = [order[j], order[i]];
      }
      return order;
    }
    const order = shuffle(cycle);
    if (order[0] === shuffle(cycle - 1).at(-1))
      [order[0], order[1]] = [order[1], order[0]];
    pet = order[slot];
  }
  return { pet, face, mode, napping: p.petNap > date.getTime() };
}
export function change(p, action) {
  const { pet, face, mode, napping } = selection(p);
  if (action === "nap") return { petNap: napping ? 0 : Date.now() + 900000 };
  const choice = { ...p.petChoice };
  if (Object.hasOwn(modes, action)) {
    choice.mode = action;
    if (action === "fixed") choice.fixed = pet.id;
    if (!choice.seed) choice.seed = Math.floor(Math.random() * 2 ** 32);
  } else {
    const others = companions.filter(
      (c) => c !== pet && (mode !== "follow" || c.group === face),
    );
    const next =
      action === "random"
        ? others[Math.floor(Math.random() * others.length)]
        : companions.find((c) => c.id === action);
    if (!next) return null;
    if (mode === "follow" && next.group === face)
      choice.byFace = { ...choice.byFace, [face]: next.id };
    else {
      choice.mode = "fixed";
      choice.fixed = next.id;
    }
  }
  return { petChoice: choice };
}
export function companionOptions(p) {
  return {
    ...selection(p),
    companions: companions.map(({ id, name, icon }) => ({ id, name, icon })),
  };
}
