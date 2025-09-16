# Paola AI Coding Agent Instructions

This document provides guidance for AI coding agents to effectively contribute to the Paola project.

## Architecture Overview

Paola is a Next.js application written in TypeScript. It serves as a data collection prototype for learning contexts, featuring distinct user roles (Student and Teacher) and functionalities like self-assessments, surveys, and course management.

- **Framework**: Next.js with TypeScript.
- **Frontend**: React-based pages are located in `pages/`. Reusable components are in `pages/components/`. The main layout is defined in `pages/components/Layout.tsx` and applied globally in `pages/_app.tsx`.
- **Backend**: The backend consists of API routes within `pages/api/`. These endpoints handle data persistence and business logic.
- **Database**: The application uses a MariaDB database. Database interaction is managed via the `mariadb` package. The primary connection pool is configured in `utils/db.ts`, which should be used for all new database queries.
- **Styling**: Styling is a mix of Tailwind CSS (`tailwind.config.js`, `styles/input.css`) and global CSS (`styles/globals.css`).

## Key Files and Directories

- `pages/`: Contains all frontend pages and API routes.
  - `pages/api/`: Backend logic. Each subdirectory corresponds to a data entity (e.g., `course`, `exercise`).
  - `pages/components/`: Shared React components.
  - `pages/index.tsx`: The main landing page.
- `utils/db.ts`: The primary utility for obtaining a database connection pool. Use the `getPool()` function from this file for any database operations.
- `types/db.ts`: Contains TypeScript type definitions for database entities.
- `Dockerfile`: Defines the production build and deployment environment.
- `package.json`: Lists project scripts and dependencies.

## Developer Workflows

### Running the Application

- **Development**: To run the application locally for development, use `npm run dev`. This requires a local MariaDB instance configured as per `utils/db.ts` or via environment variables.
- **Building for Production**: The production build is created with `npm run build`.
- **Deployment**: The application is designed to be deployed as a Docker container. The `Dockerfile` handles the build and runtime setup.

### Authentication

Authentication is handled via an external Shibboleth SSO provider, which is expected to be in front of the application in a production environment. The authenticated user's identifier is passed in the `remote-user` request header.

When developing locally or when the header is not present, API routes often fall back to a hardcoded user (e.g., `armin@lmu.de` in `pages/api/course/create.ts`). Be mindful of this pattern when working on authentication-dependent features.

### Database Interaction Pattern

All database interactions should use the connection pool provided by `getPool()` from `utils/db.ts`.

A typical database operation in an API route looks like this:

```typescript
// in pages/api/some_entity/create.ts
import { getPool } from "../../../utils/db";
import getUser from "../helpers/getUser";

// ...
const pool = getPool();
let conn;
try {
    conn = await pool.getConnection();
    const user = await getUser(req.headers['remote-user']);
    // ... perform query using conn
    const result = await conn.query("INSERT INTO ...", [/* params */]);
    // ... handle result
} catch (err) {
    // ... handle error
} finally {
    if (conn) conn.release();
}
// ...
```

- Always acquire a connection from the pool.
- Always release the connection in a `finally` block to prevent connection leaks.
- Use parameterized queries to prevent SQL injection.

## Project Conventions

- **API Routes**: Follow the existing structure in `pages/api/` where endpoints are grouped by the entity they operate on.
- **Types**: Define all database-related types in `types/db.ts`.
- **Environment Variables**: For database credentials and other configurations, prefer environment variables (e.g., `process.env.DB_HOST`). The `utils/db.ts` file shows examples of fallbacks to default values.
