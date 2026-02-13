import { build, context } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const isWatch = process.argv.includes("--watch");
const outdir = resolve(process.cwd(), "dist");
const buildOptions = {
  entryPoints: {
    content: resolve(process.cwd(), "src/content/main.ts")
  },
  outdir,
  bundle: true,
  format: "iife",
  target: ["chrome114", "edge114"],
  sourcemap: true,
  logLevel: "info"
};

// 构建前先清空 dist，避免遗留旧文件影响插件加载。
if (!isWatch) {
  await rm(outdir, { recursive: true, force: true });
}
await mkdir(outdir, { recursive: true });

if (isWatch) {
  const ctx = await context(buildOptions);
  await ctx.watch();
  // watch 模式保持进程常驻，由 esbuild 监听文件变化。
  console.log("[build] watching...");
} else {
  await build(buildOptions);
}
