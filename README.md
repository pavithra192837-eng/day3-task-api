# Task Management API -- Backend

A Node.js + Express REST API for the Task Management Application. This
repository contains the server-side logic for user authentication,
protected task operations, and PostgreSQL database access through
Prisma.

## What this repository contains

-   Express server and API route handling.
-   User registration and login endpoints.
-   Password hashing using `bcryptjs`.
-   JWT generation and authentication middleware.
-   Protected task operations associated with the authenticated user.
-   Request validation using Zod.
-   PostgreSQL database access using Prisma ORM and the PostgreSQL
    adapter.
-   CORS configuration to allow requests from the frontend.
-   Prisma schema and database migration files.

## Tech stack

-   Node.js
-   Express
-   PostgreSQL
-   Prisma ORM
-   `@prisma/adapter-pg` and `pg`
-   JSON Web Tokens (`jsonwebtoken`)
-   `bcryptjs`
-   Zod
-   dotenv
-   CORS

## Authentication and API flow

1.  The frontend sends registration or login details to the API.
2.  The backend validates the input.
3.  During registration, the password is hashed before it is stored.
4.  During login, the backend verifies the password and returns a JWT.
5.  For protected requests, authentication middleware verifies the
    Bearer token.
6.  The authenticated user's ID is used when accessing tasks, so users
    access only their own task records.

## Main authentication endpoints

  Method   Endpoint               Purpose
  -------- ---------------------- -------------------------
  POST     `/api/auth/register`   Register a new user
  POST     `/api/auth/login`      Log in an existing user

Task routes are protected and support the task operations used by the
frontend.

## Environment variables

Create a `.env` file in the backend project root:

``` env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
PORT=3000
FRONTEND_URL=http://localhost:5173
```

Use the actual PostgreSQL connection string and a strong, private JWT
secret in your local or hosting environment. Never commit `.env` or
share its values publicly.

## Run locally

1.  Clone this repository:

    ``` bash
    git clone https://github.com/pavithra192837-eng/day3-task-api.git
    ```

2.  Move into the project folder:

    ``` bash
    cd day3-task-api
    ```

3.  Install dependencies:

    ``` bash
    npm install
    ```

4.  Create `.env` and configure the variables listed above.

5.  Generate the Prisma client:

    ``` bash
    npx prisma7 generate
    ```

6.  Apply database migrations:

    ``` bash
    npx prisma7 migrate deploy
    ```

7.  Start the development server:

    ``` bash
    npm run dev
    ```

The API runs on the port configured in `PORT` (locally,
`http://localhost:3000`).

## Useful commands

``` bash
npm run dev
npm start
npx prisma7 generate
npx prisma7 migrate deploy
npx prisma7 migrate status
```

## Deployment

The backend is deployed as a Render Web Service and connects to a Render
PostgreSQL database.

-   Build command: `npm install && npx prisma7 generate`
-   Start command: `npx prisma7 migrate deploy && npm start`

Configure these environment variables in the hosting dashboard:

-   `DATABASE_URL` -- hosted PostgreSQL connection string
-   `JWT_SECRET` -- strong secret used to sign JWTs
-   `PORT` -- port configured for the service (Render provides the
    service port)
-   `FRONTEND_URL` -- deployed frontend origin allowed by CORS

Live backend URL: \[https://task-management-api-bwl6.onrender.com\]

Frontend repository:
https://github.com/pavithra192837-eng/day2-task-dashboard

## Security notes

-   Passwords are hashed before being stored.
-   Protected routes require a valid JWT.
-   Task queries are scoped to the authenticated user.
-   Keep `.env` and all secrets out of GitHub.
