import legacy from "../releases/legacy.json" with {type:"json"};

// Cached catalogs reference the original files at the repository root.
export const rootDescriptors = new Set(legacy);
export function descriptorPath(sha256) {
  if (!/^[a-f0-9]{64}$/.test(sha256)) throw Error("无效的伙伴描述摘要");
  const file = sha256 + ".json";
  return rootDescriptors.has(file) ? file : "releases/" + file;
}
