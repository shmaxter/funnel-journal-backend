# Funnel Journal Backend

Standalone API template for a private journal system built around:

- Users
- Objectives
- Quests
- Optional AI quest planning

This repository is intentionally independent from any production database. It is safe to publish as a starter backend once secrets stay in `.env` and never in Git.

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

The API starts on `http://localhost:5001`.

## Core Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/objectives`
- `POST /api/objectives`
- `GET /api/objectives/:id`
- `PATCH /api/objectives/:id`
- `DELETE /api/objectives/:id`
- `GET /api/quests?objectiveId=...`
- `POST /api/quests`
- `PATCH /api/quests/:id`
- `DELETE /api/quests/:id`
- `POST /api/ai/quest-plan`

## Philosophy

An Objective is the desired state.

A Quest is the next concrete entry or mission that moves reality toward that state.

The AI endpoint exists to create usable next actions, not motivational filler.
