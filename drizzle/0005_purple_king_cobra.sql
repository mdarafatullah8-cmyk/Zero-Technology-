ALTER TABLE `personal_products` ADD `titleBn` varchar(255);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `titlePl` varchar(255);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `descriptionBn` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `descriptionPl` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `detailsJson` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `priceUsdCents` int;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `priceBdtCents` int;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `saleType` varchar(16);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `saleValue` int;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `saleStartsAt` timestamp;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `saleEndsAt` timestamp;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `sizesJson` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `colorsJson` text;--> statement-breakpoint
ALTER TABLE `personal_products` ADD `variantInventoryJson` text;