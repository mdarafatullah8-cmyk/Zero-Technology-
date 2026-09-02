ALTER TABLE `personal_categories` ADD `parentId` int;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `brand` varchar(120);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `sku` varchar(120);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `discountCents` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `galleryJson` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `specificationsJson` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `variantsJson` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `ratingBps` int DEFAULT 0 NOT NULL;