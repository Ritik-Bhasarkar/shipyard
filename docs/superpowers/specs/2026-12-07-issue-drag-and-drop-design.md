# Issue Drag and Drop Design

## Intent and goals

Finish issue card dragging on the board. Users can move cards between sections and reorder them within a section; placement remains after reload.

## Approaches

- Native browser drag events: no dependency, but weaker touch and keyboard support.
- React DnD library: adds a dependency, with better pointer, touch, keyboard, and drop-target behavior. **Chosen:** use the current `@dnd-kit/react` package and its `useSortable` hook, matching the React UI and supporting accessible sortable interactions.

## Design

Add a persisted integer position to issues. Load issues ordered by section and position. Use dnd-kit sortable containers for each section; on drop, update local board state and send the changed section and position to the issue PATCH endpoint. Validate destination section ownership on the server. Keep the visual board layout and existing section behavior.

## Constraints and non-goals

Preserve existing user edits in `section.tsx`. Do not add section reordering, cross-board moves, or a separate drag preview flow. Keep drag state in the existing board/section React state. Add a Prisma migration for the position field.

## Open implementation choices

Use the repository's Bun workspace for dependency management. The current `@dnd-kit/react` package registers pointer and keyboard sensors by default. Its `useSortable` hook supports multiple groups, including empty section drop zones. Backend and frontend placement updates use `sectionId` and `position`.
