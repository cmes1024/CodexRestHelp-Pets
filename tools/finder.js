// Finder flags are local metadata only. No Git or URL changes.
import {execFileSync} from "node:child_process";
import {rootDescriptors} from "./release-path.js";

const flag = process.argv[2];
if (process.platform !== "darwin" || !["hidden","nohidden"].includes(flag))
  throw Error("仅支持 macOS Finder。使用 hidden 或 nohidden");
execFileSync("/usr/bin/chflags",[flag,...rootDescriptors]);
