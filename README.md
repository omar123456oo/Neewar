# Nawwar — Smart Entertainment Recommendation System

A responsive full-stack entertainment concierge built from the supplied SRS. The frontend uses HTML, CSS, JavaScript, Bootstrap 5, and Bootstrap Icons. The backend uses Node.js, Express, Mongoose, JWT authentication, and MongoDB.

## Included

- Personalized recommendation scores with human-readable match reasons
- Mood, budget, distance, category, indoor, and outdoor filtering
- Registration, login, profile-aware results, and saved favorites
- Place details, Google Maps directions, reviews API, and comparison tray
- Natural-language assistant for budget, romance, family, crowds, and music
- Smart multi-stop outing planner constrained by time and budget
- Responsive light/dark interface and seeded Cairo venue data

## Run locally

1. Install [Node.js 18+](https://nodejs.org/). A system MongoDB installation is optional for development.
2. Copy `.env.example` to `.env` and update values if needed.
3. Install and start:

```bash
npm install
npm start
```

Open `http://localhost:3000`. The server automatically inserts the sample places when the places collection is empty. To reset them later, run `npm run seed`.

When `MONGODB_URI` is not set and localhost MongoDB is unavailable, the app automatically starts a bundled MongoDB development instance. Its data persists in `.mongodb-data`. Production still requires an explicit `MONGODB_URI`.

Run `npm run check` for the database-model and HTTP smoke tests. If MongoDB is hosted elsewhere, set `MONGODB_URI` in `.env` to its connection string.

With the server running, `npm run check:api` performs a live end-to-end API check.

## API routes

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET/PATCH /api/auth/me`
- `GET /api/places`, `GET /api/places/:id`
- `POST /api/places/:id/favorite`, `POST /api/places/:id/reviews`
- `POST /api/planner`, `POST /api/planner/assistant`
- `GET /api/health`

The sample recommendation engine is deterministic and explainable. Production integrations for live weather, traffic, crowdedness, reservation inventory, and event providers can be added behind the same API without changing the frontend.
