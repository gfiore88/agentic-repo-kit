import { lstat, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { isUserOwnedPath } from "./catalog.mjs";

// Adoption of files that exist before `init` (ADR-0037). The owner's instructions go
// below the kit's text, so the lock can record the kit's text and `update` can merge
// later versions (ADR-0028). Nothing here writes to disk.

export const ADOPTION_HEADING = "## Instructions from before Agentic Repo Kit";
const CONTRACT = "AGENTS.md";
const INSTRUCTION_FILES = new Set([CONTRACT, "CLAUDE.md", "GEMINI.md", ".github/copilot-instructions.md"]);
// Configuration the kit only seeds: OpenCode reads AGENTS.md without it.
const SEED_FILES = new Set(["opencode.json"]);

function blocked(file, reason, step) {
  return { path: file, action: "blocked", reason, step };
}

function contentLines(text) {
  return text.split(/\r?\n/).map((line) => line.trimEnd()).filter(Boolean);
}

// Every adapter points its tool at AGENTS.md, so replacing a link is lossless only
// when the link leads there. Any other target would leave a tool without the rules.
async function leadsToContract(cwd, target) {
  try {
    const contract = path.join(cwd, CONTRACT);
    return (await lstat(contract)).isFile() && await realpath(target) === await realpath(contract);
  } catch {
    return false;
  }
}

async function classify(cwd, file) {
  const target = path.join(cwd, file.path);
  const entry = await lstat(target);
  const instructions = INSTRUCTION_FILES.has(file.path);

  if (entry.isSymbolicLink()) {
    if (instructions && file.path !== CONTRACT && await leadsToContract(cwd, target)) {
      return { path: file.path, action: "replace-link", reason: `the link leads to ${CONTRACT}, which keeps your text`, content: file.content };
    }
    return blocked(file.path, "it is a symbolic link", instructions
      ? `keep your instructions in a regular ${CONTRACT} and remove this link`
      : "replace the link with a regular file, or move it aside");
  }
  if (!entry.isFile()) return blocked(file.path, "it is not a regular file", "move it aside");
  if (isUserOwnedPath(file.path) || SEED_FILES.has(file.path)) {
    return { path: file.path, action: "keep", reason: "your file stays unchanged" };
  }
  if (!instructions) return blocked(file.path, "the kit needs its own version of this file", "move or rename yours, then run init again");

  const bytes = await readFile(target);
  const text = bytes.toString("utf8");
  if (!Buffer.from(text, "utf8").equals(bytes)) return blocked(file.path, "its text is not UTF-8", "save it as UTF-8");
  const lines = contentLines(text);
  if (lines.includes(ADOPTION_HEADING)) {
    return blocked(file.path, "it was already combined with the kit's text", "restore scaffold.lock, or move the file aside");
  }
  const known = new Set(contentLines(file.content));
  if (lines.every((line) => known.has(line))) {
    return { path: file.path, action: "replace", reason: "the kit's version already says the same", content: file.content };
  }
  return {
    path: file.path,
    action: "combine",
    reason: "the kit's text, then yours unchanged",
    content: `${file.content.replace(/\n+$/, "")}\n\n${ADOPTION_HEADING}\n\n${text}`,
  };
}

export async function planAdoption(cwd, plan, conflicts) {
  const byPath = new Map(plan.files.map((file) => [file.path, file]));
  const items = [];
  for (const relative of conflicts) items.push(await classify(cwd, byPath.get(relative)));
  return items;
}
