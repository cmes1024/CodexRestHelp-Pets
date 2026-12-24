import {createHash} from "node:crypto";
import layout from "./atlas-parts.json" with {type:"json"};
// Frame ranges are half-open. The sitting and standing paths are the same
// existing motion played in opposite directions, shared by the seated routines.
export function addActivities(p, asset, read) {
  for (const name of ["read", "rest", "stand", "life", "sport", "meal", "paw", "helper", "service", "micro", "incident"])
    if (!layout[name]) asset(name, "motion/" + name + ".webp", read("bolt-" + name + ".webp"));
  const ranges = new Map();
  const hashes = JSON.parse(read("bolt-parts/sources.json"));
  for (const [source, parts] of Object.entries(layout)) {
    const digest = createHash("sha256").update(read("bolt-"+source+".webp")).digest("hex");
    if (hashes[source] !== digest) throw Error("请先运行 node tools/bolt/split-atlases.cjs 更新 " + source);
    let offset = 0;
    ranges.set(source, Object.entries(parts).map(([key, frames]) => {
      asset(key, "motion/" + key + ".webp", read("bolt-parts/" + key + ".webp"));
      offset += frames;
      return { key, frames, offset: offset - frames };
    }));
  }
  const part = (asset, frames, start, end, fps) => {
    if (ranges.has(asset)) {
      const piece = ranges.get(asset).find(p => start >= p.offset && end <= p.offset + p.frames);
      if (!piece) throw Error("Split crosses clip " + asset);
      return part(piece.key, piece.frames, start-piece.offset, end-piece.offset, fps);
    }
    return { asset, cell: [240, 240], columns: 8, frames, start, end, fps };
  };
  p.helper = part("helper", 48, 0, 48, 24);
  p.paw = { ...part("paw", 160, 0, 160, 24), tips: JSON.parse(read("bolt-paw.json")) };
  p.standing = [
    [0, 32],
    [32, 72],
    [72, 104],
    [104, 136],
  ].map(([start, end]) => part("stand", 136, start, end, 24));
  p.standing.push(part("micro",128,0,64,24), part("micro",128,64,128,24));
  const book = (...args) => part("read", 128, ...args);
  const rest = (...args) => part("rest", 184, ...args);
  const sit = part("clip-seated", 96, 0, 31, 19);
  const lie = rest(0, 40, 24);
  const breathe = rest(40, 72, 10);
  const stretch = { every: [25, 70], clip: rest(72, 104, 18) };
  const blink = { every: [6, 15], clip: rest(104, 112, 30) };
  const boundaries = [0, 32, 64, 96, 160, 192, 224, 256];
  const life = (i, fps) => part("life", 256, boundaries[i], boundaries[i+1], fps);
  const dream = life(3, 24);
  const boot = life(0, 20);
  p.activities = [
    {
      id: "read",
      weight: 30,
      seconds: [55, 120],
      enter: [sit, book(0, 32, 22)],
      loop: book(32, 72, 12),
      gestures: [
        { every: [15, 45], clip: book(72, 96, 22) },
        { every: [28, 64], clip: book(96, 120, 16) },
        { every: [5, 13], clip: book(120, 128, 30) },
      ],
    },
    {
      id: "rest",
      weight: 30,
      seconds: [60, 150],
      enter: [sit, lie],
      loop: breathe,
      gestures: [blink, stretch, { every: [18, 48], clip: rest(160, 184, 13) }],
    },
    {
      id: "play",
      weight: 10,
      seconds: [35, 75],
      large: true,
      enter: [sit, lie],
      loop: breathe,
      gestures: [
        {
          every: [8, 23],
          limit: [1, 3],
          alternate: true,
          clip: rest(112, 160, 30),
        },
        blink,
        stretch,
      ],
    },
    {
      id: "observe",
      weight: 20,
      seconds: [30, 60],
      enter: [sit],
      loop: part("clip-seated", 96, 30, 96, 19),
      gestures: [],
    },
    { id: "work", weight: 18, seconds: [45, 100], enter: [sit, boot],
      loop: life(1, 16), gestures: [] },
    { id: "game", weight: 20, seconds: [30, 65], enter: [sit, boot],
      loop: life(2, 21), gestures: [{ every: [4, 8], clip: life(1, 19) }] },
    { id: "dream", weight: 18, seconds: [30, 50], enter: [sit],
      loop: dream, incident: part("incident",128,64,128,24), gestures: [{ every: [9, 18], clip: part("clip-seated", 96, 30, 96, 20) }] },
    { id: "exercise", weight: 18, seconds: [30, 50], enter: [sit],
      loop: life(4, 13), gestures: [{ every: [8, 16], clip: dream }] },
    { id: "think", weight: 8, seconds: [30, 45], enter: [sit],
      loop: life(5, 11), gestures: [{ every: [6, 14], clip: dream }] },
    { id: "nap", weight: 1, seconds: [60, 120], enter: [sit, life(6, 8)],
      loop: part("clip-sleep", 72, 0, 72, 19), gestures: [] },
    ...[
      ["kick", 25, [30, 48], 0, 24, 72, 21],
      ["swim", 26, [30, 55], 72, 104, 152, 24],
      ["dance", 16, [30, 42], 152, 168, 208, 21],
      ["toss", 16, [30, 45], 208, 224, 256, 18],
    ].map(([id, weight, seconds, start, seam, end, fps]) => ({
      id, weight, seconds,
      enter: [part("sport", 256, start, seam, 21)],
      loop: part("sport", 256, seam, end, fps),
      gestures: [],
    })),
    { id: "repair", weight: 18, seconds: [30, 34],
      enter: [sit, part("service", 128, 0, 24, 20)],
      loop: part("service", 128, 24, 64, 20), incident: part("incident",128,0,64,24), gestures: [] },
    { id: "charge", weight: 1, seconds: [30, 40],
      enter: [sit, part("service", 128, 64, 88, 20)],
      loop: part("service", 128, 88, 128, 14), gestures: [] },
    { id: "eat", weight: 17, seconds: [35, 56],
      enter: [sit, part("meal", 152, 0, 24, 17)],
      loop: part("meal", 152, 24, 80, 14), gestures: [] },
    { id: "drink", weight: 12, seconds: [30, 36],
      enter: [sit, part("meal", 152, 80, 104, 17)],
      loop: part("meal", 152, 104, 152, 13), gestures: [] },
  ];
}
