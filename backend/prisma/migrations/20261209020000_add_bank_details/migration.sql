-- CreateTable
CREATE TABLE "BankDetails" (
    "id" UUID NOT NULL,
    "accountHolder" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "ifsc" TEXT NOT NULL,
    "upiId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "BankDetails_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Fest" ADD COLUMN "bankDetailsId" UUID;

-- AlterTable
ALTER TABLE "Event" ADD COLUMN "bankDetailsId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "Fest_bankDetailsId_key" ON "Fest"("bankDetailsId");

-- CreateIndex
CREATE UNIQUE INDEX "Event_bankDetailsId_key" ON "Event"("bankDetailsId");

-- AddForeignKey
ALTER TABLE "Fest" ADD CONSTRAINT "Fest_bankDetailsId_fkey" FOREIGN KEY ("bankDetailsId") REFERENCES "BankDetails"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_bankDetailsId_fkey" FOREIGN KEY ("bankDetailsId") REFERENCES "BankDetails"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddCheckConstraint
ALTER TABLE "Event" ADD CONSTRAINT "event_child_no_bank_details" CHECK ("festId" IS NULL OR "bankDetailsId" IS NULL);
