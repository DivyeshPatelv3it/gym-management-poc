# Gym Management System API

A Node.js REST API for managing gym members, membership plans, trainers, classes, class bookings and payments.

- **Runtime:** Node.js 20+ (developed on 22)
- **Framework:** Express 4
- **ORM / database:** Sequelize 6 with SQLite (file `gym.sqlite`)
- **Tests:** Jest + Supertest

## Setup

```bash
npm install
```

## Run

```bash
npm start
```

The server listens on http://localhost:3000 (override with `PORT`). On first start the database file `gym.sqlite`
is created and seeded with sample data: 2,000 members, 80 classes, about 1,300 bookings and 5,000 payments.

To seed manually into an empty database: `npm run seed`. To start over, stop the server and delete `gym.sqlite`.

Every SQL statement is printed to the console. Set `DB_LOGGING=false` to silence it.

| Variable      | Default              | Description                  |
|---------------|----------------------|------------------------------|
| `PORT`        | `3000`               | HTTP port                    |
| `DB_STORAGE`  | `./gym.sqlite`       | SQLite database file         |
| `DB_LOGGING`  | enabled              | Set to `false` to hide SQL   |

## Test

```bash
npm test
```

The test suite uses its own temporary database and does not touch `gym.sqlite`.

## API

| Method | Path                           | Description                                              |
|--------|--------------------------------|----------------------------------------------------------|
| GET    | `/health`                      | Health check                                             |
| GET    | `/api/plans`                   | List membership plans                                    |
| POST   | `/api/members`                 | Register a member (`full_name`, `email`, `phone`, `plan_id?`) |
| GET    | `/api/members`                 | List members (`status`, `email`, `limit`, `offset`)      |
| GET    | `/api/members/:id`             | Get a member with their plan                             |
| GET    | `/api/members/search?name=`    | Search members by name                                   |
| POST   | `/api/members/:id/renew`       | Renew a membership (`plan_id`): records a payment and activates the member |
| POST   | `/api/classes`                 | Create a class                                           |
| GET    | `/api/classes/schedule`        | Class schedule with trainer and booking counts           |
| POST   | `/api/classes/:classId/book`   | Book a class (`member_id`)                               |
| GET    | `/api/payments?from=&to=`      | Payments in a date range (`limit`)                       |
| GET    | `/api/reports/revenue`         | Revenue report (`from`, `to`) by plan and month          |

Example flow:

```bash
curl -X POST localhost:3000/api/members -H 'content-type: application/json' \
  -d '{"full_name":"Jane Doe","email":"jane@example.com","phone":"+1-555-0199","plan_id":1}'
curl -X POST localhost:3000/api/members/2001/renew -H 'content-type: application/json' -d '{"plan_id":2}'
curl -X POST localhost:3000/api/classes/1/book -H 'content-type: application/json' -d '{"member_id":2001}'
```

## Business rules

- A new member starts as `inactive`; renewing a membership records a payment and makes the member `active`.
- Only `active` members can book classes, and a member can hold one confirmed booking per class.
- A class must never have more confirmed bookings than its `max_capacity`.
- A membership renewal either fully succeeds (payment recorded and member activated) or leaves no change.
- User-supplied text must never alter the structure of a database query.
- Member emails are unique.

## Investigating database behavior

- Watch the SQL printed by the server while calling an endpoint, and count the statements per request.
- Inspect the database with the SQLite CLI: `sqlite3 gym.sqlite` then `.schema`, `.indexes`, and
  `EXPLAIN QUERY PLAN <query>;`.
- Fire several requests at the same endpoint at once (for example with `Promise.all` in a small script) to check
  behavior under concurrency.

## Project layout

```
src/
  app.js, server.js
  config/database.js      Sequelize instance
  models/                 Sequelize models and associations
  controllers/            request handlers
  routes/                 Express routers
  middleware/             error handling
  seed/                   sample data
tests/happyPath.test.js
```
