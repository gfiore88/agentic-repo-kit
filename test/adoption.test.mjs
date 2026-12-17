import test from "node:test";
import assert from "node:assert/strict";
import { lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "../plugins/agentic-repo/scripts/lib/args.mjs";
import { runCli } from "../plugins/agentic-repo/scripts/lib/cli.mjs";

const HEADING = "## Instructions from before Agentic Repo Kit";
const posix = process.platform !== "win32";

async function run(argv) {
  const out = [];
  const err = [];
  const originalOut = process.stdout.write;
  const originalErr = process.stderr.write;
  process.stdout.write = (chunk) => (out.push(String(chunk)), true);
  process.stderr.write = (chunk) => (err.push(String(chunk)), true);
  try {
    const code = await runCli(argv);
    return { code, out: out.join(""), err: err.join("") };
  } finally {
    process.stdout.write = originalOut;
    process.stderr.write = originalErr;
  }
}

async function repository(t, files = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "agentic-repo-adoption-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(dir, name)), { recursive: true });
    await writeFile(path.join(dir, name), content);
  }
  return dir;
}

const read = (dir, name) => readFile(path.join(dir, name), "utf8");
const init = (dir, runtime, ...extra) => run(["init", "--yes", "--runtime", runtime, "--cwd", dir, ...extra]);
const adopt = (dir, runtime, ...extra) => init(dir, runtime, "--keep-instructions", ...extra);

async function kitFile(t, runtime, name) {
  const dir = await repository(t);
  assert.equal((await init(dir, runtime)).code, 0);
  return read(dir, name);
}

test("--yes alone still writes nothing and names the flag and the manual steps", async (t) => {
  const dir = await repository(t, { "CLAUDE.md": "# Shop\n" });
  const result = await init(dir, "claude-code");
  assert.equal(result.code, 1);
  assert.match(result.out, /conflict: CLAUDE\.md/);
  assert.match(result.out, /--keep-instructions/);
  assert.match(result.out, /[Mm]ove/);
  assert.deepEqual(await readdir(dir), ["CLAUDE.md"]);
  assert.equal(await read(dir, "CLAUDE.md"), "# Shop\n");
});

test("--keep-instructions places the owner's text, unchanged, below the kit's text", async (t) => {
  const owner = {
    "AGENTS.md": "# Shop\r\n\r\nUse pnpm.\r\n",
    "CLAUDE.md": "Prefer small diffs — always.",
    "GEMINI.md": "\n\n# Gemini\n\n",
    ".github/copilot-instructions.md": "Use tabs.\n",
  };
  const dir = await repository(t, owner);
  const runtimes = "claude-code,gemini-cli,github-copilot";
  const result = await adopt(dir, runtimes);
  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /[Rr]eview/);
  for (const [name, text] of Object.entries(owner)) {
    const kit = await kitFile(t, runtimes, name);
    assert.equal(await read(dir, name), `${kit.replace(/\n+$/, "")}\n\n${HEADING}\n\n${text}`, name);
  }
  const doctor = JSON.parse((await run(["doctor", "--json", "--cwd", dir])).out);
  assert.equal(doctor.ok, true);
  assert.deepEqual(doctor.divergent.sort(), Object.keys(owner).sort());
  const before = await read(dir, "AGENTS.md");
  assert.equal((await run(["update", "--yes", "--cwd", dir])).code, 0);
  assert.equal(await read(dir, "AGENTS.md"), before);
});

test("a file that only repeats the kit's lines becomes the kit's file", async (t) => {
  const dir = await repository(t, { "AGENTS.md": "Use pnpm.\n", "CLAUDE.md": "@AGENTS.md" });
  assert.equal((await adopt(dir, "claude-code")).code, 0);
  assert.equal(await read(dir, "CLAUDE.md"), await kitFile(t, "claude-code", "CLAUDE.md"));
  assert.match(await read(dir, "AGENTS.md"), /Use pnpm\.\n$/);
});

test("a link to AGENTS.md is replaced, and nothing is written through it", { skip: !posix && "needs symbolic links" }, async (t) => {
  const dir = await repository(t, { "AGENTS.md": "Use pnpm.\n" });
  await symlink("AGENTS.md", path.join(dir, "CLAUDE.md"));
  assert.equal((await adopt(dir, "claude-code")).code, 0);
  assert.equal((await lstat(path.join(dir, "CLAUDE.md"))).isSymbolicLink(), false);
  assert.equal(await read(dir, "CLAUDE.md"), await kitFile(t, "claude-code", "CLAUDE.md"));
  assert.equal((await read(dir, "AGENTS.md")).split("Use pnpm.").length, 2, "the owner's text appears once");
});

test("other links stop the run with a next step", { skip: !posix && "needs symbolic links" }, async (t) => {
  const reversed = await repository(t, { "CLAUDE.md": "Use pnpm.\n" });
  await symlink("CLAUDE.md", path.join(reversed, "AGENTS.md"));
  const result = await adopt(reversed, "claude-code");
  assert.equal(result.code, 1);
  assert.match(result.out, /AGENTS\.md.*link/);
  assert.equal(await read(reversed, "CLAUDE.md"), "Use pnpm.\n");
  assert.deepEqual((await readdir(reversed)).sort(), ["AGENTS.md", "CLAUDE.md"]);

  const broken = await repository(t);
  await symlink("missing.md", path.join(broken, "AGENTS.md"));
  assert.equal((await adopt(broken, "none")).code, 1);
  assert.deepEqual(await readdir(broken), ["AGENTS.md"], "a broken link does not leave a partial kernel");
});

test("opencode.json and documentation stay as the owner wrote them", async (t) => {
  const owner = { "opencode.json": "{\"model\":\"x\"}\n", "docs/adr/README.md": "# Our ADRs\n" };
  const dir = await repository(t, owner);
  assert.equal((await adopt(dir, "opencode")).code, 0);
  assert.equal((await run(["update", "--yes", "--cwd", dir])).code, 0);
  for (const [name, text] of Object.entries(owner)) assert.equal(await read(dir, name), text);
});

test("one file that cannot be adopted stops everything", async (t) => {
  const dir = await repository(t, { "AGENTS.md": "Use pnpm.\n", ".claude/agents/code-reviewer.md": "mine\n", "THIRD_PARTY_NOTICES.md": "# Notices\n" });
  const result = await adopt(dir, "claude-code");
  assert.equal(result.code, 1);
  assert.match(result.out, /\.claude\/agents\/code-reviewer\.md/);
  assert.match(result.out, /THIRD_PARTY_NOTICES\.md/);
  assert.equal(await read(dir, "AGENTS.md"), "Use pnpm.\n");
  assert.deepEqual((await readdir(dir)).sort(), [".claude", "AGENTS.md", "THIRD_PARTY_NOTICES.md"]);
});

test("text that is not UTF-8 is not adopted", async (t) => {
  const bytes = Buffer.from([0x55, 0x73, 0x65, 0x20, 0xe8, 0x0a]);
  const dir = await repository(t, { "AGENTS.md": bytes });
  const result = await adopt(dir, "none");
  assert.equal(result.code, 1);
  assert.match(result.out, /UTF-8/);
  assert.deepEqual(await readFile(path.join(dir, "AGENTS.md")), bytes);
});

test("adoption is refused in an initialized repository", async (t) => {
  const dir = await repository(t, { "AGENTS.md": "Use pnpm.\n" });
  assert.equal((await adopt(dir, "none")).code, 0);
  const before = await read(dir, "AGENTS.md");
  const again = await adopt(dir, "none");
  assert.equal(again.code, 1);
  assert.match(again.out + again.err, /npx agentic-repo-kit update/);
  const plain = await init(dir, "none");
  assert.equal(plain.code, 1);
  assert.doesNotMatch(plain.out, /--keep-instructions/, "the flag is not suggested where it is refused");
  await rm(path.join(dir, "scaffold.lock"));
  assert.equal((await adopt(dir, "none")).code, 1, "a lost lock does not allow a second adoption");
  assert.equal(await read(dir, "AGENTS.md"), before);
});

test("dry run and JSON describe the adoption without writing", async (t) => {
  const dir = await repository(t, { "AGENTS.md": "Use pnpm.\n", "CLAUDE.md": "@AGENTS.md\n" });
  const dry = await adopt(dir, "claude-code", "--dry-run");
  assert.equal(dry.code, 0);
  assert.match(dry.out, /AGENTS\.md/);
  const json = JSON.parse((await adopt(dir, "claude-code", "--dry-run", "--json")).out);
  assert.deepEqual(json.conflicts, ["AGENTS.md", "CLAUDE.md"]);
  assert.deepEqual(json.adoption.map(({ path: file, action }) => [file, action]), [["AGENTS.md", "combine"], ["CLAUDE.md", "replace"]]);
  assert.equal((await init(dir, "claude-code", "--dry-run")).code, 1);
  assert.deepEqual((await readdir(dir)).sort(), ["AGENTS.md", "CLAUDE.md"]);
});

test("--keep-instructions applies only to init, and --force help matches update", async () => {
  assert.equal(parseArgs(["init", "--keep-instructions"]).keepInstructions, true);
  assert.throws(() => parseArgs(["update", "--keep-instructions"]), /applies only to init/);
  const { out } = await run(["--help"]);
  assert.match(out, /--keep-instructions/);
  assert.doesNotMatch(out, /default: stop and report/);
});
