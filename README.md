# BankPrep — Banking Exam Mock Test Platform

A dynamic mock-test and practice platform for banking exam prep (IBPS/SBI Clerk & PO style), covering English, Maths, Reasoning and General Awareness. Built with Next.js (App Router), plain JavaScript, Tailwind CSS, and a local SQLite database — no external services required to run it.

## Features

- **Full mock tests** — sectional-timed Prelims and Mains style mocks with realistic negative marking.
- **Subject / topic practice** — drill a single subject or a single topic within it.
- **Custom practice builder** — pick any mix of subjects/topics, set the question count, choose a difficulty mode (single level, random mix, or banded — e.g. "first 10 easy, next 20 medium, next 10 hard, last 10 super hard"), and set timing (none, a total time budget, or a fixed number of seconds per question — e.g. a 10-second speed-math drill). Save any setup as a named preset.
- **AI-dynamic question bank** — when the local bank doesn't have enough questions for a requested slice, the app generates more on the fly via OpenAI and saves them for next time. Works without an API key too, just off the seeded starter bank.
- **PDF question importer** — upload a PDF of practice questions; the app extracts the text and (with an API key configured) uses AI to identify, classify, and let you review/edit each question before adding it to the bank.
- **Full results & review** — score, accuracy, time taken, a breakdown by subject/topic/difficulty, and a question-by-question review with explanations.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database is created and seeded automatically on first load — nothing else to set up.

The SQLite file lives at `~/.mocktest-app/data/mocktest.db` (outside this project folder, deliberately — keeping it out of the folder Next.js's dev server watches avoids triggering a rebuild every time an attempt is saved). Override the location with the `MOCKTEST_DATA_DIR` environment variable if you want it elsewhere.

## Enabling AI features (optional)

The AI-generated questions and PDF importer need an OpenAI API key. Create `.env.local` in this folder (it's git-ignored) and add:

```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

`OPENAI_MODEL` is optional (defaults to `gpt-4o-mini`). Restart `npm run dev` after adding the key. Without a key, everything else in the app works normally off the seeded question bank — you'll just see a note that AI generation/classification isn't available yet.

**Don't paste your API key into chat with an assistant or commit it to git** — `.env.local` is already in `.gitignore` for this reason.

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, plain JavaScript (no TypeScript)
- Tailwind CSS v4
- `node:sqlite` (Node's built-in SQLite driver) — no native build step required
- OpenAI SDK + `pdf-parse` for the AI features

## Wrapping in Capacitor (later)

This app has a real Node server (API routes handle the database and the OpenAI calls, which need the API key to stay server-side). That means a Capacitor build can't be a fully static bundle — the mobile WebView will need to point at a running instance of this server (either on your local network during development, or a deployed instance), rather than loading everything from the device alone. Worth deciding before wiring up `npx cap init`: where that server will actually run for the mobile app to reach it.
