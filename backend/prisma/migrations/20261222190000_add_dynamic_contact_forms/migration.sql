-- Additive migration; retain existing contact IDs, records, notes, and audit history.
ALTER TABLE `contact_forms`
  MODIFY `successMessage` VARCHAR(500) NULL DEFAULT 'Thank you! Your submission has been successfully processed.',
  MODIFY `redirectUrl` VARCHAR(500) NULL,
  ADD COLUMN `status` ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'PUBLISHED',
  ADD COLUMN `description` TEXT NULL,
  ADD COLUMN `schema` JSON NULL,
  ADD COLUMN `settings` JSON NULL,
  ADD COLUMN `version` INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN `authorId` VARCHAR(191) NULL,
  ADD COLUMN `updatedById` VARCHAR(191) NULL;

UPDATE `contact_forms` SET `status` = 'ARCHIVED' WHERE `isActive` = 0;

CREATE INDEX `contact_forms_status_idx` ON `contact_forms`(`status`);
CREATE INDEX `contact_forms_authorId_idx` ON `contact_forms`(`authorId`);
CREATE INDEX `contact_forms_updatedById_idx` ON `contact_forms`(`updatedById`);

ALTER TABLE `contact_forms`
  ADD CONSTRAINT `contact_forms_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `contact_forms_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `contact_submissions`
  ADD COLUMN `payload` JSON NULL,
  ADD COLUMN `formVersion` INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN `schemaSnapshot` JSON NULL,
  ADD COLUMN `payloadHash` VARCHAR(64) NULL;

CREATE INDEX `contact_submission_payload_idx` ON `contact_submissions`(`formId`, `payloadHash`, `createdAt`);