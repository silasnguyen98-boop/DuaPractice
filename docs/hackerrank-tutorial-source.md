# SQL tutorial provenance

Imported on 2026-10-09 from the public DUA Edu × GenZ làm data Notion guide:
https://app.notion.com/p/DUA-Edu-x-GenZ-l-m-data-Chinh-ph-c-ch-ng-ch-SQL-qu-c-t-tr-n-Hackarrank-248ed5a4590480ca8584f05a4ffa8f1f

Read the public page, expanded headings, linked lesson pages and table rows. The source contains 11 Basic lessons (days 1–10 plus final review) and 5 Intermediate lessons. `src/hackerRankTutorialData.json` preserves the lesson text, SQL examples, tables and exercise links as a local snapshot, without requiring Notion at runtime. Each lesson retains a link to its original page.

The tutorial adds lesson objectives, navigation, previous/next links and a SQL Server dialect note. The supplemental finance/banking promotional pages and a decorative search screenshot were excluded. Existing placeholder content that claimed only Basic/Intermediate headings were available has been replaced by the actual source lessons.

Editorial corrections:

- Fixed HackerRank links whose annotation pointed to `app.notion.com/www.hackerrank.com/...`.
- Removed pasted `sql`, `CopyEdit` and `Copy code` prefixes from code blocks.
- Fixed `mployee` to `Employee` in the GROUP BY example. The deliberately incorrect example without GROUP BY remains labeled as incorrect.
- Used `%` for SQL Server remainder examples in place of `MOD`.
- Corrected the default window frame description from ROWS to RANGE when ORDER BY is specified and the frame is omitted: https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql
- Clarified that DATEPART(WEEKDAY) depends on SET DATEFIRST: https://learn.microsoft.com/en-us/sql/t-sql/functions/datepart-transact-sql

Routes: `/certification/sql/guide/hackerrank-sql`, with `?lesson=basic-1` through `basic-11` and `intermediate-1` through `intermediate-5`. Other certification guide links have independent routes and retain their existing “being updated” status.
