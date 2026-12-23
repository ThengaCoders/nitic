-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN     "checkedInById" UUID;

-- CreateTable
CREATE TABLE "VerifierPass" (
    "id" UUID NOT NULL,
    "festId" UUID,
    "eventId" UUID,
    "createdById" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3),
    "revokedAt" TIMESTAMPTZ(3),
    "lastUsedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "VerifierPass_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VerifierPass_codeHash_key" ON "VerifierPass"("codeHash");

-- CreateIndex
CREATE INDEX "VerifierPass_festId_idx" ON "VerifierPass"("festId");

-- CreateIndex
CREATE INDEX "VerifierPass_eventId_idx" ON "VerifierPass"("eventId");

-- CreateIndex
CREATE INDEX "Ticket_checkedInById_idx" ON "Ticket"("checkedInById");

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_checkedInById_fkey" FOREIGN KEY ("checkedInById") REFERENCES "VerifierPass"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerifierPass" ADD CONSTRAINT "VerifierPass_festId_fkey" FOREIGN KEY ("festId") REFERENCES "Fest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerifierPass" ADD CONSTRAINT "VerifierPass_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerifierPass" ADD CONSTRAINT "VerifierPass_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- A pass is scoped to exactly one fest OR one standalone event, never both or neither.
ALTER TABLE "VerifierPass" ADD CONSTRAINT "VerifierPass_exactly_one_scope"
  CHECK (("festId" IS NOT NULL) <> ("eventId" IS NOT NULL));
