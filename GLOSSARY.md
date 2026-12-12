# Glossary

Domain language for the web app. It mirrors the backend's `CONTEXT.md` so both repos use the same words.

**Campaign**: An Advertiser's paid run of one Creative against a Targeting. Created as a draft, then filled in step by step. Only `DRAFT` and `NEEDS_CHANGES` Campaigns are editable.

**Submission**: Handing an editable (`DRAFT` or `NEEDS_CHANGES`), gap-free Campaign to review. It moves the Campaign to `PENDING_REVIEW` and makes it read-only. If something is still missing, the backend refuses it (`CAMPAIGN_INCOMPLETE`) with the full gaps list, which can include one Completeness never reports: a Flight that starts in the past (`flightStartInPast`). Not "publish" or "send".

**Withdraw**: Pulling a `PENDING_REVIEW` Campaign out of the review queue and back to `DRAFT`, so the Advertiser can edit it and submit it again. Offered on the Review step and in the campaigns list row menu. The Campaign keeps its `submittedAt`. Not "cancel", "unsubmit", "recall" or "retract".

**Archive**: The one-way move that puts away a Campaign past the draft stage (any status except `DRAFT` and `ARCHIVED`). An archived Campaign leaves the default campaigns list but can still be found by picking `ARCHIVED` in the status filter, and it offers no further lifecycle moves; there is no unarchive. Drafts are not archived; they are deleted instead. Not "hide", "remove" or "close".

**Flight**: The Campaign's start and end dates, read in the Campaign's time zone.

**Budget**: A stored `totalBudget` and optional `dailyBudget`, each `{amount, currency}`. It enforces nothing. EGP only for now.

**Objective**: What the Campaign is for (a Lookup). The form sends its `code`; the backend returns the code as `objective.id`.

**Targeting**: Who and where a Campaign reaches: time zone, Dayparting, age range, interests, venue types and Zones.

**Dayparting**: Exactly one per Campaign: either a Schedule Preset or a custom window (days 1 to 7, start and end time). The Campaign keeps its own copy of the window, so show that, not the preset.

**Schedule Preset**: A named Dayparting window from the lookups, copied onto the Campaign when chosen.

**Zone**: A saved place in the Advertiser's own library, referenced by id; a Campaign's Targeting includes or excludes it. Either a Point plus `radiusMeters` (50 to 50,000), whose backend `kind` is `CIRCLE` but which the UI calls "Point", or a Polygon: one closed ring of 4 to 500 positions, `kind` `POLYGON`. The `kind` follows the geometry. The web creates and edits Point Zones only; Polygon Zones come from elsewhere and are shown, never drawn. Not "marker", "area" or "region".

**Creative**: The ad file attached to a Campaign. One per Campaign for now. Uploaded in three steps: upload intent, PUT to storage, confirm. Not "media", "asset" or "ad".

**Impression**: One complete play of a Campaign's Creative on a Screen. Not recorded by the backend yet. Not "view" or "play count".

**Impressions by Zone**: A Campaign's Impressions split by the Zones its Targeting includes. Not "reach by district".

**Cars count / Delivery mode**: Collected on the Targeting step but stored only. They enforce nothing.

**Completeness**: The backend's report of which steps are done (`steps`) and what is still `missing`. It drives the tab state and the Review step.

**Lookup**: A backend-managed option list (objectives, presets, interests, venue types, currencies, time zones). Entries are deactivated, never deleted.

**Admin**: Back-office staff. Signs in on their own page, separate from Advertisers, and sees only what their Effective permissions allow. Not "staff user" or "operator".

**Invited Admin**: An Admin who has been invited and has not set a password yet. They already appear in the Admin directory and can be given Roles. `Suspended` wins over `Invited`; the backend sends the result as `state`. Not "pending Admin".

**Super-admin**: An Admin who holds every Permission, with or without Roles. Their Roles are labels only. Nothing in the dashboard makes or unmakes one.

**Role**: A named bundle of Permissions that Admins create, rename and edit at runtime. A label for people, never what the UI decides on.

**Permission**: One granular thing an Admin may do, named by a key such as `lookups:manage`. Keys are never renamed or removed once shipped.

**Effective permissions**: The Permissions an Admin actually holds: the union of their Roles' Permissions, or all of them for a super-admin. The UI shows or hides screens and buttons from these alone, and the backend still enforces each action.

**Advertiser**: The company that buys Campaigns, not a person. Admins review the Advertiser, not its Users. Has its own status: `REGISTERED`, `IN_PROGRESS`, `PENDING_REVIEW`, `NEEDS_CHANGES`, `APPROVED`, `REJECTED` (final), `SUSPENDED`. Only an `APPROVED` Advertiser can create Campaigns and Zones.

**Review**: An Admin's decision on an Advertiser or a Driver in `PENDING_REVIEW` (for a Driver's Documents, see the next entry, which also covers revisions). For an Advertiser: approve, reject, or request changes, where reject and request changes always carry a reason. For a Driver: approve (only once every required Document is approved) or reject, which is final and carries no reason; changes are asked for through a Review of their Documents, below. Suspend and unsuspend are separate levers on an approved Advertiser or Driver. Not "moderation" or "verification".

**Driver**: The person who drives a car carrying a Screen. Has their own status, with the same values as an Advertiser's: `REGISTERED`, `IN_PROGRESS`, `PENDING_REVIEW`, `NEEDS_CHANGES`, `APPROVED`, `REJECTED` (final), `SUSPENDED`.

**Screen**: The display mounted on a Driver's car that plays Creatives; one per car. Online when it has reported in within the last few minutes. Not modelled by the backend yet.

**Document**: One item on a Driver's onboarding checklist: an uploaded file, a filled form or a signature. Required or optional. Not "checklist item".

**Review (of a Driver's Documents)**: One submitted set of an Admin's decisions on a Driver's Documents, each rejection with its Rejection reasons and an optional note. It decides every `PENDING` Document at once, so the Driver sees all of it together; pending Documents wait until the Driver is back in `PENDING_REVIEW`. While the Driver is `PENDING_REVIEW` or `NEEDS_CHANGES`, an Admin may revise a decision by submitting a further Review, as long as the Document still holds the submission that decision was about. Every Review is kept, with who submitted it and when. Any rejection moves the Driver to `NEEDS_CHANGES`. A Review never approves the Driver: that is a separate Admin decision. Until submitted it is a draft held in the dashboard. Not "Document review".

**Rejection reason**: An entry in the Admin-maintained catalog of common reasons for rejecting a Document, with an Arabic and an English label so the Driver reads it in their language. It applies to the document types it names, or to every type if it names none. Retired, never deleted, so past rejections keep it.

**Onboarding**: The Advertiser's path from `REGISTERED` to `APPROVED`: Company details, Contact details and Consent, each saved on its own and in any order. There is no submit step; the Advertiser moves to `PENDING_REVIEW` by itself once the form and Consent are both complete. Not "organisation setup" or "submit for review".

**Company details / Contact details**: The two Onboarding form sections. Company details describe the Advertiser (name, contact email, country, city, telephone, address). Contact details describe the person the Advertiser nominates. The company email is a contact address, never the login email.

**Consent**: An Advertiser's acceptance of the current Advertiser terms version. The version sent is always the one the backend names as current.

**Verification handle**: The token that names which signup attempt an emailed code completes. It is not a credential; the code is the only secret. Replaced on every resend. Not "verification" on its own, which is a Review word to avoid.

**Audit event**: One recorded thing an Admin did, or tried to do: who (the actor, or none when nobody was signed in, as in a failed sign-in or a reset request), what (a stable action key such as `advertiser.suspended`, which the dashboard turns into a title, icon and severity), to what (the target), when, and what changed. It may carry the Admin's reason. Never edited or deleted. Not "activity" or "log entry".

**Audit trail**: Every Audit event, newest first. Admins with `audit:read` browse it in the Audit log, filtered by category and date, and export it as CSV. Not "history" or "activity feed".

**Avoid**: schedule, duration, active hours, area, region, district, asset, media, ad, goal, marker, organisation (use Advertiser), spend (nothing is charged yet; show the Budget).
