# Personal Product Drafts

The Personal Add Product editor stores a complete draft payload in browser local storage under `personal-product-draft:new` for a new product or `personal-product-draft:<productId>` when editing an existing product. The payload includes multilingual copy, rich English description, category, brand, SKU, barcode, currencies, stock, sale settings, electronics details, media, featured-media selection, specifications, variants, sizes, colors, and combination inventory.

Drafts are saved automatically after field changes and restored when the editor opens. Selecting **Discard draft** removes the saved draft. For an existing product, the current form values remain visible after discard; closing and reopening the editor loads the persisted product values because the product-specific draft key has been removed. For a new product, discard clears the current form and removes the new-product draft.

SKU and barcode generation waits until draft hydration completes, so restored manually edited identifiers are never overwritten by automatic category-aware generation.
