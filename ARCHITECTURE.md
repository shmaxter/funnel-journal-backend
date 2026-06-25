# Architecture

## Data Model

```mermaid
erDiagram
  JournalUser ||--o{ Objective : owns
  JournalUser ||--o{ Quest : owns
  Objective ||--o{ Quest : contains

  JournalUser {
    string email
    string passwordHash
    string displayName
  }

  Objective {
    ObjectId userId
    string title
    string desiredState
    string why
    string status
    string[] tags
    date targetDate
  }

  Quest {
    ObjectId userId
    ObjectId objectiveId
    string title
    string body
    string type
    string status
    date dueDate
    array steps
  }
```

## Boundaries

- The app uses its own Mongo database.
- No dependency on external production models.
- JWT auth scopes every query by `userId`.
- Pagination is built into list routes from the start.

## AI Layer

`POST /api/ai/quest-plan` accepts an `objectiveId` and optional prompt. If `OPENAI_API_KEY` is present, it asks the configured model for JSON quests. If not, it returns deterministic starter quests so the app remains usable offline.
