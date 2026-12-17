import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runCli } from "../plugins/agentic-repo/scripts/lib/cli.mjs";
import { HOOK_LINK_BLOCK, inspectGitHooks } from "../plugins/agentic-repo/scripts/lib/hooks.mjs";

const posix = process.platform !== "win32";

async function run(argv) {
  const out = [];
  const originalOut = process.stdout.write;
  process.stdout.write = (chunk) => (out.push(String(chunk)), true);
  try {
    const code = await runCli(argv);
    return { code, out: out.join("") };
  } finally {
    process.stdout.write = originalOut;
  }
}

async function repository(t, config = "[core]\n\tbare = false\n") {
  const dir = await mkdtemp(path.join(os.tmpdir(), "agentic-repo-hooks-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, ".git", "hooks"), { recursive: true });
  await writeFile(path.join(dir, ".git", "config"), config, "utf8");
  return dir;
}

async function hook(dir, relative, content = "#!/bin/sh\nexit 0\n", mode = 0o755) {
  const target = path.join(dir, relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, "utf8");
  await chmod(target, mode);
}

const config = (dir) => readFile(path.join(dir, ".git", "config"), "utf8");
const init = (dir, ...extra) => run(["init", "--yes", "--runtime", "none", "--enforce", "hooks", "--cwd", dir, ...extra]);
const doctor = async (dir) => JSON.parse((await run(["doctor", "--json", "--cwd", dir])).out);
const HUSKY = "[core]\n\tbare = false\n\thooksPath = .husky/_\n";

test("init keeps an existing core.hooksPath and explains how to link the gate", async (t) => {
  const dir = await repository(t, HUSKY);
  const result = await init(dir);
  assert.equal(result.code, 1, "an inactive gate needs attention");
  assert.equal(await config(dir), HUSKY, "the Git configuration is untouched");
  await access(path.join(dir, ".agents/hooks/pre-push"));
  assert.match(result.out, /core\.hooksPath = \.husky\/_/);
  assert.match(result.out, /\.husky\/pre-push/);
  assert.ok(result.out.includes(HOOK_LINK_BLOCK), "the block to add is printed");
  assert.doesNotMatch(result.out, /Installed local governance hooks/);
  assert.equal((await doctor(dir)).hooks.state, "inactive");
});

test("init keeps active hooks in .git/hooks", { skip: !posix && "needs executable bits" }, async (t) => {
  const dir = await repository(t);
  const before = await config(dir);
  await hook(dir, ".git/hooks/pre-commit");
  const result = await init(dir);
  assert.equal(result.code, 1);
  assert.equal(await config(dir), before);
  assert.match(result.out, /pre-commit/);
  assert.match(result.out, /\.git\/hooks\/pre-push/);
});

test("samples, disabled hooks, and other files do not count as existing hooks", { skip: !posix && "needs executable bits" }, async (t) => {
  const dir = await repository(t);
  await hook(dir, ".git/hooks/pre-commit.sample");
  await hook(dir, ".git/hooks/pre-push", "#!/bin/sh\n", 0o644);
  await hook(dir, ".git/hooks/helper.sh");
  const result = await init(dir);
  assert.equal(result.code, 0);
  assert.match(await config(dir), /hooksPath = \.agents\/hooks/);
  assert.equal((await doctor(dir)).hooks.state, "active");
});

test("a linked hook activates the gate, and comments do not count", async (t) => {
  const dir = await repository(t, HUSKY);
  await hook(dir, ".husky/pre-push", "# .agents/hooks/pre-push\nnpm test\n", 0o644);
  await init(dir);
  assert.equal((await doctor(dir)).hooks.state, "inactive");
  await hook(dir, ".husky/pre-push", `${HOOK_LINK_BLOCK}npm test\n`, 0o644);
  assert.equal((await doctor(dir)).hooks.state, "linked");
  const update = await run(["update", "--yes", "--cwd", dir]);
  assert.equal(update.code, 0);
  assert.match(update.out, /linked/);
  assert.equal(await config(dir), HUSKY);
});

test("update does not take over a value the owner restored", async (t) => {
  const dir = await repository(t);
  assert.equal((await init(dir)).code, 0);
  await writeFile(path.join(dir, ".git", "config"), HUSKY, "utf8");
  const update = await run(["update", "--yes", "--cwd", dir]);
  assert.equal(update.code, 1);
  assert.equal(await config(dir), HUSKY);
  const off = await run(["update", "--yes", "--enforce", "none", "--cwd", dir]);
  assert.equal(off.code, 0);
  assert.equal(await config(dir), HUSKY, "--enforce none leaves the owner's value");
});

test("doctor and status reveal hooks hidden by an earlier version", { skip: !posix && "needs executable bits" }, async (t) => {
  const dir = await repository(t);
  assert.equal((await init(dir)).code, 0);
  await hook(dir, ".git/hooks/pre-commit");
  const report = await doctor(dir);
  assert.equal(report.hooks.state, "shadowing");
  assert.deepEqual(report.hooks.activeHooks, ["pre-commit"]);
  assert.equal(report.ok, true, "the kernel files are intact");
  const text = (await run(["doctor", "--cwd", dir])).out;
  assert.match(text, /git config --unset core\.hooksPath/);
  const status = await run(["status", "--cwd", dir]);
  assert.match(status.out, /Hooks: shadowing/);
  assert.equal(JSON.parse((await run(["status", "--json", "--cwd", dir])).out).kernel.hooks, "shadowing");
  assert.equal((await run(["update", "--yes", "--cwd", dir])).code, 1);
});

test("a fresh clone reports the missing hook setup and update installs it", async (t) => {
  const dir = await repository(t);
  await init(dir);
  await writeFile(path.join(dir, ".git", "config"), "[core]\n\tbare = false\n", "utf8");
  assert.equal((await doctor(dir)).hooks.state, "inactive");
  assert.match((await run(["doctor", "--cwd", dir])).out, /run `npx agentic-repo-kit update`/);
  assert.equal((await run(["update", "--yes", "--cwd", dir])).code, 0);
  assert.equal((await doctor(dir)).hooks.state, "active");
});

test("other enforcement modes report no hook state", async (t) => {
  const dir = await repository(t);
  await run(["init", "--yes", "--runtime", "none", "--cwd", dir]);
  assert.equal((await doctor(dir)).hooks, null);
  assert.doesNotMatch((await run(["status", "--cwd", dir])).out, /Hooks:/);
});

test("the JSON plan and the dry run report existing hooks without writing", async (t) => {
  const dir = await repository(t, HUSKY);
  const json = JSON.parse((await init(dir, "--json", "--dry-run")).out);
  assert.equal(json.hooks.state, "inactive");
  assert.equal(json.hooks.hooksPath, ".husky/_");
  assert.match((await init(dir, "--dry-run")).out, /Existing Git hooks/);
  await assert.rejects(access(path.join(dir, ".agents")));
});

test("the configuration reader follows Git's syntax", async (t) => {
  const cases = [
    ["[user]\n\thooksPath = other\n[core]\n\tbare = false\n", null],
    ["[core]\n\thookspath = \"my hooks\" # note\n", "my hooks"],
    ["[CORE]\n\thooksPath = first\n[core]\n\thooksPath = last ; note\n", "last"],
    ["[core] hooksPath = inline\n", "inline"],
    ["[core]\n\t# hooksPath = commented\n", null],
  ];
  for (const [text, expected] of cases) {
    const dir = await repository(t, text);
    assert.equal((await inspectGitHooks(dir)).hooksPath, expected, text);
  }
  const worktreeConfig = await repository(t, "[core]\n\tbare = false\n[extensions]\n\tworktreeConfig = true\n");
  await writeFile(path.join(worktreeConfig, ".git", "config.worktree"), "[core]\n\thooksPath = .husky/_\n", "utf8");
  assert.equal((await inspectGitHooks(worktreeConfig)).hooksPath, ".husky/_");
});

const gitAvailable = spawnSync("git", ["--version"]).status === 0;

test("with real Git, the linked gate blocks a push and the owner's hook gets the refs", { skip: (!posix || !gitAvailable) && "needs Git and a POSIX shell" }, async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "agentic-repo-hooks-git-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const repo = path.join(root, "repo");
  await mkdir(repo);
  const git = (...args) => spawnSync("git", ["-c", "user.email=test@example.com", "-c", "user.name=Test", ...args], { cwd: repo, encoding: "utf8" });
  spawnSync("git", ["init", "-q", "--bare", path.join(root, "remote.git")]);
  git("init", "-q", "-b", "main");
  git("remote", "add", "origin", path.join(root, "remote.git"));
  await hook(repo, ".git/hooks/pre-push", `#!/bin/sh\n${HOOK_LINK_BLOCK}echo "owner refs: $(grep -c refs/heads/main)"\n`);
  assert.equal((await init(repo)).code, 0, "already linked");
  assert.notEqual(git("config", "--local", "core.hooksPath").status, 0, "core.hooksPath stays unset");

  // A stand-in for the projected gate: it reads the refs like the real one, without npx.
  const gate = (exit) => hook(repo, ".agents/hooks/pre-push", `#!/bin/sh\necho "gate refs: $(grep -c refs/heads/main)"\nexit ${exit}\n`);
  await gate(1);
  git("add", "-A");
  git("commit", "-q", "-m", "kernel");
  const blocked = git("push", "origin", "main");
  assert.notEqual(blocked.status, 0);
  assert.match(blocked.stderr + blocked.stdout, /gate refs: 1/);
  assert.doesNotMatch(blocked.stderr + blocked.stdout, /owner refs/);
  await gate(0);
  const allowed = git("push", "origin", "main");
  assert.equal(allowed.status, 0, allowed.stderr);
  assert.match(allowed.stderr + allowed.stdout, /gate refs: 1[\s\S]*owner refs: 1/);
});
