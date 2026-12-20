# Hookshot – Webhook Delivery Platform

Hookshot is a webhook delivery platform built with React, Express, MongoDB, BullMQ, Redis, and Socket.IO. It allows users to register webhook endpoints, submit events, and track delivery results.

## Tech Stack

- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Queue:** BullMQ
- **Redis:** Queue storage, endpoint rate limiting, and Pub/Sub
- **Real-time updates:** Socket.IO
- **Authentication:** JWT
- **Email verification:** Nodemailer with Gmail SMTP

## Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Redis-compatible server (Memurai can be used on Windows)

### Backend

```powershell
cd backend
npm install
```

Create a `.env` file in `backend` with the environment variables required by the project, including the MongoDB connection string, JWT secret, frontend origin, and Gmail SMTP credentials. Do not commit `.env` or real credentials.

Start the backend:

```powershell
node server.js
```

Start the worker in a **separate terminal**:

```powershell
cd backend
node worker.js
```

### Frontend

In another terminal:

```powershell
cd client
npm install
npm run dev
```

Start MongoDB and Redis/Memurai before using the application. Keep the backend, worker, and frontend running while testing webhook deliveries.

## Main Features

### Authentication

- User signup and login.
- Email verification using a one-time password (OTP).
- JWT-protected backend routes.
- OTP expiry and verification checks.

### Endpoint Management

- Create, view, update, activate/deactivate, and delete webhook endpoints.
- Endpoint ownership is associated with the authenticated user.
- Active endpoints are retrieved through a cache helper.

### Event Ingestion

- Users submit events through the API.
- An idempotency key prevents duplicate event creation.
- Event submission is rate-limited per user.
- A successful new event is stored in MongoDB.

### Webhook Delivery

- A Delivery record is created for each active endpoint associated with a newly accepted event.
- The backend adds a BullMQ job for each Delivery.
- A separate worker processes queued jobs and sends HTTP POST requests to endpoint receivers.
- Delivery statuses include `pending`, `retrying`, `succeeded`, and `dead`.
- Failed deliveries are retried using the configured backoff and retry handling.
- Endpoint-level rate limiting controls how frequently the worker sends requests to an endpoint.
- DeliveryAttempt records store the history of actual HTTP attempts.

### Manual Redelivery

- Users can request redelivery for a Delivery that has reached `dead` status.
- The backend creates a new Delivery record and queues a new BullMQ job.
- The original dead Delivery remains in the history.

### Delivery History and Live Updates

- Users can view recent deliveries and their associated attempt history.
- Redis Pub/Sub carries worker updates to the backend server.
- Socket.IO sends updates to the authenticated user's room so the dashboard can update without refreshing.

## Components Reused

Task 4 builds on the Task 3 application instead of replacing its existing structure.

- **Existing Express application and server:** The same backend application continues to handle authentication, endpoint, and event APIs.
- **JWT authentication middleware:** Reused to protect the new delivery routes and keep delivery data scoped to the authenticated user.
- **User and Endpoint models:** Reused to associate endpoints and deliveries with their owners.
- **Event model and event ingestion flow:** Reused as the source event for webhook deliveries.
- **Endpoint cache helper:** Reused to obtain active endpoints without querying MongoDB on every event submission.
- **Existing frontend authentication context and protected routing:** Reused so the delivery screens remain part of the authenticated application.
- **MongoDB connection and Mongoose setup:** Reused for the new Delivery and DeliveryAttempt data.

## Task 4 Additions

The following components and functionality were added for Task 4:

- **`backend/config/queue.js`** – configures the BullMQ delivery queue and Redis connection.
- **`backend/worker.js`** – runs separately from the Express server, consumes queued jobs, sends webhook requests, handles responses/retries, updates delivery data, records attempts, and publishes delivery updates.
- **`backend/config/rateLimiter.js`** – implements Redis-based rate limiting for outgoing requests per endpoint.
- **`backend/config/redisSubscriber.js`** – subscribes to the Redis Pub/Sub channel used for delivery updates.
- **`backend/models/Delivery.js`** – stores the delivery state for an event sent to an endpoint, including retry/redelivery-related information.
- **`backend/models/DeliveryAttempt.js`** – stores individual HTTP delivery attempt records.
- **`backend/routes/deliveries.js`** – provides delivery history and manual redelivery API functionality.
- **`client/src/Deliveries.jsx`** – displays delivery history and attempt details and provides the manual redelivery action.
- **Socket.IO integration in `backend/server.js` and the frontend dashboard** – delivers live status updates to the relevant user's dashboard.
- **Retry and backoff handling in the worker** – retries unsuccessful deliveries and eventually marks exhausted deliveries as dead.
- **Manual redelivery** – allows a dead delivery to be retried through a newly created Delivery record and a new queue job.

## Existing Files Modified and Why

| Existing file | Why it was modified |
|---|---|
| `backend/models/Endpoint.js` | Extended the endpoint model for the Task 4 endpoint delivery/rate-limiting requirements. |
| `backend/models/users.js` | Added fields needed for email OTP verification and verification state. |
| `backend/routes/authRoutes.js` | Added signup OTP generation/email sending, OTP verification, and OTP resend handling. |
| `backend/routes/events.js` | Extended event ingestion so that after a new event is accepted, Delivery records are created for active endpoints and corresponding jobs are added to BullMQ. |
| `backend/server.js` | Integrated delivery routes and the Socket.IO/Redis Pub/Sub server-side handling while retaining the existing Express server. |
| `backend/package.json` and `backend/package-lock.json` | Updated backend dependencies for the added queue, Redis, email, and real-time functionality. |
| `client/src/App.jsx` | Added the delivery-history page route. |
| `client/src/Dashboard.jsx` | Added display of live delivery updates. |
| `client/src/Login.jsx` | Updated the login flow to work with the email-verification process. |
| `client/src/Signup.jsx` | Updated signup to continue to email verification. |
| `client/src/components/Navbar.jsx` | Added navigation to the delivery-history screen. |
| `client/package.json` and `client/package-lock.json` | Updated frontend dependencies where required by the Task 4 integration. |

## Main Backend Files

| File | Responsibility |
|---|---|
| `backend/server.js` | Configures and starts the Express HTTP server, routes, and Socket.IO integration. |
| `backend/routes/authRoutes.js` | Signup, login, and email verification routes. |
| `backend/routes/endpoints.js` | Endpoint management routes. |
| `backend/routes/events.js` | Event ingestion and creation of delivery records/jobs. |
| `backend/routes/deliveries.js` | Delivery history and manual redelivery routes. |
| `backend/worker.js` | Background webhook delivery processing. |
| `backend/config/queue.js` | BullMQ queue configuration. |
| `backend/config/rateLimiter.js` | Per-endpoint outgoing request rate limiting. |
| `backend/config/redisSubscriber.js` | Redis Pub/Sub subscriber for live delivery updates. |
| `backend/models/Delivery.js` | Delivery documents. |
| `backend/models/DeliveryAttempt.js` | Delivery attempt documents. |

## API Overview

The exact route paths and HTTP methods are defined in the backend route files. The main API groups are:

- **Authentication:** signup, login, email OTP verification, and OTP resend.
- **Endpoints:** create, list, update, and delete/manage the user's webhook endpoints.
- **Events:** submit events with an idempotency key and retrieve event history.
- **Deliveries:** retrieve delivery history and request manual redelivery for eligible dead deliveries.

All protected operations require the authentication mechanism implemented by the backend.

## End-to-End Delivery Flow

1. The user submits an event from the frontend.
2. The backend authenticates the request, validates it, applies event rate limiting, and checks the idempotency key.
3. For a new event, the backend stores the Event in MongoDB.
4. The backend retrieves the user's active endpoints and creates one Delivery record for each endpoint.
5. The backend adds a BullMQ job containing the Delivery ID for each new Delivery.
6. The worker consumes each job, checks the delivery and endpoint, and applies endpoint-level rate limiting.
7. The worker sends an HTTP POST request to the endpoint receiver and evaluates the HTTP response.
8. The worker records actual attempts, updates Delivery status/count, and retries failures according to the configured policy.
9. The worker publishes a status update through Redis Pub/Sub. The backend server forwards it through Socket.IO to the authenticated user's room.
10. The frontend displays live updates and can request delivery history from the backend.
11. If a Delivery becomes dead, the user can request manual redelivery. The backend creates a new Delivery and queues a new job; the worker processes it through the same delivery flow.

## Security and Configuration Notes

- Keep `.env` out of version control.
- Do not publish Gmail app passwords, JWT secrets, or database credentials.
- Protected routes should verify the user's identity and ownership before returning or modifying records.
- Configure the frontend origin and service connection details for the local environment.
