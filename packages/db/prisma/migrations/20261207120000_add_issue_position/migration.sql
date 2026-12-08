ALTER TABLE "Issue" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;

WITH "orderedIssues" AS (
    SELECT "issueId",
           ROW_NUMBER() OVER (PARTITION BY "sectionId" ORDER BY "issueId") - 1 AS "position"
    FROM "Issue"
)
UPDATE "Issue"
SET "position" = "orderedIssues"."position"
FROM "orderedIssues"
WHERE "Issue"."issueId" = "orderedIssues"."issueId";

CREATE INDEX "Issue_sectionId_position_idx" ON "Issue"("sectionId", "position");
