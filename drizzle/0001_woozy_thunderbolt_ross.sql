CREATE TABLE `personal_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `personal_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `personal_categories_name_unique` UNIQUE(`name`),
	CONSTRAINT `personal_categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `personal_products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`handle` varchar(180) NOT NULL,
	`description` text,
	`priceCents` int NOT NULL DEFAULT 0,
	`currency` varchar(3) NOT NULL DEFAULT 'PLN',
	`imageUrl` text,
	`categoryId` int,
	`inventory` int NOT NULL DEFAULT 0,
	`available` int NOT NULL DEFAULT 1,
	`warranty` varchar(120),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `personal_products_id` PRIMARY KEY(`id`),
	CONSTRAINT `personal_products_handle_unique` UNIQUE(`handle`)
);
--> statement-breakpoint
CREATE TABLE `store_settings` (
	`id` int NOT NULL DEFAULT 1,
	`commerceMode` enum('shopify','personal') NOT NULL DEFAULT 'shopify',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `store_settings_id` PRIMARY KEY(`id`)
);
