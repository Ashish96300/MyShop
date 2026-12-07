# Apna Pattal Dona Bhandar — Catalogue Foundation

A data-driven catalogue preview for a retail and wholesale disposable-products business. This is a catalogue foundation, not a checkout or inventory system. All included product records are clearly labelled illustrative sample data; they do not confirm stock, prices, specifications, or actual business inventory. No product photography was supplied, so cards show an explicit image placeholder rather than invented imagery.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Run the catalogue filtering checks with `npm test`; create a production build with `npm run build`.

## Structure

```text
src/app/                         Next.js routes, metadata and global styles
src/components/catalog/          Generic category, product, filter and variant UI
src/lib/catalog/types.ts         PostgreSQL/JSONB-friendly domain types
src/lib/catalog/categories.ts    Category and attribute configuration
src/lib/catalog/products.ts      Demonstration product and variant records
src/lib/catalog/filtering.ts     Category-agnostic filter and URL utilities
src/lib/business.ts              Verified business configuration and enquiry URL
tests/catalog-filtering.test.ts  Filtering and configuration tests
```

## Product images (Cloudinary)

Images are delivered from Cloudinary with automatic format and quality (`f_auto,q_auto`) and responsive `srcset` sizes. No SDK or extra dependency is used; see `src/lib/cloudinary.ts`.

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` to your cloud name (restart `npm run dev` afterwards; set the same variable in your hosting provider).
2. Upload photos in the Cloudinary dashboard.
3. Add an entry to a product's `images` array, using the Cloudinary public ID (or a full Cloudinary URL) as `imageUrl`:

```ts
images: [{ id: "img-paper-cup-1", productId: "p-cup-paper", imageUrl: "myshop/paper-tea-cup", altText: "White paper tea cup", displayOrder: 1 }]
```

Set `variantId` to show an image only for one variant. Products without an image (or with a public ID while the cloud name is unset) keep the "Product photo to be added" placeholder. Uploads from an admin page, which need `CLOUDINARY_API_SECRET` on the server only, are not part of this change.

## Database (Neon PostgreSQL + Drizzle)

The schema lives in `src/db/schema.ts` and mirrors `src/lib/catalog/types.ts`: `categories` (optional parent), `attribute_definitions`, `products`, `product_variants` and `product_images`. Variant and product `attributes` are JSONB (GIN-indexed); product images may point at a variant only of the same product.

1. Create a Neon project and copy its pooled connection string into `DATABASE_URL` in `.env.local` (see `.env.example`).
2. Apply the migrations: `npm run db:migrate`.
3. Load the sample catalogue into the database with `npm run db:seed`. It upserts by id, so it is safe to re-run, and it never deletes rows.
4. After changing `schema.ts`, create a new migration with `npm run db:generate`, review the SQL in `src/db/migrations/`, then migrate. Browse data with `npm run db:studio`.

Use `getDb()` from `src/db` in server code only. Pages read the catalogue through `src/lib/catalog/repository.ts`:

- With `DATABASE_URL` set, products and categories come from Neon (`src/db/catalogue.ts` maps rows to the types in `types.ts`). If the database is configured but a query fails, the request fails; it never silently falls back to sample data.
- Without `DATABASE_URL`, the local sample data in `src/lib/catalog` is used, so the site still runs with no database.
- Pages are cached and refreshed at most once a minute (`revalidate = 60`), so edits appear within about a minute. A build with `DATABASE_URL` set needs the database to be reachable.
- Only `published` products are shown. `products.display_order` and `product_variants.display_order` control ordering (the first variant is the default selection).

Prices are `NUMERIC(12,2)` and timestamps are `timestamptz`; `src/db/catalogue.ts` converts them to the TypeScript types.

## Catalogue model

- `Category` owns an ordered set of `AttributeDefinition` records. Each definition states its type, options, unit, whether it is filterable and required, and whether it belongs to a product or a sellable variant.
- `Product` holds shared product identity, flexible JSON-compatible attributes, optional images, availability, publication status and one or more variants.
- `ProductVariant` holds sellable pack/size options and optional retail pricing. A product can have no meaningful variants, one variant or several. Prices are optional and belong to variants.
- `ProductImage` supports multiple ordered images and optional variant-specific images.

The IDs and shapes map to separate PostgreSQL tables. `attributes` can be stored as `JSONB`; category definitions remain normal relational rows so they can drive validation and filter controls. Product data is currently local and can later be replaced behind the same types with repository/API calls.

## Add a category

Add a `Category` entry in `src/lib/catalog/categories.ts` with a unique ID and URL slug, display order, active state, and its own attribute definitions. Use `appliesTo: "product"` for shared attributes and `appliesTo: "variant"` for size or pack attributes. Choose a supported type (`text`, `number`, `select`, `multi-select`, `boolean`, or `range`), and set `filterable` where customers should be able to narrow results. Select controls use configured `options`; numeric/range controls support `unit`. The generic dynamic route then serves it automatically at `/catalogue/<slug>`; no category page or custom filter code is needed.

Add product records in `src/lib/catalog/products.ts`, referencing the new category ID. Product-level and variant-level attribute keys should match the category definitions. For new attribute types, extend the `AttributeType` union and the generic `FilterControl`/matching behavior once; do not add category-specific branches.

## Add products and images

Give each product and variant a stable ID. Put shared attributes on the product; put selectable sizes, pack quantities, pack units and confirmed retail prices on variants. Omit `retailPrice` until it is verified. Set availability explicitly and publish only approved products. Add real image records to `images` with descriptive alt text and `displayOrder`; leave it empty until photography is available. Keep `isDemo: true` on demonstration records and remove only when replacing them with verified catalogue data.

## Filtering

The category route passes its configured definitions to a single filter panel. It generates controls for configured select, multi-select, boolean, number and range types. Matching checks product-level attributes and variant-level attributes; a matching variant keeps its parent product in results, and only matching variants are offered in the product card selector. Missing optional values do not match. Search and filter state are independent; filter selections serialize into the category URL query string.

## Enquiries

`src/lib/business.ts` centralizes business identity and the verified WhatsApp number. Add the number in international format without `+` when provided. `getProductEnquiryUrl()` creates a product- and variant-specific message. Retail price and availability claims must be populated only from confirmed business information. Wholesale pricing remains enquiry-led; no cart, checkout, payment, stock deduction, or inventory management is included.
