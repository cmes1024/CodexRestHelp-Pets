// Preserve the order used by the classic sprite renderer.
import {readFileSync} from "node:fs";

export const companions = ["bolt","orbit","sprout","owl","draco","tick"].map(id => {
  const profile = JSON.parse(readFileSync(new URL("../characters/"+id+"/identity.json",import.meta.url)));
  if (profile.id !== id) throw Error("角色目录与标识不一致 " + id);
  return profile;
});
