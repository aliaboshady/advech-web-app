# DESIGN.md

How the Advech web app looks. The brand (palette, type, radii, elevation, motion) comes from the Advech landing page; its marketing layouts do not. All values live as tokens in `src/styles.css` (the single source of truth, covered by `src/styles.test.ts`). Use tokens and the named utilities below; never raw palette classes (`gray-500`, `red-600`) or arbitrary values (`text-[13px]`, `bg-[#fff]`).

## Themes

Dark is the default; light is fully supported. The `dark` class on `<html>` is set before first paint from `localStorage["theme"]` (`src/lib/theme.ts`). Light is derived from dark (off-white canvas, white cards, low-alpha black hairlines), not inverted.

## Palette

| Token | Dark | Light |
| --- | --- | --- |
| `background` | `#08090a` | `#f6f6f7` |
| `card`, `popover` (raised) | `#161719` | `#ffffff` |
| `secondary`, `muted`, `accent` (highest) | `#212226` | `#eceef0` / `#eef0f2` |
| `foreground` | `#f7f8f8` | `#08090a` |
| `muted-foreground` | `#9a9fa8` | `#5b6069` |
| `border` / `input` | white 10% / 15% | black 10% / 16% |
| `primary` | `#ff5001` (hover `#ff6a26`) | `#ff5001` (hover `#e64700`) |
| `primary-foreground` | `#08090a` | `#08090a` |

Muted text is at least 4.5:1 on every surface in both themes. The landing page's fainter `#62666d` is deliberately not used.

## Orange rule

Orange (`primary`, `ring`, `glow`) is for primary actions, focus rings, live status and selected choices. A selected choice (a chip, preset or option button) uses the soft selection style: `bg-primary/10`, `border-primary`, normal text, plus a check on chips (`ToggleChip` in `src/components/inputs`, `ChoiceButton` in the Campaign forms). Hover on links and nav items uses neutral emphasis (`accent`), never orange. Secondary and outline buttons are neutral.

## Status colours

Each of `success`, `warning`, `info` (`#4ea7ff` in dark) and `destructive` has four tokens: `X` (solid), `X-foreground` (text on solid), `X-soft` (tinted background), `X-soft-foreground` (text on the soft background). Utilities: `bg-success`, `text-success-foreground`, `bg-success-soft`, `text-success-soft-foreground`, and so on.

Mapping (applied by the shared `StatusBadge` in `src/components/StatusBadge`, via the pure `statusVisual(kind, status)`): `APPROVED` success; `PENDING_REVIEW` info; `NEEDS_CHANGES` and `IN_PROGRESS` warning; `REJECTED` destructive solid (final); `SUSPENDED` destructive soft (recoverable); `DRAFT` and `REGISTERED` neutral. Driver statuses (`kind="driver"`) look exactly like the Advertiser ones. Document statuses (`kind="document"`): `PENDING` info soft, `APPROVED` success soft, `REJECTED` destructive soft (the Driver can fix it by submitting again, unlike a rejected Driver, which stays destructive solid), not submitted neutral. Admin directory states (`kind="admin"`): `INVITED` info soft, `ACTIVE` success soft, `SUSPENDED` destructive soft. Audit event severities (`kind="audit"`) are soft badges with a dot: Critical destructive, Notice warning, Info success. No feature file chooses a status colour.

## Type

Geist (400, 500, 600) for text. IBM Plex Sans Arabic (400, 500, 600) replaces it when the interface language is Arabic (`:lang(ar)` re-points `--font-sans`; Geist stays as the Latin fallback). JetBrains Mono (400, 500) is for small uppercase labels only, never body text. All fonts are self-hosted via `@fontsource`.

| Utility | Size / line height | Weight |
| --- | --- | --- |
| `text-display` | 2.5rem / 1.1 | 600 |
| `text-headline-lg` | 1.75rem / 1.2 | 600 |
| `text-headline-md` | 1.25rem / 1.3 | 500 |
| `text-body-lg` | 1rem / 1.6 | 400 |
| `text-body-md` | 0.875rem / 1.5 | 400 |
| `text-label-caps` | 0.75rem, mono, uppercase, tracked | 500 |

`text-label-caps` (0.75rem) is the smallest size allowed. In Arabic it drops the mono face, uppercase and tracking. The scale is tighter than the landing page's (display 72px) because the app is dense.

## Radii

`rounded-sm` 0.25rem, `rounded-md` 0.5rem (the default, `--radius`), `rounded-lg` 0.75rem, `rounded-xl` 1rem, `rounded-2xl` 1.5rem, `rounded-full` pill. Controls use `md`, cards `lg` or `xl`.

## Elevation and motion

Elevation is neutral shadows (`shadow-xs` to `shadow-lg`); tables, forms and dialog bodies stay flat. Two special effects, used sparingly:

- Glow (`shadow-glow`, `--glow`): an orange halo for primary-button hover and focus.
- Glass (`glass` utility: translucent surface, blur, hairline): sidebar and navbar only.

Under `prefers-reduced-motion` the glow becomes transparent and transitions are effectively instant (functional spinners keep running).

## Shell, logo and page patterns

- Logo: `Logo` (`src/components/Logo.tsx`) shows the Advech icon or wordmark, orange on light and white on dark, switched by the `dark` class. Favicons live in `public/`.
- Glass is used by the sidebar and navbar only. Active and hover sidebar entries use `sidebar-accent`, not orange.
- The private shell (`PrivateShell`, `src/components/Shell`) is one grouped sidebar for Advertisers and Admins, built from `shell-nav.ts`. Header: logo, wordmark and a `text-label-caps` area label. Entries sit in groups under `text-label-caps` headings; home has none, and an Admin group whose entries the Permissions all hide is dropped. The current entry is `sidebar-accent` plus a thin `foreground` bar at the start edge. On its own page it is `aria-current="page"` and not clickable; on a page under it (a Campaign of the list) it is `aria-current="true"` and stays a link back. Footer: avatar, name, and Role labels in caps (an Advertiser: the email, not in caps), with sign-out in its menu. Top bar: sidebar trigger, group / page breadcrumb, then ghost theme (icon, named "Dark mode" and pressed while dark) and language buttons at the end. The sidebar collapses to icons on desktop and opens as a drawer at phone width.
- Spacing scale (one scale for the whole app): `p-page` page gutter (1rem, 1.5rem from `md`), `gap-section` between sections of a page (1.5rem, 2rem from `md`), `gap-stack` between related items inside a section (1rem). Tokens: `--page-gutter`, `--section-gap`, `--stack-gap`.
- `PageLayout` takes `title` or `breadcrumbs`, `description` and `actions`. The title is large (`text-headline-lg`, `text-display` from `md`).
- `TableCard` (+ `TableCardHeader`, `TableCardToolbar`, `TableCardFooter`) frames a table; `FormSectionCard` frames a group of fields; `FormPanel` (Campaign steps, Zone edit and Admin forms) is a roomier panel with a `text-headline-md` title and fields stacked under `text-label-caps` labels (`FormField caps`). All are flat.
- Auth pages (everything before sign-in) use `AuthShell` (`src/features/auth/components/AuthShell.tsx`): canvas, wordmark `Logo`, one card, one primary action, language/theme toggles below. Links use `authLinkClass` (neutral, never orange); server errors use `AuthFormError` (destructive-soft tokens).
- Empty state is `NoDataFound` (icon tile, title, description, optional action); loading rows are `TableSkeletonRows`; `DataTable` uses both.
- List pages: `PageLayout` with the create button in `actions`, then one `TableCard` holding a toolbar and a `DataTable`. Column heads are mono caps; the current page and picked filter options use the soft selection.
- List filters: each control in a `FilterField` (`text-label-caps` label above), in a grid that stacks on narrow containers. A date filter names its empty state (e.g. "Any dates").
- A list with nothing in it at all says so and carries the first action in its `NoDataFound`; the header then drops its copy of that button. A filtered list with no results says nothing matches and offers no create action.
- The Zone library is that list. Its empty state sends the Advertiser to Campaigns, because a Zone is saved from Targeting.
- Zone edit puts the Point map, with its per-point radius control, in a flat panel above a `FormPanel` of caps-labelled details (the radius field included). Save and Discard sit in `StickyActionBar`. A Polygon Zone shows its shape read-only in that map panel.
- Admin Lookup lists are list pages without filters. Their dialogs and forms, and the Role editor, label fields with `CAPS_LABEL_CLASSES` (`TextInput`) or `FormField caps`.
- Roles is one framed panel: the Roles list (name, Admin count; the current one as in the sidebar) beside the open Role, under one URL per Role. Below `lg` one of the two shows, with **Back to Roles** above a Role. Permissions are checkbox rows in collapsible groups, each group with its own tri-state checkbox. Nothing is sent until **Save Role**, in a `StickyActionBar` inside the panel that shows only with something to save; **New Role** turns outline while a Role is open. Weekdays of a Schedule Preset are `ToggleChip`s.
- Admin invites is one narrow `FormPanel`.
- The Audit log is a timeline, not a table: header actions are the date range menu and **Export CSV**; category tabs (underlined in `foreground`, scrolling sideways on a phone) sit above day headings in `text-label-caps`. Each event is an icon on a vertical line, its title, severity badge and local time, over a collapsible row (initials, actor, short detail) whose details hold the facts, the changes as "from → to", the reason, the Session in mono, and the event id in a mono chip with **Copy reference** (both ids, not text). **Load more** appends the next page.
- A review queue is a list page with no create action. Empty, it says either that there is nobody yet (no status or search applied) or that nothing matches.
- A review detail page has breadcrumbs, a title and a stack of `FormPanel`s holding `FactGrid` values under caps labels. The status panel comes first and holds the Review actions in `ReviewActionArea`: a named group below a rule, with its warnings above the buttons. A submitted form's field names are the backend's own, so they are shown as written, not as caps labels. Approve and Reject are choices (`ToggleChip`) in a footer row of each Document the Admin may decide or revise, also a named group; a decided Document starts with its current decision picked, and a drafted revision offers **Undo change**. Nothing is sent until **Submit review**, in a `ReviewActionArea` below the Documents.
- Campaign steps open with `CampaignStepper` under the page header: `done` success with a check, `current` soft selection, `has-gaps` warning soft, `locked` dashed and muted.

## Do

- Use semantic tokens (`bg-card`, `text-muted-foreground`, `border-border`).
- Use logical properties (`ms-*`, `ps-*`, `text-start`) so RTL works.
- Keep one primary (orange) action per view.
- Add a token for both themes, with a foreground, and extend the parity test.

## Don't

- Don't use raw palette classes, hex colours or arbitrary sizes in feature code.
- Don't use orange for hover, decoration or non-live status, or for borders other than a selected choice.
- Don't use mono for body text, or put glow or glass on tables, forms or dialog bodies.
- Don't copy landing-page hero treatments, large gradients or marketing spacing.
- Don't add design terms to `GLOSSARY.md` (domain terms only).
