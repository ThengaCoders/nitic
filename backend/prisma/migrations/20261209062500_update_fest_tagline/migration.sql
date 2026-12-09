-- AlterTable
ALTER TABLE "Fest" DROP COLUMN IF EXISTS "description",
DROP COLUMN IF EXISTS "logoUrl",
ADD COLUMN     "tagline" TEXT;
