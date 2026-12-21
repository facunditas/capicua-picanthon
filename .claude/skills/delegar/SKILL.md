---
name: delegar
description: Delegate an execution task to an Antigravity worker through T3 Code's delegate_task, then review the result. Use whenever work with a clear spec can be handed off (a component, a script, a data file, a copy pass).
---

# Delegate a task to an Antigravity worker

The worker gets only what you send it: none of this conversation reaches it. It reads `AGENTS.md` on its own; everything else goes in the task.

## 1. Write the task

Copy `docs/tasks/TEMPLATE.md` to `docs/tasks/NN-<slug>.md` (next free number) and fill every section:

- **Goal:** what must exist when it is done, and which of the pitch, the simulator or the demo it serves.
- **Read first:** only the files the worker needs, each with one line on why.
- **May edit:** exact paths. No two running workers share a path.
- **Steps:** concrete, in order.
- **Done when:** an observable check, a command with its expected output where possible.
- **Stop and ask if:** the situations where it must not guess.

If the task is more than ~20 minutes of work or touches more than a few files, split it.

## 2. Launch it

- Call `delegate_task` with Antigravity as the provider and `gemini-4-neon` as the model by default: `target: {"providerInstanceId": "antigravity", "model": "gemini-4-neon"}`. Paste the **whole task text** into the delegation, not only its path.
- Run it in the current checkout by default, so the worker sees the files as they are now, uncommitted ones included. Use an isolated worktree only when two workers could touch the same files; a new worktree starts from the last commit, so anything uncommitted must be in the pasted task.
- Report in one line what you delegated and to whom.

## 3. While it runs

Answer the worker's questions from the task's goal and the project brief. If an answer needs a product decision, ask the user; never invent one.

## 4. When it reports back

1. Read the report. Append it to the task file under `## Report`.
2. Read the diff of every file it changed. Anything outside "May edit" is a fail: revert that part.
3. Run the check from "Done when" yourself. The worker's "verified" does not count until you see it pass.
4. If it fails, decide: send the same worker a precise correction (same conversation), or fix it yourself if that is shorter.
5. Report in two or three lines: what changed, the evidence it works, what is still open. If the approved plan includes a commit at this point, say "Voy a commitear: <message>" and commit.
