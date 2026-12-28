-- AlterTable
ALTER TABLE `projects` ADD COLUMN `deletedAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `projects_deletedAt_idx` ON `projects`(`deletedAt`);