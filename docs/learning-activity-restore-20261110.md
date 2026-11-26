# Learning activity toast restored — 10 November 2026

The public activity endpoint was working and returning recent real enrollments, but TheoryLibrary no longer mounted LearningActivityToast. Restored the existing component for /theory and /practice; backend unchanged. Existing ten-minute freshness window, per-tab cursor, five-toast cap and dismiss behavior retained.

Released web dua-datalab:activity-restore-20261110 (4d9ef9b620ef), also tagged production, extending nav-rank-20261110. Previous web image preserved as before-activity-restore-20261110. Release package /tmp/activity-restore-20261110 contains 49 changed/new web files. No auth restart or data writes.

Validation: five local browser tests passed for theory/practice at 1280/390px, dismiss/reload behavior and empty feed. TypeScript and Vite build passed. Web/auth healthy after deployment. Read-only production browser checks use real recent activity without creating test enrollments.
