-- AlterTable
ALTER TABLE `projects`
    ADD COLUMN `coverImageId` VARCHAR(191) NULL,
    ADD COLUMN `innerImageId` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `project_gallery_images` (
    `projectId` VARCHAR(191) NOT NULL,
    `mediaId` VARCHAR(191) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `project_gallery_images_projectId_sortOrder_idx`(`projectId`, `sortOrder`),
    INDEX `project_gallery_images_mediaId_idx`(`mediaId`),
    PRIMARY KEY (`projectId`, `mediaId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `projects_coverImageId_idx` ON `projects`(`coverImageId`);

-- CreateIndex
CREATE INDEX `projects_innerImageId_idx` ON `projects`(`innerImageId`);

-- AddForeignKey
ALTER TABLE `projects`
    ADD CONSTRAINT `projects_coverImageId_fkey`
    FOREIGN KEY (`coverImageId`) REFERENCES `media`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `projects`
    ADD CONSTRAINT `projects_innerImageId_fkey`
    FOREIGN KEY (`innerImageId`) REFERENCES `media`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `project_gallery_images`
    ADD CONSTRAINT `project_gallery_images_projectId_fkey`
    FOREIGN KEY (`projectId`) REFERENCES `projects`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `project_gallery_images`
    ADD CONSTRAINT `project_gallery_images_mediaId_fkey`
    FOREIGN KEY (`mediaId`) REFERENCES `media`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;