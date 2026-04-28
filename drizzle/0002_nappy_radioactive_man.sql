CREATE TABLE `activityLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`staffId` int NOT NULL,
	`action` varchar(255) NOT NULL,
	`targetId` varchar(64),
	`targetType` varchar(64),
	`details` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activityLog_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `staff` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(255) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`role` enum('admin','moderator','staff') NOT NULL DEFAULT 'staff',
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `staff_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
ALTER TABLE `activityLog` ADD CONSTRAINT `activityLog_staffId_staff_id_fk` FOREIGN KEY (`staffId`) REFERENCES `staff`(`id`) ON DELETE no action ON UPDATE no action;