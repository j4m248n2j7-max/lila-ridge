# Lila Ridge

Everyday clothes, bags, accessories and home goods from a small independent brand in Nigeria. Each item is printed to order. The live store is at [lila-ridge.vercel.app](https://lila-ridge.vercel.app).

This repository is the source of truth for the full 55-product storefront.

## Catalog

55 products across seven categories:

- Tops (12)
- Bottoms (4)
- Dresses (2)
- Bags (11)
- Accessories (15)
- Home (10)
- Stickers (1)

The catalog lives in `js/products.js` (`window.LR_PRODUCTS`). Prices are shown in the visitor's currency and paid in Naira through Paystack.

## How the site works

This is a static vanilla JavaScript single-page app with no build step.

- Hash routes include `#/`, `#/p/<slug>`, `#/s/…`, `#/c/…`, `#/about` and `#/cart`
- UI is in `js/app.js`, styles in `css/styles.css`
- Product, brand and hero images are under `images/`
- `vercel.json` sets cache headers; `framework` is unset because nothing needs to be built
- `.vercelignore` keeps `_src_images`, `shots`, `promo` and `.vercel` out of deploys

## Local preview

Serve the repository root with any static file server, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

The production project on Vercel is `lila-ridge`. A push to `main` triggers a production deployment. Do not replace this tree with the old five-product stub; that would overwrite the live store.
