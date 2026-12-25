import legacy from "../releases/legacy.json" with {type:"json"};

// Cached catalogs reference the original files at the repository root.
export const rootDescriptors = new Set(legacy);
export function descriptorPath(sha256) {
  if (!/^[a-f0-9]{64}$/.test(sha256)) throw Error("无效的伙伴描述摘要");
  const file = sha256 + ".json";
  return rootDescriptors.has(file) ? file : "releases/" + file;
}

export function devDescriptorPath(id, sha256) {
  if (!/^[a-z0-9_-]+\/[a-z0-9_-]+$/.test(id)) throw Error("无效的伙伴 ID");
  const file = descriptorPath(sha256).split("/").pop();
  return "releases/" + id.split("/")[1] + "/" + file;
}

export function developmentCatalog(published) {
  return {...published, packages:published.packages.map(item=>{
    if (item.url !== descriptorPath(item.sha256)) throw Error("发布地址异常 " + item.url);
    return {...item, url:devDescriptorPath(item.id,item.sha256)};
  })};
}
