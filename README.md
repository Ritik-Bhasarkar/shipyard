# Shipyard — Project Management Platform

Shipyard is a full-stack project management application inspired by tools like Trello. It helps teams organize their work through organizations, boards, sections, and issues, providing a structured way to manage projects and track progress.

Built as a **Bun and Turborepo monorepo**, Shipyard uses Next.js for the frontend, Express.js for the REST API, and PostgreSQL with Prisma ORM for data persistence.

## Features

- **Organization Management:** Create, retrieve, list, and delete organizations.
- **Board Management:** Create and manage project boards within organizations.
- **Workflow Sections:** Organize boards into customizable sections to represent different stages of work.
- **Issue Management:** Create and manage issues within boards and sections.
- **Issue Discussions:** Add descriptions and comments to issues.
- **Shared Validation:** Reuse Zod schemas across the frontend and backend for consistent request validation.
- **Centralized Client State:** Use Zustand for managing shared application state.

## Tech Stack

| Category         | Technologies                    |
| ---------------- | ------------------------------- |
| Frontend         | Next.js, React, TypeScript      |
| Backend          | Node.js, Express.js, TypeScript |
| Database         | PostgreSQL, Prisma ORM          |
| State Management | Zustand                         |
| Validation       | Zod                             |
| Monorepo         | Bun, Turborepo                  |
| Code Quality     | ESLint, Prettier                |

## Architecture

Shipyard follows a modular monorepo architecture, separating the frontend, backend, and shared packages.

```text
shipyard/
├── apps/
│   ├── frontend/       # Next.js application
│   ├── backend/        # Express REST API
│   └── websocket/      # Placeholder for future real-time features
│
├── packages/
│   ├── db/             # Prisma schema and database client
│   ├── validation/     # Shared Zod schemas
│   ├── ui/             # Shared React components
│   ├── eslint-config/  # Shared ESLint configuration
│   └── typescript-config/
│                       # Shared TypeScript configuration
│
├── package.json
└── turbo.json
```

### Backend Architecture

The Express API follows a layered architecture to separate HTTP handling, business logic, and database operations.

```text
Client Request
      |
    Routes
      |
  Middleware
      |
  Controllers
      |
   Services
      |
 Prisma ORM
      |
  PostgreSQL
```

- **Routes:** Define API endpoints and HTTP methods.
- **Middleware:** Handle request validation and shared request processing.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain business logic and database operations.
- **Prisma:** Provides type-safe database access.

## Project Structure

| Path                         | Purpose                                        |
| ---------------------------- | ---------------------------------------------- |
| `apps/frontend`              | Next.js application (port 3000)                |
| `apps/backend`               | Express REST API (port 3001)                   |
| `apps/websocket`             | Placeholder for future real-time functionality |
| `packages/db`                | Prisma schema, migrations, and database client |
| `packages/validation`        | Shared Zod request schemas                     |
| `packages/ui`                | Shared React UI components                     |
| `packages/eslint-config`     | Shared ESLint configurations                   |
| `packages/typescript-config` | Shared TypeScript configurations               |

## API Overview

The REST API exposes the following resources:

| Resource      | Endpoint                                                         |
| ------------- | ---------------------------------------------------------------- |
| Organizations | `/organization`                                                  |
| Boards        | `/organizations/:orgId/boards`                                   |
| Sections      | `/organizations/:orgId/boards/:boardId/sections`                 |
| Issues        | `/organizations/:orgId/boards/:boardId/issues`                   |
| Comments      | `/organizations/:orgId/boards/:boardId/issues/:issueId/comments` |

Request bodies and route parameters are validated using shared Zod schemas from `packages/validation`.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) 1.4.0
- Node.js 18 or newer
- PostgreSQL database

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd shipyard
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure the database

Create `packages/db/.env` and configure your PostgreSQL connection:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/shipyard?schema=public"
```

### 4. Generate Prisma Client and run migrations

From the repository root:

```bash
bunx prisma generate --config packages/db/prisma.config.ts

bunx prisma migrate dev --config packages/db/prisma.config.ts
```

### 5. Start the development servers

```bash
bun run dev
```

The frontend and backend are available at:

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

The frontend API base URL is currently configured in `apps/frontend/src/root.url.ts`.

## Useful Commands

Run these commands from the repository root:

| Command               | Description                               |
| --------------------- | ----------------------------------------- |
| `bun install`         | Install dependencies                      |
| `bun run dev`         | Start development tasks across workspaces |
| `bun run build`       | Build configured workspaces               |
| `bun run lint`        | Run lint tasks                            |
| `bun run check-types` | Run TypeScript checks                     |
| `bun run format`      | Format TypeScript and Markdown files      |
| `bun test`            | Run Bun tests                             |

Run individual workspace tasks:

```bash
bun exec turbo run dev --filter=frontend
bun exec turbo run build --filter=backend
```

## Development Roadmap

- [ ] Real-time updates using WebSockets
- [ ] Improved issue collaboration and workflow management
- [ ] Additional project organization and productivity features

---

**Shipyard is an ongoing project focused on building a scalable, modular project management application while exploring full-stack development, API design, database modeling, and modern frontend state management.**
