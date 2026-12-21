# CLAUDE.md

Team Flibbertigibbeting's repo for the **Tech Trek Picanthon**, an overnight ideathon: Friday 2026-12-18 19:00 → Saturday 08:00, in Buenos Aires. How to work here is in `.claude/rules/working-style.md`, which loads with this file.

## The event

- Team of three collaborating on this repo. When a teammate is new to git, explain each git step in plain words before running it.
- Sponsors: Takenos, Talo, and Picante (runs the Picanthon). Check a sponsor's own site before building on a detail.
- Judging, from the event page as read on 2026-12-16 (confirm at the event): pitch quality combined with traction in a GTM Lab market simulator built on Argentine consumer data, with up to three launches and curveballs such as fees that eat the margin. A good pitch alone does not win.

## The idea

- The challenge is revealed at the event. The team shapes the idea and documents it as the source of truth.
- If the idea doc does not answer what a task needs, ask. Never fill the gap with an idea of your own.
- Log every decision the team makes in [docs/decisions.md](docs/decisions.md): one dated line, the decision and its reason. Do not reopen a logged decision without asking.

## What we ship

- Rung: prototype → demo. Simulated data is allowed only when labelled: `// PLACEHOLDER: <why>` in code, "dato simulado" on screen. Never show a made-up number as real traction.
- Everything built must reach the pitch, the simulator launches or the live demo. Anything else is overreach.
- Code, identifiers, commits and docs in English. Anything a judge or user reads (UI copy, pitch, simulator inputs) in Argentine Spanish with voseo.
- No stack is chosen yet. Once there is code, add the exact commands to run it and to check it under a `## Commands` heading here, and run that check before calling any task done.

## Commands

- Dev server: `npm run dev` (serves on `http://localhost:5173`)
- Typecheck: `npm run typecheck`
- Production build + typecheck: `npm run build`

## Design

The bar is a product a judge would believe is real, not a generic AI page. Taste does not come from adjectives; it comes from references, fixed tokens and looking at the result.

- Before any screen: read `design/referencias/` (reference screenshots) and `PRODUCT.md`. If either is missing, ask; do not design from "modern" or "clean".
- Run `/impeccable init` once the idea exists, so `PRODUCT.md` describes the product and its users. Every design command reads it.
- Fix colours, type and spacing once, in one tokens file, before building screens. Nobody invents a new colour or font size afterwards.
- Workers build the screens. You run Impeccable's `audit` on each one and send the worker the findings; `polish` goes last, before the demo.
- Judge a screen by its rendered screenshot, never by reading its code.

## Done means tested

- Nothing is done until it runs. For anything with a screen, use the `webapp-testing` skill: open it in a real browser, walk the demo path, read the console, take a screenshot.
- Report with evidence: the command you ran and what it printed, or the screenshot. "Should work" is not a report.
- When something breaks, use the `systematic-debugging` skill before patching.

## Commits

- Commits happen only as steps of an approved plan, and the plan names them ("after step 3 I commit: <message>"). When you reach one, say "Voy a commitear: <message>" and commit.
- Anything outside the approved plan is not committed: show it and ask.
- Pushes always ask first; `.claude/settings.json` enforces it.

## Lead and workers

You are the lead: you plan, review and keep the record. Antigravity agents are the workers: they execute narrow tasks through T3 Code's `delegate_task`. The procedure is the `delegar` skill; use it for every delegation.

- Delegate execution with a clear spec: a component, a script, a data file, a copy pass.
- Keep for yourself what is mostly judgement (the idea, the pitch argument, reviewing a worker's result) or shorter than writing its spec.
- A worker's "done" is a claim. You verify it before reporting anything as finished.
- For a review by fresh eyes, use the `revisor` subagent: it reads only and reports what breaks the idea or the demo, never style.
