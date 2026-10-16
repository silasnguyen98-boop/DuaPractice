# PL-300 editorial sources

Verified against Microsoft Learn on 2026-10-13 (Asia/Ho_Chi_Minh). The current English skills-measured version is effective 2026-04-20; the study-guide page itself lists a last-updated date of 2026-03-20. These dates have different meanings.

## Scope and authorship

20 original Vietnamese lessons in `src/pl300Lessons.json`, with a separate metadata-only `src/pl300Catalog.ts`. The explanatory text, six-row sales dataset, targets, inventory snapshots and practice questions were authored for DUA DataLab. They are not actual examination items, not Microsoft Practice Assessment reproductions, and not a promise of passing.

The route is `/certification/power-bi/guide/power-bi`, with `?lesson=<id>` deep links. Legacy language prefixes normalize to Power BI. Student/admin access is enforced in the frontend, progress API and Nginx route/bundle. The original HackerRank-specific enrollment rule remains unchanged.

## Teaching coverage

| Area | Lessons | Content focus |
| --- | --- | --- |
| Orientation | 1–2 | Credential, exam information, tool setup and units |
| Data preparation | 3–5 | Connectivity modes, parameters/privacy, profiling/types/errors, merge/append, pivot/unpivot/transpose, JSON and loading |
| Modeling | 6–11 | Fact/dimension grain, keys, relationships/date roles, columns/tables/measures, DAX contexts/time intelligence, semi-additive measures, calculation groups and performance |
| Visualization | 12–15 | Visual choice/filters/formatting, mobile/accessibility/paginated, interaction/navigation, analysis/AI visuals, Copilot and visual calculations |
| Management/security | 16–18 | Workspaces/apps/dashboards, sharing/licenses/endorsement/subscriptions/alerts, gateway/refresh, roles/RLS/Build/labels |
| Consolidation | 19–20 | Original end-to-end case and registration/exam-day/retake/renewal checklist |

## Accuracy notes

- The certification page currently says **100 minutes** for PL-300. Do not turn this into a claim about every appointment's overall duration or a fixed question count.
- The technical-exam passing threshold is **700 on a scaled score**, not necessarily 70% of questions correct.
- Current study-guide weights: 25–30%, 25–30%, 25–30%, 15–20%. The English update is effective 2026-04-20; localized versions may follow later.
- Prices depend on country/region. No fixed fee or unsupported language availability is asserted.
- Microsoft Learn access during eligible exams is restricted, does not pause the timer, and is not permission to use arbitrary web resources.
- RLS applies to workspace Viewer, not Admin/Member/Contributor. Viewer Build permission does not itself bypass RLS. A slicer/hiding a column is not security.
- Copilot requires appropriate organizational capacity, tenant settings and permissions; Pro/PPU alone is not sufficient. The guide links to current requirements rather than promising access from a license name.
- RUNNINGSUM here is a visual calculation, not a model measure. The date exercises explicitly use classic column-based time intelligence and a continuous, marked date table.
- Import refresh differs from automatic page refresh. Direct Lake is not a universal CSV/Excel connector.
- The sample has no sales in 2024: prior-year revenue is blank, not a basis for claiming 100% growth.
- Public downloads are synthetic tutorial data only. The protected guide content is bundled separately from the metadata catalog.

## Validation

`node scripts/check-pl300.mjs` checks lesson/quiz metadata, CSV grain and keys, referential integrity, all published sales totals/month/product/region checks, shipment dates, targets, inventory and the 731-day date span. These independently computed numbers validate the intended examples; they do **not** execute DAX/M inside Power BI. This workspace is Linux and does not run Power BI Desktop. Service/Copilot/RLS behavior is based on the official sources linked per lesson; students perform the actual lab on their authorized environment.

Browser tests: `tests/pl300.spec.ts` covers directory/canonical URLs, refresh/history, all lessons, absence of the removed quiz section, certification progress, downloads/mobile layout and restricted access. `server/progress.test.mjs` checks that only student/admin can write PL-300 progress.

## Primary sources

- [Thông tin chứng chỉ & Practice Assessment](https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/)
- [Cách tính điểm thi](https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports)
- [Đăng ký lịch thi](https://learn.microsoft.com/en-us/credentials/certifications/register-schedule-exam)
- [Phạm vi thi PL-300](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/pl-300)
- [Trải nghiệm thi & truy cập Microsoft Learn](https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience)
- [Quy định thi lại](https://learn.microsoft.com/en-us/credentials/support/retake-policy)
- [CALCULATE](https://learn.microsoft.com/en-us/dax/calculate-function-dax)
- [DIVIDE](https://learn.microsoft.com/en-us/dax/divide-function-dax)
- [LASTNONBLANKVALUE](https://learn.microsoft.com/en-us/dax/lastnonblankvalue-function-dax)
- [SUMX](https://learn.microsoft.com/en-us/dax/sumx-function-dax)
- [TOTALYTD](https://learn.microsoft.com/en-us/dax/totalytd-function-dax)
- [USERELATIONSHIP](https://learn.microsoft.com/en-us/dax/userelationship-function-dax)
- [Sensitivity labels](https://learn.microsoft.com/en-us/fabric/enterprise/powerbi/service-security-apply-data-sensitivity-labels)
- [Direct Lake](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview)
- [Endorsement](https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview)
- [Row-level security](https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security)
- [Subscriptions](https://learn.microsoft.com/en-us/power-bi/collaborate-share/end-user-subscribe)
- [Phân phối app](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-create-distribute-apps)
- [Workspace roles](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-roles-new-workspaces)
- [Chia sẻ nội dung](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-share-dashboards)
- [Import & DirectQuery](https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-directquery-about)
- [Data refresh](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data)
- [On-premises gateway](https://learn.microsoft.com/en-us/power-bi/connect-data/service-gateway-onprem)
- [Điều kiện dùng Copilot](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-enable-power-bi)
- [Copilot cho Power BI](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-introduction)
- [Accessibility](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-accessibility-creating-reports)
- [Automatic page refresh](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-automatic-page-refresh)
- [Bookmarks](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-bookmarks)
- [Drillthrough](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-drillthrough)
- [Grouping & binning](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-grouping-and-binning)
- [Performance Analyzer](https://learn.microsoft.com/en-us/power-bi/create-reports/performance-analyzer)
- [Mobile-optimized reports](https://learn.microsoft.com/en-us/power-bi/create-reports/power-bi-create-mobile-optimized-report-about)
- [Personalize visuals](https://learn.microsoft.com/en-us/power-bi/create-reports/power-bi-personalize-visuals)
- [Phạm vi filter](https://learn.microsoft.com/en-us/power-bi/create-reports/power-bi-report-add-filter)
- [Data alerts](https://learn.microsoft.com/en-us/power-bi/create-reports/service-set-data-alerts)
- [Cài Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop)
- [Bảng ngày](https://learn.microsoft.com/en-us/power-bi/guidance/model-date-tables)
- [Star schema](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema)
- [Paginated reports](https://learn.microsoft.com/en-us/power-bi/paginated-reports/paginated-reports-report-builder-power-bi)
- [Calculation groups](https://learn.microsoft.com/en-us/power-bi/transform-model/calculation-groups)
- [DAX query view](https://learn.microsoft.com/en-us/power-bi/transform-model/dax-query-view)
- [Calculated columns](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-calculated-columns)
- [Quick measures](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-quick-measures)
- [Quan hệ mô hình](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-relationships-understand)
- [Visual calculations](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-visual-calculations-overview)
- [Anomaly detection](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-anomaly-detection)
- [Decomposition tree](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-decomposition-tree)
- [Key influencers](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-influencers)
- [Slicers](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-slicers)
- [Tooltips](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-visual-tooltips)
- [Chọn visual](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualizations-overview)
- [Append queries](https://learn.microsoft.com/en-us/power-query/append-queries)
- [Data profiling](https://learn.microsoft.com/en-us/power-query/data-profiling-tools)
- [Merge queries](https://learn.microsoft.com/en-us/power-query/merge-queries-overview)
- [Pivot columns](https://learn.microsoft.com/en-us/power-query/pivot-columns)
- [Query folding](https://learn.microsoft.com/en-us/power-query/query-folding-basics)
- [Transpose](https://learn.microsoft.com/en-us/power-query/transpose-table)
- [Unpivot](https://learn.microsoft.com/en-us/power-query/unpivot-column)
- [Json.Document](https://learn.microsoft.com/en-us/powerquery-m/json-document)
- [Table.FromRecords](https://learn.microsoft.com/en-us/powerquery-m/table-fromrecords)
- [Query parameters](https://learn.microsoft.com/en-us/power-query/power-query-query-parameters)
- [REMOVEFILTERS](https://learn.microsoft.com/en-us/dax/removefilters-function-dax)
- [SAMEPERIODLASTYEAR](https://learn.microsoft.com/en-us/dax/sameperiodlastyear-function-dax)

## Instructional visuals

26 figures cover all 20 lessons, including 21 original Microsoft Learn screenshots and 5 dataset-specific SVG diagrams. See `docs/pl300-image-sources.md` for exact asset sources. Browser validation checks each figure loads after scrolling, including on mobile; clicking the image opens its full local asset.
