-- AlterEnum
BEGIN;
CREATE TYPE "EventStatus_new" AS ENUM ('DRAFT', 'OPEN', 'CLOSED', 'COMPLETED');
ALTER TABLE "Event" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Event" ALTER COLUMN "status" TYPE "EventStatus_new" USING (
  CASE
    WHEN "status"::text = 'CANCELLED' THEN 'CLOSED'
    ELSE "status"::text
  END::"EventStatus_new"
);
ALTER TYPE "EventStatus" RENAME TO "EventStatus_old";
ALTER TYPE "EventStatus_new" RENAME TO "EventStatus";
DROP TYPE "EventStatus_old";
ALTER TABLE "Event" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterTable
ALTER TABLE "Fest" DROP COLUMN "status";

-- DropEnum
DROP TYPE "FestStatus";
