# Fixed care time reductions — 2026-11-07

Per user request, one water reduces remaining crop time by up to 15 minutes; one fertilizer reduces it by up to one hour. Both consume one resource. Removed duration-dependent growth-point increments. Care cannot consume resources after maturity; reductions stop at maturity. Crops keep their existing catalog payout.

New plants store `careSeconds:0`. Existing plants convert their previous care points once into equivalent accelerated seconds, retaining already-earned progress and maturity. No wallet, resource quantity or inventory migration. Acceleration is persisted and used for server readiness checks, including offline and bulk harvesting.

UI care buttons, tool hints, success messages and guide disclose the reductions. Panels show remaining time even while a long-growing seed is still at growth stage zero.

Validation: TypeScript and Vite builds passed; 16 backend tests passed across care, core garden/API, bulk and queued planting; two browser checks passed for care descriptions and payout consistency.

Images: `dua-datalab:garden-fixed-care-20261107`, `dua-datalab-auth:garden-fixed-care-20261107`.
