# Biệt Đội Data blind box — 2026-11-09

Demo only; not deployed.

New 7+1 collection consists entirely of pineapple characters: Dứa SQL, Dứa Python, Dứa Dashboard, Dứa Excel, Dứa Thám Tử, Dứa Storytelling, Dứa Làm Sạch, and Secret Dứa Tiên Tri. Shared SVG art has distinct outfits/props, pineapple lattice/crown, front/back views, happy/sleepy states, subtle prop effects and reduced-motion support. Used automatically in collection, bank, farm and tea room through CompanionArt. New illustrated blue/lavender bag; original Dứa & Friend art unchanged.

Product data-squad-box costs 200,000 DUA (2,000,000 minor units), matching the existing collection. Published odds are independent per set: seven 14% regulars and one 2% Secret. Series selector, original/new shop cards, collection card branding and a direct /shop?tab=pet&series=data entry are provided. Duplicate counts filter per species; bank levels/capacities/interest reuse existing regular/Secret rules.

Backend catalog contains both series. pickBlindBox defaults to friends for legacy callers, filters selected series and validates its 100% probability total. New pulls record product_id. Existing tables migrate with default mystery-egg so old receipts remain retryable. Replaying a request ID against another series returns 409 without another debit; same-set retries retain previous receipt even after price changes. Owner checks and transactional wallet/ledger behavior remain.

Validation: 34 blind-box/shop/bank/starter tests passed; 7 blind-box tests repeated after adding legacy-column migration coverage. New coverage enumerates all 100 rolls for each series, validates no cross-series outcomes, exact debit/replay, cross-series ID rejection, owner selection, and Data Secret level/capacity/rate. TypeScript and Vite build passed. Synthetic browser verified all eight new art variants, Secret reveal, one 200k purchase, equip, farm/tea art and back-facing seat, mobile fit and switching back to original eight-card collection. Screenshots inspected. No production purchase or deployment performed.

Runtime release files to include when authorized: server/blind-box.mjs, server/shop.mjs, src/blindBoxCatalog.json, src/duaPrices.json, plus compiled frontend assets. Demo backend was restarted to load catalog/product definitions; synthetic RAM data only.

Visual follow-up: softened the initially rigid/uncanny appearance. Elliptical heads, rounded leaf tufts, sparse rind details confined to the edge rather than face-crossing lattice, round paws, closer bright eyes and role-specific friendly expressions replace the square head/spiky crown/uniform smile. Secret cape edges softened; props and series rules unchanged. Desktop/mobile browser render of all eight variants and Secret passed with no JS errors; screenshots visually inspected; Vite build passed. Demo only.

Production update: deployed on 2026-11-09 with the softened art and independent paw/foot motion. Idle hands cradle props and feet tap; walking alternates steps; seated/resting feet stop; reduced-motion is respected. Browser motion verification passed after stylesheet readiness. See data-squad-production-20261109.md.
