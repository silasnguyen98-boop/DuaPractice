# Garden companion — 2026-11-09

Local/demo, not production. GardenSession mounts GardenCompanion: loads the selected companion once (and on existing shop change events). If no hatched companion exists, POSTs the existing idempotent starter endpoint. Existing pets are preserved; reload does not duplicate gifts. Current selected pet wanders locally in the visible garden path, is available for petting, honors hidden/resting state, and pauses behind garden utility dialogs. Motion uses CSS only, makes no requests, and respects reduced-motion. GardenSession is keyed to authenticated owner; requests abort on unmount. Initial loading errors can retry.

Validation: TypeScript/build passed. Synthetic public browser covered first-entry free gift, unchanged wallet (other garden daily credit may occur), reload idempotency, walking, desktop/mobile viewport visibility, resting/hidden states and preserving an existing purchased pet.

Production update: deployed on 2026-11-09. See [release record](cafe-production-20261109.md).
