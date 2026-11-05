# SQL dark mode audit

The classroom's general light text rules were reaching components whose own backgrounds remained light. The latest fix covers SQL business cases, JOIN containers and controls, Venn diagrams, captions, result cells, NULL states, static syntax highlighting, data-source names and lesson pagination. ThemeSqlTheory.css owns these scoped rules. JoinDemo uses semantic CSS variables with its original light colors as fallbacks.

Regression coverage in tests/sql-dark-audit.spec.ts walks all 36 basic and 46 advanced SQL lessons, measures rendered HTML text against ancestor background colors after finite entry animations finish, and checks INNER/LEFT/RIGHT/FULL JOIN including step highlighting on desktop and mobile. SVG text contrast is measured separately against its corresponding circle fill. Minimum tested ratios: 4.5:1 for normal text, 3:1 for large text. Hidden SVG internals, disabled controls and non-text icons are excluded from the article scanner. This is a targeted contrast regression check, not a claim of complete accessibility compliance.

Production verification uses the same browser tests with API fixtures intercepted in the browser. It reads deployed assets and does not modify production accounts, enrollments or progress. Basic health and anonymous authentication are checked separately without API mocking.
