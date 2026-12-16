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

### Motion patterns

Ten named patterns. Each is a rule: every place that matches its "use when" gets it; nothing else does. No animation library: CSS, `tw-animate-css` and small hooks. Each has a live demo in the "Motion" section of the design-system page.

Tokens (`src/styles.css`), never hard-coded ms or cubic-beziers:

| Token | Value | Utility |
|---|---|---|
| `--duration-fast` | 120ms | `duration-fast` |
| `--duration-base` | 200ms | `duration-base` |
| `--duration-slow` | 320ms | `duration-slow` |
| `--duration-hold` | 1000ms | `duration-hold` (a hold time read by logic, not a transition) |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | `ease-out` (default for entering and moving things) |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `ease-spring` |

`duration-*` and `ease-*` set both transitions and `tw-animate-css` animations (`animate-in`, `animate-out`). In logic, read a token with `getComputedStyle(document.documentElement).getPropertyValue("--duration-hold")`.

Reduced motion, how it is enforced:

- The global rule only makes transition durations instant. It does not touch keyframe `animation`s, because functional spinners must keep running.
- So every keyframe animation a pattern adds is gated with `motion-safe:` (or given a `motion-reduce:` override).
- Anything that follows the pointer (Magnetic button, Velocity tilt) checks `prefers-reduced-motion` and a coarse pointer in JS and does nothing.

RTL: logical properties only (start/end, `ps`/`pe`, `ms`/`me`, `inset-inline`). Anything measured in JS must work under `dir="rtl"`.

**Toggle squash**: a two-state control squashes briefly as it flips.
- Use when: the shared `Switch`, `Checkbox` and `ToggleChip`.
- Don't use when: the control is not two-state (radio groups, selects).
- Tokens: `duration-fast`, `ease-spring`. Kept short so ticking a column of rows still feels fast.
- Behaviour: squashes when the person flips it (click, Space), not when its value changes from elsewhere (a "select all" squashes only the header checkbox). Each flip restarts the squash. Shared via `useToggleSquash` in `src/components/toggle-squash.ts`.
- Reduced motion: no squash; the state flips at once.
- RTL: symmetric, nothing to mirror.

**Hold to confirm**: the confirm button of a destructive confirmation fires only after it is held for a moment, while it fills; releasing early cancels.
- Use when: the confirm button of `ConfirmationDialog` in `destructive` mode (irreversible moves: delete a Zone or Role, archive a Campaign, delete a draft, suspend, discard unsaved work). Passing `destructive` is all it takes; the dialog, its title and its consequence text stay. Outside the dialog, `HoldToConfirmButton` (`components/ui`) is the same button; its logic is the pure `nextHold` in `components/hold-confirm-state.ts`.
- Don't use when: the move can be undone (Withdraw), or outside a confirmation dialog. No hold menu items: row menus open the dialog.
- Tokens: `--duration-hold` (the hold time, read by logic, so reduced motion doesn't shorten it).
- Behaviour: pointer or held Space/Enter (key repeats ignored; no native click). Release, pointer leave or cancel, blur, the window losing focus, or Escape cancels. Escape while holding cancels only the hold and keeps the dialog open (a second Escape closes it); it never fires. Fires once. Label reads "Hold to …" built from the confirm label (`common.holdTo`; English lower-cases its first letter, so write confirm labels as a verb phrase that reads after "Hold to"); a description tells screen readers how to hold and that it confirms when full, and the pending state is announced when it fires. Then, when the confirm sends a request (`onAction` returns a promise), the button shows Button to progress's pending state and ✓. Discarding unsaved work is held too, but sends no request: it acts as soon as the hold fills, with no pending state and no ✓.
- Reduced motion: still the full hold; the fill moves in four still steps instead of growing smoothly.
- RTL: the fill runs from inline-start (`start-0`, width-driven).

**Magnetic button**: the page's main primary button leans slightly toward a nearby pointer.
- Use when: the page's main create/primary call to action, in its header or empty state ("New campaign", "New role"), not utility actions like Export. Opt-in on the shared button.
- Don't use when: forms, dialogs, tables, menus, or any second button.
- Tokens: `duration-slow`, `ease-spring` for the lean and the return. Small maximum offset (6px, a quarter of the way toward the pointer, from 24px outside the edges).
- Behaviour: `<Button magnetic>`; the lean never passes the pointer, so a click on the button always lands on it. Built on the shared `usePointerTracking` hook.
- Reduced motion: off. Also off on coarse pointers.
- RTL: follows the pointer, nothing to mirror.

**Tab pill glide**: in a row or column where exactly one item is selected, the selection highlight slides from the old item to the new one.
- Use when: `CampaignStepper`, the Dashboard range picker, the sidebar's active item.
- Don't use when: several items can be selected, or the items are not visible together.
- Tokens: `duration-base`, `ease-out`.
- Behaviour: one indicator, measured from the selected item; it lives in a component that persists across route changes, so it glides rather than remounting. Build it with the shared `useGlide` + `GlideIndicator` (`components/Glide`): the indicator carries the selected look, the selected item drops its own background. Only a change of selection glides; the first placement (a cold load) and re-measures on resize or language change jump. The Campaign step frame (`CampaignStepLayout`, with `CampaignStepper`) is rendered by the `campaigns/$id` route around its outlet; the sidebar measures in `ShellNav`, which mounts with the mobile sheet.
- Reduced motion: jumps to the new item.
- RTL: moves along the inline axis; measured positions must hold under `dir="rtl"`.

**Skeleton handoff**: a skeleton fades into the real content in exactly its place, with no layout jump.
- Use when: any skeleton giving way to content (`DataTable` with `TableSkeletonRows`, `DetailSkeleton`, and any skeleton added later).
- Don't use when: there is no skeleton (spinners, `TopLoader`).
- Tokens: `duration-slow`, `ease-out`. The skeleton matches the content's size so nothing shifts.
- How: put `skeletonHandoff` (from `ui/skeleton`) on the content that replaces the skeleton. `DataTable` does this for its rows only when skeleton rows came first; `TableSkeletonRows` and `DetailSkeleton` match the row height and `FormPanel`/`FactGrid` shapes. Keep the page description shown while loading.
- Reduced motion: content appears at once.
- RTL: symmetric.

**Button to progress**: a button that sends a request narrows into a pending state, briefly shows a ✓ on success, then returns to its label.
- Use when: every button that sends a request, via the shared button's `loading` state (`<Button loading={isLoading} success={isSuccess}>`, from `useRequest`). Replaces hand-placed spinners and "Saving…" label swaps. Pass `loading` from the first render (`false` when idle). `ConfirmationDialog` does it for its confirm button: its `onAction` resolves to `false` (or throws) on failure.
- Don't use when: the page loader (`TopLoader`), data-loading spinners that aren't buttons, retry/load-more of data, or menu items (the menu closes on select).
- Tokens: `duration-slow` (the ✓ hold and the width change), `ease-out`.
- Behaviour: idle → pending → success → idle; on failure pending → idle, and the `useRequest` error toast is the only failure signal. `success` is read when `loading` turns off; leave it out where the button goes away on success. The button disables itself while busy and keeps its label for screen readers; one shared polite live region says "Working…" and "Done".
- Reduced motion: same states, no width or icon movement (the spinner stands still).
- RTL: the button narrows toward inline-start, where it sits in the flow.

**Origin-aware menu**: anything anchored to a trigger grows out of that trigger, not from its own centre.
- Use when: dropdown menu, popover, tooltip, the custom `Dropdown` input's popup, and any popup anchored to a trigger.
- Don't use when: dialogs. They stay centred.
- Tokens: `duration-base`, `ease-out`. Radix supplies the origin (`origin-(--radix-…-transform-origin)`); the enter/exit keyframes are gated with `motion-safe:`.
- Reduced motion: appears at once.
- RTL: the origin follows the trigger's side. Radix's origin is physical, so start/end-aligned popups without an arrow add `RTL_ANCHORED_ORIGIN` (`components/ui/anchored-origin.ts`) to mirror it.

**Search expand**: a list's search field widens on focus and shrinks back on blur when empty.
- Use when: list search fields (Campaigns, Zone library, Driver and Advertiser queues, and any other list search).
- Don't use when: the map place search, or collapsing a search into an icon.
- Tokens: `duration-base`, `ease-out`.
- Behaviour: wide while focused or holding a term (a term restored from the URL included); narrow only when unfocused and empty. Use `components/inputs/SearchField` (narrow is `max-w-xs`, wide is the full filter slot, never wider, so narrow toolbars don't overflow); the decision is `isSearchExpanded` in `search-expand-state.ts`.
- Reduced motion: width changes at once.
- RTL: widens toward inline-end.

**Velocity tilt**: a showcase card tilts in 3D according to how fast the pointer moves across it.
- Use when: showcase or preview surfaces only. None exists today: demo only.
- Don't use when: anything people click precisely or read (forms, tables, lists).
- Tokens: `ease-spring` for settling back.
- Behaviour: tilts by pointer speed, not position, at most 10° on each axis, and turns away from the direction of travel. Settles back once the pointer has been still for a moment or leaves. Shared via `useVelocityTilt` in `src/hooks/use-velocity-tilt.ts` (on the shared pointer-tracking hook); the element gives itself `data-settling:ease-spring`.
- Reduced motion: off. Also off on coarse pointers.
- RTL: follows the pointer, nothing to mirror.

**Liquid heart**: a like/favourite toggle fills with a liquid, springy motion.
- Use when: a like/favourite action only. None exists today: demo only.
- Don't use when: any other toggle (use Toggle squash).
- Tokens: `duration-slow`, `ease-spring`.
- Reduced motion: fills at once.
- RTL: symmetric.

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
- Don't hard-code durations or easing curves; use the motion tokens.
- Don't use orange for hover, decoration or non-live status, or for borders other than a selected choice.
- Don't use mono for body text, or put glow or glass on tables, forms or dialog bodies.
- Don't copy landing-page hero treatments, large gradients or marketing spacing.
- Don't add design terms to `GLOSSARY.md` (domain terms only).
