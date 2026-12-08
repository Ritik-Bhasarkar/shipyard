# Issue Drag and Drop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Let users drag issue cards between sections and reorder them, with placement persisted across reloads.

**Architecture:** Use dnd-kit sortable contexts in the existing React board and section components. Add an integer position to Issue, update it through the existing PATCH endpoint, validate section ownership in the backend, and keep optimistic board state consistent with persisted order.

**Tech Stack:** Next.js/React, `@dnd-kit/react`, Express, Prisma, Bun.

**Spec:** `docs/superpowers/specs/2026-12-07-issue-drag-and-drop-design.md`

## Global Constraints

- Preserve existing uncommitted edits in `apps/frontend/src/_components/section/section.tsx`.
- Dragging supports pointer and keyboard sensors; persist section and position on drop.
- Use Bun for workspace dependency management.

## Review Focus

- Dropping into an empty section must place the card there.
- Dropping over a card must produce stable before/after ordering.
- Failed API updates must restore the previous client ordering.
- A section from a different board must be rejected by the API.
- Existing cards without an assigned position must receive deterministic migration ordering.

## File Map

- `packages/db/prisma/schema.prisma` and a new migration: store issue position.
- `apps/backend/services/issue.service.ts`, validation schemas, and issue route tests: validate and persist moves.
- `apps/frontend/src/lib/api/issue.api.ts`, board/section components and CSS: send move updates and render accessible sortable cards.
- Workspace manifests/lockfile: add dnd-kit dependencies.

### Task 1: Persist and validate issue placement

- Update the Prisma model and add a migration that gives existing cards deterministic positions within their sections.
- Update issue reads to order by section and position.
- Ensure issue PATCH validates a destination section belongs to the issue's board and organization before changing section or position.
- Validate ordering and reject an invalid section through the existing PATCH contract.

### Task 2: Add dnd-kit card interactions

- Add `@dnd-kit/react` to the frontend workspace.
- Make each card sortable with pointer and keyboard sensors; provide sortable contexts per section and droppable empty section areas.
- On drop, derive the destination section and position, optimistically reorder the board, and PATCH the issue placement. Restore the previous state if persistence fails.
- Preserve the existing create/edit/delete UI and the uncommitted changes in `section.tsx`.

### Task 3: Check integration

- Run frontend lint and workspace type checks, then inspect the final diff for migration consistency, accessibility labels, and preservation of pre-existing edits.
