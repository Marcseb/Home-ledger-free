import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { win32 } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

// Exercise the installer helper without executing installs or creating shortcuts.
const source = readFileSync(new URL("./install-home-ledger-server.mjs", import.meta.url), "utf8");
const helper = source.slice(source.indexOf("const runNpm ="), source.indexOf("\nconst localPnpmRoot"));
assert.ok(helper.startsWith("const runNpm ="));
function fixture(platform, available, where = { status: 1, stdout: "" }) {
  const calls = [];
  const context = vm.createContext({
    process: { platform, execPath: "C:\\Program Files\\nodejs\\node.exe" },
    resolve: win32.resolve,
    dirname: win32.dirname,
    existsSync: (path) => available.includes(path),
    run: (command, args, options) => {
      calls.push({ command, args: Array.from(args), options });
      return command === "where.exe" ? where : { status: 0 };
    },
  });
  vm.runInContext(`${helper}\nglobalThis.invokeNpm = runNpm;`, context);
  return { calls, run: context.invokeNpm };
}

const cli = "C:\\Program Files\\nodejs\\node_modules\\npm\\bin\\npm-cli.js";
test("Windows passes install and a space-containing prefix as literal arguments", () => {
  const f = fixture("win32", [cli]);
  const args = ["install", "--prefix", "C:\\Users\\Test User\\Home Ledger Free Server\\.tools\\pnpm",
    "--no-save", "--no-audit", "--no-fund", "pnpm@10.26.1"];
  assert.equal(f.run(args).status, 0);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].command, "C:\\Program Files\\nodejs\\node.exe");
  assert.deepEqual(f.calls[0].args, [cli, ...args]);
});
test("Windows can find npm alongside a PATH shim", () => {
  const alternative = "D:\\Node Tools\\node_modules\\npm\\bin\\npm-cli.js";
  const f = fixture("win32", [alternative], { status: 0, stdout: "D:\\Node Tools\\npm.cmd\r\n" });
  assert.equal(f.run(["install"]).status, 0);
  assert.equal(f.calls[0].command, "where.exe");
  assert.deepEqual(f.calls[1].args, [alternative, "install"]);
});
test("Missing npm fails without invoking a shell", () => {
  const f = fixture("win32", []);
  assert.equal(f.run(["install"]).status, 1);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].command, "where.exe");
});
for (const platform of ["linux", "darwin"]) {
  test(`${platform} preserves the existing npm invocation`, () => {
    const f = fixture(platform, []);
    assert.equal(f.run(["install"]).status, 0);
    assert.equal(f.calls[0].command, "npm");
    assert.deepEqual(f.calls[0].args, ["install"]);
  });
}

test("root preinstall uses cross-platform Node verification instead of sh", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.scripts.preinstall, "node scripts/verify-pnpm.mjs");
  const scriptPath = fileURLToPath(new URL("./verify-pnpm.mjs", import.meta.url));
  const ok = spawnSync(process.execPath, [scriptPath], {
    encoding: "utf8",
    env: { ...process.env, npm_config_user_agent: "pnpm/10.26.1 npm/? node/v24.16.0 win32 x64" },
  });
  assert.equal(ok.status, 0, ok.stderr);
  const fail = spawnSync(process.execPath, [scriptPath], {
    encoding: "utf8",
    env: { ...process.env, npm_config_user_agent: "npm/11.0.0 node/v24.16.0 win32 x64" },
  });
  assert.equal(fail.status, 1);
});
