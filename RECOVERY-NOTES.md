# Arman Website Recovery Notes

This project reconstructs the customer-facing THESWEETLIE / PC-TECH website from the supplied `arman.zip` archive. The recovered source includes the React/Vite application, sixteen customer-facing routes, the reference copy, the reference navigation, the responsive layout rules, the original local product definitions, and the original local-cart and checkout presentation.

The rebuilt project preserves the recovered public pages and shared shell while replacing the local cart implementation with the built-in Shopify headless storefront integration. Product listing and product detail pages use normalized Shopify catalog data; the cart persists a Shopify cart ID; and the checkout action opens Shopify's hosted secure checkout.

The archive did not contain the original image bytes. It contained references to account-hosted storage paths for the logo, hero image, and three team portraits. Because the original account cannot be restored and those storage paths are unavailable in this project, persistent replacement assets were created so the rebuilt site does not render broken images. The replacement assets are intentionally limited to the same visual roles and placements; they are not claims of pixel-identical recovery of the unavailable originals.

The recovered source defines 37 products. The new Shopify store currently contains the first three recovered products as an initial catalog demonstration. The remaining recovered product records are retained in `/home/ubuntu/arman-products.json` during this build session and should be added to the claimed store before launch if the complete catalog is required.
