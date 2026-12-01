import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import vm from "node:vm";

assert.equal(process.platform, "win32", "Run this acceptance check on Windows.");
const source = readFileSync(new URL("./install-home-ledger-server.mjs", import.meta.url), "utf8");
const helper = source.slice(source.indexOf("const runNpm ="), source.indexOf("\nconst localPnpmRoot"));
assert.ok(helper.startsWith("const runNpm ="));
const stage = mkdtempSync(join(tmpdir(), "Home Ledger npm acceptance "));
try {
  const context = vm.createContext({
    process, resolve, dirname, existsSync,
    run: (command, args, options = {}) => spawnSync(command, args, {
      cwd: stage,
      encoding: "utf8",
      stdio: options.capture ? ["ignore", "pipe", "pipe"] : "inherit",
      env: { ...process.env, CI: "1" },
    }),
  });
  vm.runInContext(`${helper}\nglobalThis.invokeNpm = runNpm;`, context);
  const prefix = join(stage, "Server Folder With Spaces", ".tools", "pnpm");
  const result = context.invokeNpm([
    "install", "--prefix", prefix, "--no-save", "--no-audit", "--no-fund", "pnpm@10.26.1",
  ]);
  assert.ifError(result.error);
  assert.equal(result.status, 0, "Local pnpm installation failed.");
  const pnpm = spawnSync(process.execPath, [
    join(prefix, "node_modules", "pnpm", "bin", "pnpm.cjs"), "--version",
  ], { cwd: stage, encoding: "utf8" });
  assert.ifError(pnpm.error);
  assert.equal(pnpm.status, 0, pnpm.stderr);
  assert.equal(pnpm.stdout.trim(), "10.26.1");
  console.log("Windows native pnpm bootstrap passed, including a folder path with spaces.");
} finally {
  rmSync(stage, { recursive: true, force: true });
}
