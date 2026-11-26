# Mobile navbar — 2026-11-10

At widths up to 700px, the header now uses one compact row for the logo, notifications, account/sign-in and menu toggle. Learning links, Zoom, labeled community links, DUA balance, tea room and theme toggle expand below it on demand. Controls in the compact row have at least 44px touch targets. The expanded menu scrolls on short viewports and closes on navigation, Escape or an outside pointer action. Account and sign-in remain reachable while the menu is collapsed.

Implementation: NavigationMobile.css isolates the mobile overrides. AppNavigation groups secondary tools without hiding them on desktop. The sign-in button now has an explicit accessible name when its visible label is collapsed on mobile.

Validation: six browser checks passed at 320, 390 and 700px for both signed-in and guest users, including compact header height, touch target dimensions, menu nesting/Escape, navigation, account/sign-in access and horizontal overflow. Two desktop browser checks passed at 1024 and 1440px. Local changes only; no production deployment.
