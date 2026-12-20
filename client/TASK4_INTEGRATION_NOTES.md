#existing components to preserve
1. Event model
2.Endpoint model

Stores webhook endpoint details

Authentication middleware

Verifies JWT and identifies the user

POST /api/events

Handles event ingestion and duplicate detection

getActiveEndpoints()

Retrieves active endpoints for a user

cache.js

Stores cached endpoint information

rateLimiter.js

Contains reusable fixed-window rate-limiting logic

middleware/rateLimit.js