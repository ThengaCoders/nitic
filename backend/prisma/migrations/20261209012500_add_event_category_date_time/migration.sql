-- CreateEnum
CREATE TYPE "EventCategory" AS ENUM ('WORKSHOPS', 'HACKATHONS', 'OTHERS');

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "category" "EventCategory" NOT NULL DEFAULT 'OTHERS',
ADD COLUMN     "date" DATE,
ADD COLUMN     "time" TEXT;
