CREATE TABLE `personal_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderNumber` varchar(32) NOT NULL,
	`customerName` varchar(180) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(40) NOT NULL,
	`address` text NOT NULL,
	`city` varchar(120) NOT NULL,
	`zipCode` varchar(30) NOT NULL,
	`paymentMethod` varchar(40) NOT NULL,
	`itemsJson` text NOT NULL,
	`totalCents` int NOT NULL,
	`currency` varchar(3) NOT NULL,
	`status` enum('new','processing','completed','cancelled') NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `personal_orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `personal_orders_orderNumber_unique` UNIQUE(`orderNumber`)
);
