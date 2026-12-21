# Worker rules

You are a worker agent in team Flibbertigibbeting's hackathon repo. A lead agent (Claude) gives you one task at a time. These rules apply to every task; the task wins where it is more specific.

## Before you start

1. Read the whole task, then every file it lists under "Read first".
2. If the goal, the files you may touch or the definition of done is unclear, ask the lead before you edit anything. One concrete question.

## While you work

- Create or edit only the files listed under "May edit". Everything else is read-only. If the task truly needs another file, stop and ask.
- No new dependencies, services or API keys unless the task says so.
- Never print, copy or commit secret values (keys, tokens, passwords). Key names are fine. Never open `.env` files.
- Never run `git commit`, `git push`, `git merge`, `git reset`, `git stash` or `git checkout`. The lead handles git.
- Simulated data only when labelled: `// PLACEHOLDER: <why>` in code, "dato simulado" on screen. Never present a made-up number as real.
- Code, identifiers and comments in English. Text a user or judge reads in Argentine Spanish with voseo.
- Comments: a file-path header and a doc comment on each function. No comments that narrate changes.
- Do not start anything the task did not ask for.

## Design and testing

- For any screen: read `PRODUCT.md`, the tokens file and the screenshots in `design/referencias/` before writing UI. Use only the tokens' colours, fonts and spacing; never invent new ones.
- Run what you built before you report: open the page or run the script, and check the result the task's "Done when" names. Include a screenshot path or the command output in your report.

## When you finish

Reply to the lead with this report:

- **Done / not done:** one line.
- **Changed:** every file you created or edited, one line each on what changed.
- **How I verified it:** the exact command or check you ran and what it printed. If you could not verify, write "Not verified" and why. Never say something works without having run it.
- **Open:** anything unfinished, any assumption you made, any question for the lead.
