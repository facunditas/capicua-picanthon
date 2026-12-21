# Capicúa

4th place at Tech Trek Picanthon 2026 (Buenos Aires, December 18, 2026), an overnight hackathon.

Capicúa is an educational wallet for kids ages 7 to 12. Kids play short games in Math, English, Language, and Science to earn Capicoins, while their family sets the rules and approves real-world prizes with a PIN—no ads and no real money handled by the child.

This is a hackathon prototype: a client-side web demo built by a team of 3 in one night so judges could try it from their phones, not a production product. All data is simulated and stored locally in the browser (`localStorage`), with no backend.

**Live demo:** https://facunditas.github.io/capicua-picanthon/

## What's in the prototype

- **Landing page (`/`):** Overview of the two-app flow, interactive previews for learning, Capicoins, and family controls, setup walkthrough, privacy summary, and FAQ.
- **Interactive demo (`#demo` / `#demo-onboarding`):** On desktop, **Capicúa Chicos** and **Capicúa Familia** run side by side and stay in sync live; on mobile, a top bar switches between both apps in one tap. Includes an onboarding preview (demo family code `121`, parent PIN `1234`) and a demo reset control.
- **Capicúa Chicos (`#chicos`):**
  - Links to the family with a 3-digit code (no email or password for kids).
  - Companion picker with 8 animal characters and unlockable outfits and items earned by completing games.
  - Adaptive placement test across Math, English, Language, and Science to set starting difficulty (levels 1–5).
  - Four-stage games combining multiple choice, true/false, fill-in-the-blank, ordering, reading comprehension, and open-ended prompts, with explanations after mistakes and no coin penalties.
  - Savings piggy bank tracking Capicoins toward a family-defined prize catalog.
- **Capicúa Familia (`#familia`):**
  - PIN-protected parent dashboard with balances, activity feed, and reward redemption approvals.
  - Configurable payouts per difficulty, weekly Capicoin caps, streak and level-up bonuses, subject boosts, and custom prize catalog.
  - Learning insights: recent mistakes with explanations, detected struggle areas, open-ended answers with parent replies, and a monthly progress report without peer rankings.

## How it was built

Built with **Claude Code** as the lead agent (planning, review, and git) and **Antigravity** agents as workers for scoped execution tasks. The agent workflow and project conventions live in [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md), and [.claude/](.claude/).

Stack: React 19, TypeScript, Vite, and Tailwind CSS.

## Third-party skills

During the hackathon we also used these third-party agent skills. They are not included in this repository and can be installed from their upstream repositories (the last three are pinned in [skills-lock.json](skills-lock.json)):

- **impeccable** — [pbakaus/impeccable](https://github.com/pbakaus/impeccable) ([impeccable.style](https://impeccable.style)) · Apache-2.0
- **systematic-debugging** — [obra/superpowers](https://github.com/obra/superpowers) (`skills/systematic-debugging`) · MIT
- **verification-before-completion** — [obra/superpowers](https://github.com/obra/superpowers) (`skills/verification-before-completion`) · MIT
- **webapp-testing** — [anthropics/skills](https://github.com/anthropics/skills) (`skills/webapp-testing`) · Apache-2.0

## Run locally

```bash
npm ci
npm run dev
```
