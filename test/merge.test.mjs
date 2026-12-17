import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { LEGACY_VERSIONS, readTarball, rebuildBase } from "../plugins/agentic-repo/scripts/lib/base.mjs";
import { buildPlan } from "../plugins/agentic-repo/scripts/lib/plan.mjs";
import { inspectUpdate } from "../plugins/agentic-repo/scripts/lib/writer.mjs";
import { runCli } from "../plugins/agentic-repo/scripts/lib/cli.mjs";
import { hasConflictMarkers, isRewritten, kitChanges, mergeThreeWay } from "../plugins/agentic-repo/scripts/lib/merge.mjs";
import { sha256 } from "../plugins/agentic-repo/scripts/lib/plan.mjs";
import { movePins } from "../plugins/agentic-repo/scripts/lib/merge.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OLD_VERSION = "0.0.1-test";
const NEW_RULE = "Never load the whole repository into context when the digest and the index can route the task.";
const OLD_RULE = "Never load the whole repository into context.";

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

async function tempDir(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "agentic-repo-merge-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

function useEnv(t, values) {
  const saved = Object.fromEntries(Object.keys(values).map((key) => [key, process.env[key]]));
  Object.assign(process.env, values);
  t.after(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

// --- tarball fixtures --------------------------------------------------------

function tarHeader(name, size, type = "0") {
  const header = Buffer.alloc(512);
  header.write(name.slice(0, 100), 0, "utf8");
  header.write("0000644\0", 100, "latin1");
  header.write("0000000\0", 108, "latin1");
  header.write("0000000\0", 116, "latin1");
  header.write(`${size.toString(8).padStart(11, "0")}\0`, 124, "latin1");
  header.write("00000000000\0", 136, "latin1");
  header.write(type, 156, "latin1");
  header.write("ustar\u000000", 257, "latin1");
  header.fill(0x20, 148, 156);
  let sum = 0;
  for (const byte of header) sum += byte;
  header.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "latin1");
  return header;
}

function padded(buffer) {
  const rest = buffer.length % 512;
  return rest === 0 ? buffer : Buffer.concat([buffer, Buffer.alloc(512 - rest)]);
}

function paxRecord(key, value) {
  const body = ` ${key}=${value}\n`;
  let length = Buffer.byteLength(body) + 1;
  while (String(length).length + Buffer.byteLength(body) !== length) length = String(length).length + Buffer.byteLength(body);
  return `${length}${body}`;
}

function buildTarball(files, { longNames = "pax" } = {}) {
  const parts = [];
  for (const [name, content] of files) {
    const data = Buffer.from(content);
    if (Buffer.byteLength(name) > 100) {
      const extension = longNames === "gnu" ? Buffer.from(`${name}\0`) : Buffer.from(paxRecord("path", name));
      parts.push(tarHeader(longNames === "gnu" ? "././@LongLink" : "PaxHeader", extension.length, longNames === "gnu" ? "L" : "x"), padded(extension));
    }
    parts.push(tarHeader(name, data.length), padded(data));
  }
  parts.push(Buffer.alloc(1024));
  return gzipSync(Buffer.concat(parts));
}

async function listFiles(root, current = root) {
  const files = [];
  for (const entry of await readdir(current, { withFileTypes: true })) {
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(root, absolute));
    else if (entry.isFile() && entry.name !== ".DS_Store") files.push(absolute);
  }
  return files;
}

// A published "previous version" of the kit: today's sources with an older rule in
// AGENTS.md and an extra registry line, packed like an npm tarball.
async function previousPackage(root, older = (text) => text) {
  const pkg = path.join(root, "pkg", "package");
  await cp(path.join(repoRoot, "plugins", "agentic-repo"), path.join(pkg, "plugins", "agentic-repo"), { recursive: true });
  await writeFile(path.join(pkg, "package.json"), `${JSON.stringify({ name: "agentic-repo-kit", version: OLD_VERSION })}\n`, "utf8");
  const blueprint = path.join(pkg, "plugins", "agentic-repo", "assets", "blueprints", "base");
  const agents = path.join(blueprint, "AGENTS.md");
  await writeFile(agents, older((await readFile(agents, "utf8")).replace(NEW_RULE, OLD_RULE)), "utf8");
  const registry = path.join(blueprint, ".agents", "registry.md");
  await writeFile(registry, `${await readFile(registry, "utf8")}\nLegacy role list.\n`, "utf8");
  const entries = [];
  for (const file of await listFiles(path.join(root, "pkg"))) {
    entries.push([path.relative(path.join(root, "pkg"), file).split(path.sep).join("/"), await readFile(file)]);
  }
  return { pkg, tarball: buildTarball(entries) };
}

// A repository generated by the previous version, as its own `init` would write it.
async function previousRepository(root, pkg) {
  const library = path.join(pkg, "plugins", "agentic-repo");
  const { buildPlan } = await import(pathToFileURL(path.join(library, "scripts", "lib", "plan.mjs")).href);
  const plan = await buildPlan({ assetsRoot: path.join(library, "assets"), skillsRoot: path.join(library, "skills"), runtimes: [], enforce: "none", profile: "full" });
  const repo = path.join(root, "repo");
  for (const file of plan.files) {
    const target = path.join(repo, file.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, file.content, "utf8");
  }
  return repo;
}

async function startRegistry(t, tarball, { integrity } = {}) {
  let requests = 0;
  const server = http.createServer((request, response) => {
    requests += 1;
    const base = `http://127.0.0.1:${server.address().port}`;
    if (request.url === `/agentic-repo-kit/${OLD_VERSION}`) {
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify({
        name: "agentic-repo-kit",
        version: OLD_VERSION,
        dist: { tarball: `${base}/agentic-repo-kit-${OLD_VERSION}.tgz`, integrity: integrity ?? `sha512-${createHash("sha512").update(tarball).digest("base64")}` },
      }));
    } else if (request.url === `/agentic-repo-kit-${OLD_VERSION}.tgz`) response.end(tarball);
    else {
      response.statusCode = 404;
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return { url: `http://127.0.0.1:${server.address().port}/`, requests: () => requests };
}

async function unusedRegistryUrl() {
  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return `http://127.0.0.1:${port}/`;
}

// --- merge engine ---------------------------------------------------------------

test("mergeThreeWay keeps both sides when their changes do not overlap", () => {
  const base = "1\n2\n3\n4\n5 old\n\nlast\n";
  const ours = "1\n2\n3\n4\n5 old\n6 ours\n7 ours\n\nlast\n";
  const theirs = "1 pinned\n2\n3\n4\n5 new\n\nlast\n";
  assert.deepEqual(mergeThreeWay(base, ours, theirs), { content: "1 pinned\n2\n3\n4\n5 new\n6 ours\n7 ours\n\nlast\n", conflicts: 0 });
  assert.equal(mergeThreeWay("a\nb\nc\nd\ne\n", "a\nB\nc\nd\ne\n", "a\nb\nc\nD\ne\n").content, "a\nB\nc\nD\ne\n");
  assert.equal(mergeThreeWay("a\nb\nc\n", "a\nX\nc\n", "a\nX\nc\n").content, "a\nX\nc\n", "identical edits");
  assert.equal(mergeThreeWay("a\r\nb\r\nc\r\n", "a\r\nours\r\nc\r\n", "a\r\nb\r\nc\r\nkit\r\n").content, "a\r\nours\r\nc\r\nkit\r\n", "CRLF");
  assert.equal(mergeThreeWay("a\n", "a\nmine\n", "a\n").content, "a\nmine\n", "no kit change keeps the owner's file");
});

test("mergeThreeWay marks overlapping changes", () => {
  const overlap = mergeThreeWay("a\nb\nc\n", "a\nours\nc\n", "a\nkit\nc\n", { version: "9.9.9" });
  assert.equal(overlap.conflicts, 1);
  assert.equal(overlap.content, "a\n<<<<<<< yours\nours\n=======\nkit\n>>>>>>> agentic-repo-kit 9.9.9\nc\n");
  assert.equal(hasConflictMarkers(overlap.content), true);
  assert.equal(mergeThreeWay("a\n", "a\nours\n", "a\nkit\n").conflicts, 1, "different appends at the same place");
  assert.equal(hasConflictMarkers("<<<<<<< HEAD\nx\n=======\ny\n>>>>>>> other\n"), false, "only the kit's own markers count");
});

test("mergeThreeWay does not place kit changes next to unrelated blank lines", () => {
  const base = "# Kit\n\nkit one\n\n```text\nkit two\n```\n\nkit three\n";
  const theirs = "# Kit\n\nkit one\n\n```text\nkit two\n```\n\nkit new paragraph\n\nkit three\n";
  const ours = "# Mine\n\nown one\n\n```text\nown two\n```\n\nown three\n";
  const result = mergeThreeWay(base, ours, theirs, { version: "9.9.9" });
  assert.equal(result.conflicts, 1);
  const outside = result.content.replace(/^<<<<<<< yours\n[\s\S]*?^>>>>>>> .*\n/gm, "");
  assert.doesNotMatch(outside, /kit/, "no kit line outside the markers");
  for (const line of ours.split("\n")) assert.ok(result.content.includes(line), line);

  const half = mergeThreeWay(base, "# Kit\n\nkit one\n\nown two\n\nown three\n", theirs.replace("kit one", "kit one, revised"));
  assert.match(half.content, /^# Kit\n\nkit one, revised\n/, "sections the owner kept still receive the kit's changes");
  assert.doesNotMatch(half.content.replace(/^<<<<<<< yours\n[\s\S]*?^>>>>>>> .*\n/gm, ""), /kit new paragraph/);
});

test("isRewritten compares the share of the kit's lines that are left", () => {
  const lines = Array.from({ length: 20 }, (_, index) => `Kit rule ${index}`);
  const base = `${lines.join("\n\n")}\n`;
  const keeping = (count) => `${lines.slice(0, count).join("\n")}\n\nMy own rule.\n`;
  assert.equal(isRewritten(base, keeping(3)), true, "15%");
  assert.equal(isRewritten(base, keeping(4)), false, "20%");
  assert.equal(isRewritten(base, keeping(20).replaceAll("\n", "\r\n")), false, "line endings do not count");
  assert.equal(isRewritten("Kit rule\n\n---\n", "Mine\n"), false, "short files are always merged");
  const nine = lines.slice(0, 9).join("\n\n---\n\n");
  assert.equal(isRewritten(nine, "Mine\n"), false, "nine lines with text");
  assert.equal(isRewritten(`${nine}\n\nKit rule 9\n`, "Mine\n"), true, "ten lines with text");
});

test("kitChanges names the section of each change and ignores version pins", () => {
  const base = "# Title\n\nRun `npx --yes agentic-repo-kit@1.0.0 status`.\n\n## Work\n\n```markdown\n### Template\n```\n\nOld rule.\n\n## Done\n\nLast.\n";
  const theirs = "# Title\n\nRun `npx --yes agentic-repo-kit@2.0.0 status`.\n\n## Work\n\n```markdown\n### Template\n```\n\nNew rule.\n\n## Done\n\nLast.\n\nAdded.\n";
  assert.deepEqual(kitChanges("AGENTS.md", base, theirs), [
    { section: "Work", removed: ["Old rule."], added: ["New rule."] },
    { section: "Done", removed: [], added: ["Added."] },
  ]);
  assert.deepEqual(kitChanges("AGENTS.md", base, base.replace("@1.0.0", "@2.0.0")), []);
  assert.deepEqual(kitChanges("a.toml", "# note\nold = 1\n", "# note\nnew = 1\n"), [{ section: null, removed: ["old = 1"], added: ["new = 1"] }]);
});

// --- tarball reader -------------------------------------------------------------

test("readTarball reads PAX and GNU long names and refuses paths outside the archive", () => {
  const long = `package/${"deep/".repeat(25)}file.md`;
  for (const longNames of ["pax", "gnu"]) {
    const files = readTarball(buildTarball([["package/package.json", "{}"], [long, "content"]], { longNames }));
    assert.equal(files.get(long).toString(), "content", longNames);
    assert.equal(files.get("package/package.json").toString(), "{}");
  }
  assert.throws(() => readTarball(buildTarball([["../escape.txt", "x"]])), /unsafe path/);
});

// --- update -------------------------------------------------------------------

test("update merges a customized kernel file with the changes of a newer kit version", async (t) => {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root);
  const repo = await previousRepository(root, pkg);
  const registry = await startRegistry(t, tarball);
  useEnv(t, { npm_config_registry: registry.url, AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const agentsPath = path.join(repo, "AGENTS.md");
  await writeFile(agentsPath, `${await readFile(agentsPath, "utf8")}\n## Project rules\n\n- Keep the public API stable.\n`, "utf8");

  const result = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(result.code, 0, result.err);
  const report = JSON.parse(result.out);
  assert.deepEqual(report.merged, ["AGENTS.md"]);
  assert.ok(report.updated.includes(".agents/registry.md"), "unmodified files are updated as before");
  assert.deepEqual([report.conflicted, report.kept, report.conflicts], [[], [], []]);
  const agents = await readFile(agentsPath, "utf8");
  assert.match(agents, /Keep the public API stable/);
  assert.ok(agents.includes(NEW_RULE), "the kit's change is applied");
  assert.doesNotMatch(agents, new RegExp(`agentic-repo-kit@${OLD_VERSION}`), "version pins move to the running version");
  assert.doesNotMatch(await readFile(path.join(repo, ".agents/registry.md"), "utf8"), /Legacy role list/);
  assert.equal((await run(["verify", "--cwd", repo])).code, 0);
});

test("overlapping edits get conflict markers while the rest of the kernel is updated", async (t) => {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root);
  const repo = await previousRepository(root, pkg);
  const registry = await startRegistry(t, tarball);
  useEnv(t, { npm_config_registry: registry.url, AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const agentsPath = path.join(repo, "AGENTS.md");
  await writeFile(agentsPath, (await readFile(agentsPath, "utf8")).replace(OLD_RULE, "Never load the whole repository: our own rule."), "utf8");

  assert.equal((await run(["update", "--dry-run", "--cwd", repo])).code, 1);
  const downloads = registry.requests();
  assert.equal(downloads, 2, "metadata and tarball");
  const preview = await run(["update", "--dry-run", "--cwd", repo]);
  assert.match(preview.out, /conflict markers \(your edits and the kit's overlap\): AGENTS\.md/);
  assert.equal(registry.requests(), downloads, "the verified package is cached");

  const result = await run(["update", "--yes", "--cwd", repo]);
  assert.equal(result.code, 1);
  assert.match(result.out, /Resolve the conflict markers .* in: AGENTS\.md/);
  const agents = await readFile(agentsPath, "utf8");
  assert.match(agents, /^<<<<<<< yours\nNever load the whole repository: our own rule\.\n=======\n/m);
  assert.doesNotMatch(await readFile(path.join(repo, ".agents/registry.md"), "utf8"), /Legacy role list/);

  const doctor = JSON.parse((await run(["doctor", "--json", "--cwd", repo])).out);
  assert.equal(doctor.ok, false);
  assert.deepEqual(doctor.conflicted, ["AGENTS.md"]);
  const verify = JSON.parse((await run(["verify", "--json", "--cwd", repo])).out);
  assert.ok(verify.violations.some((violation) => violation.kind === "merge-conflict" && violation.detail.startsWith("AGENTS.md")));
});

test("without a base the customized file is kept with its lock entry and merges later", async (t) => {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root);
  const repo = await previousRepository(root, pkg);
  const oldHash = JSON.parse(await readFile(path.join(repo, "scaffold.lock"), "utf8")).managedFiles.find((entry) => entry.path === "AGENTS.md").sha256;
  useEnv(t, { npm_config_registry: await unusedRegistryUrl(), AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const agentsPath = path.join(repo, "AGENTS.md");
  const customized = `${await readFile(agentsPath, "utf8")}\n## Project rules\n`;
  await writeFile(agentsPath, customized, "utf8");

  const offline = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(offline.code, 1);
  const report = JSON.parse(offline.out);
  assert.equal(report.kept.length, 1);
  assert.equal(report.kept[0].path, "AGENTS.md");
  assert.match(report.kept[0].reason, new RegExp(`cannot rebuild ${OLD_VERSION.replaceAll(".", "\\.")}`));
  assert.equal(await readFile(agentsPath, "utf8"), customized);
  const carried = JSON.parse(await readFile(path.join(repo, "scaffold.lock"), "utf8")).managedFiles.find((entry) => entry.path === "AGENTS.md");
  assert.deepEqual([carried.sha256, carried.kitVersion], [oldHash, OLD_VERSION]);

  const registry = await startRegistry(t, tarball);
  process.env.npm_config_registry = registry.url;
  const online = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(online.code, 0, online.err);
  assert.deepEqual(JSON.parse(online.out).merged, ["AGENTS.md"]);
  assert.ok((await readFile(agentsPath, "utf8")).includes(NEW_RULE));
  const settled = JSON.parse(await readFile(path.join(repo, "scaffold.lock"), "utf8")).managedFiles.find((entry) => entry.path === "AGENTS.md");
  assert.equal(settled.kitVersion, undefined, "the entry follows the lock's version again");
});

test("a package that does not match the registry's integrity hash is refused", async (t) => {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root);
  const repo = await previousRepository(root, pkg);
  const registry = await startRegistry(t, tarball, { integrity: `sha512-${createHash("sha512").update("tampered").digest("base64")}` });
  useEnv(t, { npm_config_registry: registry.url, AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const agentsPath = path.join(repo, "AGENTS.md");
  await writeFile(agentsPath, `${await readFile(agentsPath, "utf8")}\n## Project rules\n`, "utf8");

  const result = JSON.parse((await run(["update", "--yes", "--json", "--cwd", repo])).out);
  assert.match(result.kept[0].reason, /does not match the registry's integrity hash/);
});

test("the running version is its own base and needs no download", async (t) => {
  const root = await tempDir(t);
  useEnv(t, { npm_config_registry: await unusedRegistryUrl(), AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const repo = path.join(root, "repo");
  assert.equal((await run(["init", "--yes", "--runtime", "github-copilot", "--cwd", repo])).code, 0);
  const instructions = path.join(repo, ".github", "copilot-instructions.md");
  const customized = `${await readFile(instructions, "utf8")}\n- Client rule.\n`;
  await writeFile(instructions, customized, "utf8");
  const result = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(result.code, 0, result.err);
  assert.deepEqual(JSON.parse(result.out).retained, [".github/copilot-instructions.md"]);
  assert.equal(await readFile(instructions, "utf8"), customized);
  const entry = JSON.parse(await readFile(path.join(repo, "scaffold.lock"), "utf8")).managedFiles.find((item) => item.path === ".github/copilot-instructions.md");
  assert.notEqual(entry.sha256, sha256(customized), "the lock keeps the kit's content as the next base");
});

// --- rewritten files (ADR-0041) -------------------------------------------------

const OWN_CONTRACT = `# Project Operating Guide

> **Project**: Example Shop

---

## 1. Mission

This project sells example products.

### 1.1 Reuse before build

- Look for an existing library before writing one.

---

## 2. Workflow

\`\`\`mermaid
flowchart TD
    A[Request] --> B[Design]

    B --> C[Build]
\`\`\`

### 2.1 Bugs

1. Write a failing test.
2. Fix the cause.

---

## 3. Decisions

\`\`\`markdown
# Title

## Context
\`\`\`

---

## 4. Retrospective

- Propose rule changes to the owner.
`;
const NEW_PARAGRAPH = "The block disappears with the chat.";
const withoutParagraph = (text) => text.replace(new RegExp(`^${NEW_PARAGRAPH}.*\\n\\n`, "m"), "");

async function rewrittenRepository(t, content = OWN_CONTRACT) {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root, withoutParagraph);
  const repo = await previousRepository(root, pkg);
  const registry = await startRegistry(t, tarball);
  useEnv(t, { npm_config_registry: registry.url, AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const agentsPath = path.join(repo, "AGENTS.md");
  await writeFile(agentsPath, content, "utf8");
  return { root, repo, agentsPath };
}

test("update keeps a rewritten file and lists the kit's changes once", async (t) => {
  const { repo, agentsPath } = await rewrittenRepository(t);
  const lockPath = path.join(repo, "scaffold.lock");
  const lockBefore = await readFile(lockPath, "utf8");

  const preview = await run(["update", "--dry-run", "--cwd", repo]);
  assert.equal(preview.code, 0, preview.err);
  assert.match(preview.out, /conflicts: 0$/m);
  assert.match(preview.out, /keep \(rewritten by you; 2 kit changes listed below\): AGENTS\.md/);
  assert.match(preview.out, new RegExp(`Kit changes in AGENTS\\.md since ${OLD_VERSION}`));
  assert.ok(preview.out.includes(`    - ${OLD_RULE}`));
  assert.ok(preview.out.includes(`    + ${NEW_RULE}`));
  assert.ok(preview.out.includes(`    + ${NEW_PARAGRAPH}`));
  assert.match(preview.out, /^ {2}Session bootstrap$/m);
  assert.match(preview.out, /^ {2}Development governance$/m);
  assert.equal(await readFile(lockPath, "utf8"), lockBefore, "a dry run does not use up the list");

  const result = await run(["update", "--yes", "--cwd", repo]);
  assert.equal(result.code, 0, result.err);
  assert.ok(result.out.includes(`    + ${NEW_RULE}`));
  assert.match(result.out, /Kept AGENTS\.md as you wrote it\. .*not listed again/);
  assert.equal(await readFile(agentsPath, "utf8"), OWN_CONTRACT);
  assert.doesNotMatch(await readFile(path.join(repo, ".agents/registry.md"), "utf8"), /Legacy role list/);
  const entry = JSON.parse(await readFile(lockPath, "utf8")).managedFiles.find((item) => item.path === "AGENTS.md");
  assert.equal(entry.kitVersion, undefined);
  assert.notEqual(entry.sha256, sha256(OWN_CONTRACT));

  const doctor = JSON.parse((await run(["doctor", "--json", "--cwd", repo])).out);
  assert.equal(doctor.ok, true);
  assert.deepEqual(doctor.divergent, ["AGENTS.md"]);
  const again = JSON.parse((await run(["update", "--yes", "--json", "--cwd", repo])).out);
  assert.deepEqual([again.rewritten, again.retained], [[], ["AGENTS.md"]]);
});

test("update --json reports a rewritten file with its changes, and CRLF is untouched", async (t) => {
  const own = OWN_CONTRACT.replaceAll("\n", "\r\n");
  const { repo, agentsPath } = await rewrittenRepository(t, own);
  const result = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(result.code, 0, result.err);
  const report = JSON.parse(result.out);
  assert.deepEqual([report.conflicted, report.kept, report.merged], [[], [], []]);
  assert.equal(report.rewritten.length, 1);
  const [{ path: file, since, changes }] = report.rewritten;
  assert.deepEqual([file, since], ["AGENTS.md", OLD_VERSION]);
  assert.deepEqual(changes.map((change) => change.section), ["Session bootstrap", "Development governance"]);
  assert.deepEqual(changes[0], { section: "Session bootstrap", removed: [OLD_RULE], added: [NEW_RULE] });
  assert.equal(await readFile(agentsPath, "utf8"), own);
});

test("update --force still replaces a rewritten file", async (t) => {
  const { repo, agentsPath } = await rewrittenRepository(t);
  assert.equal((await run(["update", "--yes", "--force", "--cwd", repo])).code, 0);
  assert.ok((await readFile(agentsPath, "utf8")).includes(NEW_RULE));
});

test("a rewritten file without a base is kept and its changes are listed later", async (t) => {
  const { repo, agentsPath } = await rewrittenRepository(t);
  const registry = process.env.npm_config_registry;
  process.env.npm_config_registry = await unusedRegistryUrl();
  const offline = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(offline.code, 1);
  assert.equal(JSON.parse(offline.out).kept[0].path, "AGENTS.md");
  process.env.npm_config_registry = registry;
  const online = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(online.code, 0, online.err);
  const [entry] = JSON.parse(online.out).rewritten;
  assert.deepEqual([entry.since, entry.changes.length], [OLD_VERSION, 2]);
  assert.equal(await readFile(agentsPath, "utf8"), OWN_CONTRACT);
});

// --- fewer manual merges (ADR-0044) ---------------------------------------------

test("movePins moves only the kit's own pin", () => {
  const text = "Run `npx --yes agentic-repo-kit@1.2.3 status`, not agentic-repo-kit@1.2.30, agentic-repo-kit@1.2.3-beta, or agentic-repo-kit@9.9.9.\nagentic-repo-kit@1.2.3\n";
  assert.equal(movePins(text, "1.2.3", "2.0.0"), "Run `npx --yes agentic-repo-kit@2.0.0 status`, not agentic-repo-kit@1.2.30, agentic-repo-kit@1.2.3-beta, or agentic-repo-kit@9.9.9.\nagentic-repo-kit@2.0.0\n");
  assert.equal(movePins(text, null, "2.0.0"), text);
});

test("an edited line with a version pin merges and gets the new pin", async (t) => {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root);
  const repo = await previousRepository(root, pkg);
  const registry = await startRegistry(t, tarball);
  useEnv(t, { npm_config_registry: registry.url, AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") });
  const agentsPath = path.join(repo, "AGENTS.md");
  const original = await readFile(agentsPath, "utf8");
  const pinned = original.split("\n").find((line) => line.includes(`agentic-repo-kit@${OLD_VERSION} status`));
  assert.ok(pinned, "the contract has a pinned status command");
  const other = `- Our tool: \`npx agentic-repo-kit@${OLD_VERSION}2 doctor\`.`;
  await writeFile(agentsPath, `${original.replace(pinned, `${pinned} Run it first.`)}\n## Project rules\n\n${other}\n`, "utf8");

  const result = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(result.code, 0, result.err);
  assert.deepEqual(JSON.parse(result.out).merged, ["AGENTS.md"]);
  const agents = await readFile(agentsPath, "utf8");
  const version = JSON.parse(await readFile(path.join(repoRoot, "package.json"), "utf8")).version;
  assert.ok(agents.includes(`${pinned.replace(OLD_VERSION, version)} Run it first.`), "the owner's edit is kept with the new pin");
  assert.ok(agents.includes(other), "a pin to another version stays");
  assert.ok(agents.includes(NEW_RULE));
  assert.equal(hasConflictMarkers(agents), false);

  const again = await run(["update", "--yes", "--json", "--cwd", repo]);
  assert.equal(again.code, 0, again.err);
  assert.deepEqual(JSON.parse(again.out).conflicted, []);
});

test("an edited pinned line that the kit also changed still conflicts", async (t) => {
  const pinned = (version) => `1. Run \`npx --yes agentic-repo-kit@${version} status\`.\n`;
  const base = `# Kit\n\n${pinned("1.0.0")}`;
  const ours = `# Kit\n\n${pinned("1.0.0").replace("status`.", "status` first.")}`;
  const theirs = `# Kit\n\n${pinned("2.0.0").replace("1. Run", "1. Always run")}`;
  const { mergeThreeWay } = await import("../plugins/agentic-repo/scripts/lib/merge.mjs");
  assert.equal(mergeThreeWay(movePins(base, "1.0.0", "2.0.0"), movePins(ours, "1.0.0", "2.0.0"), theirs).conflicts, 1);
});

test("a lock without a version finds its base by the hashes of the files", async (t) => {
  const root = await tempDir(t);
  const { pkg, tarball } = await previousPackage(root);
  const repo = await previousRepository(root, pkg);
  const registry = await startRegistry(t, tarball);
  const env = { npm_config_registry: registry.url, AGENTIC_REPO_KIT_CACHE: path.join(root, "cache") };
  const { kitVersion, ...lock } = JSON.parse(await readFile(path.join(repo, "scaffold.lock"), "utf8"));
  assert.equal(kitVersion, OLD_VERSION);
  assert.deepEqual(LEGACY_VERSIONS.slice(0, 2), ["0.6.0", "0.5.2"], "newest first");

  const found = await rebuildBase(lock, ["AGENTS.md", ".agents/registry.md"], { env, legacyVersions: ["9.9.9-missing", OLD_VERSION, "9.9.8-unused"] });
  assert.deepEqual([...found.bases.keys()].sort(), [".agents/registry.md", "AGENTS.md"]);
  assert.equal(found.versions.get("AGENTS.md"), OLD_VERSION);
  assert.equal(found.reasons.size, 0);
  assert.equal(registry.requests(), 3, "one miss, then metadata and tarball; the search stops at the first match");

  const changed = { ...lock, managedFiles: lock.managedFiles.map((entry) => entry.path === "AGENTS.md" ? { ...entry, sha256: "0".repeat(64) } : entry) };
  const none = await rebuildBase(changed, ["AGENTS.md"], { env, legacyVersions: [OLD_VERSION] });
  assert.equal(none.bases.size, 0);
  assert.equal(none.reasons.get("AGENTS.md"), "no version before 0.7.0 matches the lock");

  const offline = await rebuildBase(lock, ["AGENTS.md"], { env: { ...env, npm_config_registry: await unusedRegistryUrl(), AGENTIC_REPO_KIT_CACHE: path.join(root, "empty") }, legacyVersions: [OLD_VERSION] });
  assert.match(offline.reasons.get("AGENTS.md"), /^no version before 0\.7\.0 matches the lock \(cannot rebuild /);
});

test("generated files end with one newline", async () => {
  const plan = await buildPlan({
    assetsRoot: path.join(repoRoot, "plugins/agentic-repo/assets"),
    skillsRoot: path.join(repoRoot, "plugins/agentic-repo/skills"),
    runtimes: ["codex", "claude-code", "github-copilot", "antigravity", "gemini-cli", "cursor", "opencode", "kiro"],
    enforce: "hooks",
  });
  const extra = plan.files.filter((file) => !file.path.startsWith(".agents/upstream/") && /\n\n$/.test(file.content)).map((file) => file.path);
  assert.deepEqual(extra, []);
});

test("a customized file does not change only because the kit dropped a final blank line", async (t) => {
  const repo = await tempDir(t);
  assert.equal((await run(["init", "--yes", "--runtime", "github-copilot", "--cwd", repo])).code, 0);
  const plan = await buildPlan({ assetsRoot: path.join(repoRoot, "plugins/agentic-repo/assets"), skillsRoot: path.join(repoRoot, "plugins/agentic-repo/skills"), runtimes: ["github-copilot"] });
  const relative = ".github/copilot-instructions.md";
  const kit = plan.files.find((file) => file.path === relative).content;
  const base = `${kit}\n`;
  const previousLock = { managedFiles: [{ path: relative, sha256: sha256(base) }] };
  for (const owner of [`${base}## Mine\n`, `${base}\n## Mine\n`, kit.replace(/\n$/, "\n## Mine\n")]) {
    await writeFile(path.join(repo, relative), owner, "utf8");
    const result = await inspectUpdate(repo, { files: [plan.files.find((file) => file.path === relative)] }, { previousLock, merge: { bases: new Map([[relative, base]]), reasons: new Map(), version: "9.9.9" } });
    assert.deepEqual(result.retained, [relative], JSON.stringify(owner.slice(-20)));
  }
});
