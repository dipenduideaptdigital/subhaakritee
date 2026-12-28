-- AlterTable
ALTER TABLE `projects`
    ADD COLUMN `showBulletPoints` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `showSpaces` BOOLEAN NOT NULL DEFAULT true;