import { access, chmod, readFile, readdir, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { resolveGitDirs } from "./git.mjs";

export const HOOKS_DIR = ".agents/hooks";
export const MANAGED_HOOKS = ["pre-push"];
const GATE_HOOK = `${HOOKS_DIR}/pre-push`;

// Added by the owner at the top of an existing pre-push hook (ADR-0035). Git sends
// the pushed refs on standard input, which only one reader can consume, so the
// block passes them to the gate and then gives them back to the owner's hook.
export const HOOK_LINK_BLOCK = `# agentic-repo-kit: run the governance gate, then give the pushed refs back to this hook
refs="$(cat)"
if [ -n "$refs" ] && [ -x ${GATE_HOOK} ]; then
  printf '%s\\n' "$refs" | ${GATE_HOOK} "$@" || exit 1
fi
exec <<REFS
$refs
REFS
`;

// Client-side hooks that Git runs from its hooks folder.
const GIT_HOOK_NAMES = new Set([
  "applypatch-msg", "pre-applypatch", "post-applypatch", "pre-commit", "pre-merge-commit",
  "prepare-commit-msg", "commit-msg", "post-commit", "pre-rebase", "post-checkout", "post-merge",
  "pre-push", "pre-auto-gc", "post-rewrite", "sendemail-validate", "reference-transaction", "post-index-change",
]);

// Minimal git-config editor scoped to the core.hooksPath key. Keeps the kit
// subprocess-free by writing .git/config directly, mirroring exclude.mjs.
function setCoreHooksPath(configText, value) {
  const lines = configText.split("\n");
  const isSection = (line) => /^\s*\[/.test(line);
  const isCoreHeader = (line) => /^\s*\[core\]\s*$/i.test(line);
  let coreStart = -1;
  for (let index = 0; index < lines.length; index += 1) {
    if (isCoreHeader(lines[index])) {
      coreStart = index;
      break;
    }
  }
  const entry = `\thooksPath = ${value}`;
  if (coreStart === -1) {
    const trimmed = configText.replace(/\n+$/, "");
    return `${trimmed ? `${trimmed}\n` : ""}[core]\n${entry}\n`;
  }
  let sectionEnd = lines.length;
  for (let index = coreStart + 1; index < lines.length; index += 1) {
    if (isSection(lines[index])) {
      sectionEnd = index;
      break;
    }
  }
  for (let index = coreStart + 1; index < sectionEnd; index += 1) {
    if (/^\s*hooksPath\s*=/i.test(lines[index])) {
      lines[index] = entry;
      return lines.join("\n");
    }
  }
  lines.splice(coreStart + 1, 0, entry);
  return lines.join("\n");
}

function removeCoreHooksPath(configText) {
  return configText
    .split("\n")
    .filter((line) => !/^\s*hooksPath\s*=/i.test(line))
    .join("\n");
}

// Value of a Git config variable: the last entry wins, names ignore case, and
// quotes and trailing comments are not part of the value.
function readConfigValue(configText, section, name) {
  let current = "";
  let value = null;
  for (const raw of configText.split(/\r?\n/)) {
    let line = raw.trim();
    const header = line.match(/^\[([^\]]*)\]\s*/);
    if (header) {
      current = header[1].trim().toLowerCase();
      line = line.slice(header[0].length);
    }
    const entry = line.match(/^([A-Za-z][A-Za-z0-9-]*)\s*=\s*(.*)$/);
    if (current !== section || !entry || entry[1].toLowerCase() !== name) continue;
    let text = "";
    let quoted = false;
    for (let index = 0; index < entry[2].length; index += 1) {
      const character = entry[2][index];
      if (character === "\\" && index + 1 < entry[2].length) text += entry[2][index += 1];
      else if (character === '"') quoted = !quoted;
      else if (!quoted && (character === "#" || character === ";")) break;
      else text += character;
    }
    value = text.trim();
  }
  return value;
}

async function readText(target) {
  try { return await readFile(target, "utf8"); } catch { return ""; }
}

// Git reads core.hooksPath from the common directory's config, also in a linked
// worktree (ADR-0026), unless the worktree has its own configuration file.
async function readHooksPath({ gitDir, commonDir }) {
  const shared = await readText(path.join(commonDir, "config"));
  if (readConfigValue(shared, "extensions", "worktreeconfig")?.toLowerCase() === "true") {
    const own = readConfigValue(await readText(path.join(gitDir, "config.worktree")), "core", "hookspath");
    if (own !== null) return own;
  }
  return readConfigValue(shared, "core", "hookspath");
}

async function isActiveHook(target) {
  try {
    const entry = await stat(target);
    return entry.isFile() && (process.platform === "win32" || (entry.mode & 0o111) !== 0);
  } catch {
    return false;
  }
}

async function listActiveHooks(directory) {
  let names = [];
  try { names = (await readdir(directory)).sort(); } catch {}
  const active = [];
  for (const name of names) {
    if (GIT_HOOK_NAMES.has(name) && await isActiveHook(path.join(directory, name))) active.push(name);
  }
  return active;
}

async function callsGate(target) {
  return (await readText(target)).split(/\r?\n/).some((line) => !line.trim().startsWith("#") && line.includes(GATE_HOOK));
}

// Describes how Git reaches the governance gate (ADR-0035):
// - active: core.hooksPath points at the kit's folder;
// - shadowing: the same, but it hides active hooks in .git/hooks;
// - linked: the owner's pre-push hook calls the gate;
// - inactive: nothing calls the gate.
export async function inspectGitHooks(cwd) {
  const dirs = await resolveGitDirs(cwd);
  if (!dirs) return { ok: false, reason: "no-git", state: null, hooksPath: null, activeHooks: [], linkTarget: null, installable: false };
  const hooksPath = await readHooksPath(dirs);
  const defaultDirectory = path.join(dirs.commonDir, "hooks");
  const activeHooks = await listActiveHooks(defaultDirectory);
  const resolved = hooksPath === null ? defaultDirectory : path.resolve(cwd, hooksPath.replace(/^~(?=\/|$)/, os.homedir()));
  const display = (target) => {
    const relative = path.relative(cwd, target);
    return (relative.startsWith("..") ? target : relative).split(path.sep).join("/");
  };

  if (hooksPath !== null && resolved === path.resolve(cwd, HOOKS_DIR)) {
    return { ok: true, state: activeHooks.length > 0 ? "shadowing" : "active", hooksPath, activeHooks, linkTarget: display(path.join(defaultDirectory, "pre-push")), installable: activeHooks.length === 0 };
  }
  // Husky 9 points Git at generated wrappers in `_` and keeps the owner's hooks in
  // the parent folder, where they need no executable bit.
  const wrapped = hooksPath !== null && path.basename(resolved) === "_";
  const ownHook = path.join(wrapped ? path.dirname(resolved) : resolved, "pre-push");
  const runs = await isActiveHook(path.join(resolved, "pre-push"));
  const linked = (await callsGate(ownHook)) && (runs || wrapped);
  return { ok: true, state: linked ? "linked" : "inactive", hooksPath, activeHooks, linkTarget: display(ownHook), installable: hooksPath === null && activeHooks.length === 0 };
}

// Points Git at the kit's folder only when that hides nothing. The owner's setup
// is never replaced (ADR-0035): the returned state tells the caller what is left.
export async function installGitHooks(cwd) {
  const before = await inspectGitHooks(cwd);
  if (!before.ok) return before;

  for (const name of MANAGED_HOOKS) {
    const hookFile = path.join(cwd, HOOKS_DIR, name);
    try {
      await access(hookFile);
      await chmod(hookFile, 0o755);
    } catch {}
  }
  if (!before.installable || before.hooksPath !== null) return before;

  const { commonDir } = await resolveGitDirs(cwd);
  const configPath = path.join(commonDir, "config");
  let configText = "";
  try { configText = await readFile(configPath, "utf8"); } catch (error) {
    // Only a missing file may be created: an unreadable one must not be replaced.
    if (error.code !== "ENOENT") throw error;
  }
  await writeFile(configPath, setCoreHooksPath(configText, HOOKS_DIR), "utf8");
  return { ...before, state: "active", hooksPath: HOOKS_DIR };
}

// Plain-text next step for a gate that needs attention, or null.
export function describeHookProblem(hooks) {
  if (hooks?.state === "shadowing") {
    return {
      problem: `core.hooksPath = ${hooks.hooksPath} hides active hooks in .git/hooks: ${hooks.activeHooks.join(", ")}.`,
      steps: "Next step: run `git config --unset core.hooksPath` to restore them, then run `npx agentic-repo-kit update` to see how to keep the governance gate.",
      link: false,
    };
  }
  if (hooks?.state !== "inactive") return null;
  if (hooks.installable) {
    return {
      problem: "Git does not run the governance gate (core.hooksPath is not set).",
      steps: "Next step: run `npx agentic-repo-kit update` to install it.",
      link: false,
    };
  }
  const found = hooks.hooksPath === null ? `.git/hooks: ${hooks.activeHooks.join(", ")}` : `core.hooksPath = ${hooks.hooksPath}`;
  return {
    problem: `Existing Git hooks are unchanged (${found}), so the governance gate does not run yet.`,
    steps: `Next step: add this block at the top of ${hooks.linkTarget}, after the #! line if there is one. Create an executable shell script if the file does not exist.`,
    link: true,
  };
}

// Only resets core.hooksPath when it still points at the managed directory, so
// we never clobber a hooks path the user configured for another purpose.
export async function uninstallGitHooks(cwd) {
  const dirs = await resolveGitDirs(cwd);
  if (!dirs) return { ok: false, reason: "no-git" };
  const configPath = path.join(dirs.commonDir, "config");
  const configText = await readText(configPath);
  if (readConfigValue(configText, "core", "hookspath") !== HOOKS_DIR) return { ok: true, removed: false };
  await writeFile(configPath, removeCoreHooksPath(configText), "utf8");
  return { ok: true, removed: true };
}
