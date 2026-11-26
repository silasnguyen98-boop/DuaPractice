# Disk recovery — 10 November 2026

Production auth repeatedly exited with SQLite disk I/O error (extended code 4874); public /api/auth/session returned HTTP 502. Root filesystem had no available space. Removing dangling Docker images restored initial headroom and auth recovered; auth alone was restarted. Public session and health APIs returned 200.

Follow-up cleanup removed 169 unused DUA image IDs (173 tags), with dates before 2026-11-03. Selection excluded images referenced by any running or stopped container and required every tag on the image to belong to dua-datalab or dua-datalab-auth and contain an older date. Images from the most recent seven days were retained. No forced image deletion or volume pruning was used. Manifest and command output are in /tmp/dua-old-images-cleanup.json and /tmp/dua-old-images-cleanup-result.txt on the host.

Archived system journals were reduced by approximately 2.6 GiB. Installed /etc/systemd/journald.conf.d/dua-disk-limits.conf with SystemMaxUse=512M, SystemKeepFree=5G, MaxRetentionSec=14day, then restarted journald. Old journal entries and old local rollback images removed by this cleanup are no longer available.

Root filesystem after cleanup: 99G total, 68G used, 26G available, 73% utilization. Production web, auth and SQL containers remained healthy during cleanup. Public session API returned 200 with configured=true.

Remaining capacity sources: /tmp approximately 9.1G, not cleaned because it includes previews and artifacts; duadata-nginx json-file log approximately 4.1G with no rotation configured. Configure max-size/max-file in its owning Compose service and recreate that proxy in a planned change; Docker log settings do not update an existing container. Do not manually remove Docker/containerd storage directories. Production DUA web/auth already declare 10m x 3 logging limits in compose.production.yaml.
