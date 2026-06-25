# API

All routes except auth require:

```http
Authorization: Bearer <token>
```

## Auth

### Register

`POST /api/auth/register`

```json
{
  "email": "person@example.com",
  "password": "password123",
  "displayName": "Person"
}
```

### Login

`POST /api/auth/login`

```json
{
  "email": "person@example.com",
  "password": "password123"
}
```

## Objectives

`GET /api/objectives?page=1&limit=20&status=active`

`POST /api/objectives`

```json
{
  "title": "Launch the journal app",
  "desiredState": "A public template anyone can deploy",
  "why": "Reusable microapp starter",
  "tags": ["template", "journal"]
}
```

## Quests

`GET /api/quests?objectiveId=<id>&page=1&limit=30`

`POST /api/quests`

```json
{
  "objectiveId": "<id>",
  "title": "Write the deploy guide",
  "body": "Cover Heroku backend, frontend hosting, and Cloudflare DNS.",
  "type": "mission",
  "steps": [
    { "title": "Document backend env vars", "done": false },
    { "title": "Document frontend env vars", "done": false }
  ]
}
```

## AI Quest Plan

`POST /api/ai/quest-plan`

```json
{
  "objectiveId": "<id>",
  "prompt": "Give me three quests for this week."
}
```
