-- CreateTable
CREATE TABLE "maintenance_record_items" (
    "id" UUID NOT NULL,
    "recordId" UUID NOT NULL,
    "type" "MaintenanceType" NOT NULL,
    "scheduleId" UUID,

    CONSTRAINT "maintenance_record_items_pkey" PRIMARY KEY ("id")
);

-- Every visit logged so far did one thing: it becomes a visit with that one
-- item, carrying the schedule link the visit itself used to hold. Runs before
-- the column is dropped below.
INSERT INTO "maintenance_record_items" ("id", "recordId", "type", "scheduleId")
SELECT gen_random_uuid(), "id", "type", "scheduleId" FROM "maintenance_records";

-- CreateIndex
CREATE INDEX "maintenance_record_items_scheduleId_idx" ON "maintenance_record_items"("scheduleId");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_record_items_recordId_type_key" ON "maintenance_record_items"("recordId", "type");

-- AddForeignKey
ALTER TABLE "maintenance_record_items" ADD CONSTRAINT "maintenance_record_items_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "maintenance_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_record_items" ADD CONSTRAINT "maintenance_record_items_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "maintenance_schedules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- DropForeignKey
ALTER TABLE "maintenance_records" DROP CONSTRAINT "maintenance_records_scheduleId_fkey";

-- DropIndex
DROP INDEX "maintenance_records_vehicleId_type_performedAt_idx";

-- DropIndex
DROP INDEX "maintenance_records_scheduleId_performedAt_idx";

-- AlterTable
ALTER TABLE "maintenance_records" DROP COLUMN "scheduleId";
