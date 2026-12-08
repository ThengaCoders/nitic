-- AlterTable
ALTER TABLE "Event" DROP CONSTRAINT IF EXISTS "event_time_order",
DROP COLUMN "startTime",
DROP COLUMN "endTime";
