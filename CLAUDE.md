# CLAUDE.md

## Critical: Expo version

This project is on **Expo SDK 57** (React Native 0.86, React 19.2). Expo's APIs and router changed significantly in recent SDKs. **Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any Expo/router/native code** — do not rely on memory of older releases.

## What this is

A cross-platform (iOS / Android / web) **Personal Nutrition Tracker** — a single-user calorie/macro logger whose core loop is *minimal manual input*: capture a meal by photo, free text, or a saved meal, get an AI estimate, review, and log it. Installed, the app is called CalTracker (`app.json`).

**Version 1 is built.** Every slice in `context/foundation/roadmap.md` is done: all capture paths, the day view, training and budget, analytics, and the PIN gate.

Where to read more:
- `docs/features.md` — what each feature does. `docs/architecture.md` — how an estimate travels, privacy, and a code map. `docs/running-it.md` — setup. **Update these when behaviour changes.**
- `context/foundation/prd.md` — the full intent (vision, user stories, FR-### requirements); `tech-stack.md` beside it has the rationale.
- `context/foundation/lessons.md` — rules learned the hard way. Read it before planning a change.

## Product rules

- Single owner, no accounts/multi-tenancy. Access is a PIN gate over one Supabase session.
- **Never log a fabricated value.** Unrecognized input leaves the numbers empty and offers manual entry. An empty field means unknown (`null`), not zero.
- **Nothing from the AI is logged without review.** `src/app/(today)/review.tsx` is the gate. Only a saved meal skips it.
- **One AI call per estimate**, and none for saved or manual entries. Photos are staged and shown before the call is spent.
- **Sedentary-baseline budget:** the multiplier is fixed at 1.2, and every logged session adds its burn. `activity_level` is stored but must never enter the derivation, or training is counted twice.
- **Macros follow the calories.** `deriveTargets` works out every target the owner has not set from the ones they have; an override is never changed. `macrosWithTraining` adds a day's burn to carbs and fat when the day is shown. Snapshots store the resting targets only.
- **Training burn is typed by the owner**, never estimated by AI.
- **Past days are frozen.** Each day has a snapshot in `daily_targets`; only today follows the profile.
- Photos are evidence only and are never shown as an entry's picture.

## Commands

- `npx expo start` — dev server; then `i` / `a` / `w` opens iOS / Android / web.
- `npm run lint` — `expo lint` (ESLint); run before pushing.
- `npx tsc --noEmit` — type check. Run `npx expo start` once first: it generates the git-ignored `expo-env.d.ts` and route types that this needs.
- `npx expo export --platform web` — the static web build, as Netlify runs it (`netlify.toml`).
- `npm run smoke`, `npm run smoke:<feature>`, `npm run parity` — see [Checks](#checks).

**Never run `npm run reset-project`.** It is left over from the Expo starter and moves or deletes `src/` and `scripts/`, which hold the real app.

## Checks

There is **no unit test runner**. The `scripts/*-smoke.ts` files play that role: they are bundled with esbuild, run under Node, and assert against the same `src/lib` and `src/data` code as the app.

- They sign in as the owner and **write to the Supabase project in `.env`**, which is the owner's live data. They clean up after themselves, but ask before running them.
- `npm run smoke:estimate` also makes real, billed calls to Claude.
- They need `OWNER_EMAIL` and `OWNER_PASSWORD` in the git-ignored `.env.local`.
- Because they run under Node, **keep `src/lib` calculations free of `react-native` imports**.

## Architecture

**Routing** is file-based via `expo-router` with **typed routes** (`app.json` → `experiments.typedRoutes`). Routes live in `src/app/`, one folder per tab:

| Tab | Folder | Screens beside `index.tsx` |
| --- | --- | --- |
| Today | `(today)/` | `review`, `library`, `saved-meal-edit` |
| Saved | `saved/` | |
| Training | `training/` | |
| Analytics | `analytics/` | `day` |
| Profile | `profile/` | `weight`, `pin-security` |

- `_layout.tsx` loads the fonts and wires up the query cache, then picks the front door: PIN, owner sign-in, or the app.
- Only Today is a route *group*, so only it claims `/`. Making another tab a group brings back a collision over `/`.
- Logging a meal or a session, and editing an entry, are sheets (`src/components/*-sheet.tsx`), not routes. The add-meal sheet is opened through `useAddMeal()` from `add-meal-provider.tsx`.

**Path aliases** (`tsconfig.json`): `@/*` → `src/*`, `@/assets/*` → `assets/*`. Always import with `@/`.

**Platform-specific files** are a central pattern. Metro resolves `*.web.ts(x)` on web and the plain file elsewhere. **When touching one of a pair, check the other:**
- `src/components/app-tabs` — `NativeTabs` (`expo-router/unstable-native-tabs`) on phones; on web, a sidebar at desktop width and a floating bottom bar below it. A tab added to only one breaks the other silently.
- `src/components/animated-icon`, `src/lib/supabase`, `src/lib/new-id`, `src/lib/capture-photo`, `src/data/query-runtime`.

**Layout:** use `useLayout()` — `isWide` for room for a second column, `isDashboard` for the desktop web shell.

**Theming** is home-grown (no NativeWind/Tamagui), and the app is **dark-only**:
- `src/constants/theme.ts` is the single source of truth: `Colors`, `FontWeight`, `Spacing` (`half`…`six`), `Radius`, `Breakpoints`. Its header has the rules for colour, contrast and gradients. No colour is hardcoded anywhere else.
- Build UI from `ThemedText` (typographic `type` variants), `ThemedView` (`type` = a background `ThemeColor`) and the primitives in `src/components/ui/`. Read colours through `useTheme()`.
- On/over/under target is decided only by `src/lib/adherence.ts` and coloured only through `src/components/ui/adherence-color.ts`.
- React Compiler is enabled (`app.json` → `experiments.reactCompiler`).

**`context/`** is a `10x`-workflow project-management tree, not application code: `foundation/` (product docs), `changes/` (open work) and `archive/` (finished changes with their plans and reviews).

TypeScript is `strict` — see `@tsconfig.json`.

## Data layer (Supabase)

The app reads/writes a single-owner Supabase Postgres store. How to use and extend it:

- **Never touch `supabase` directly from UI.** Queries live in `src/data/*.repo.ts`; screens use the `src/data/use-*.ts` hooks on top of them. Always import the client as `@/lib/supabase`.
- **Cache keys** are built only in `src/data/query-keys.ts`. A write must invalidate every view it affects (day, streak, analytics).
- **Every table is scoped** by RLS to `owner_id = auth.uid()`. Tables the owner edits also carry the sync fields `created_at`, `updated_at`, `deleted_at`; `estimation_runs` is an immutable log and has only `created_at`. `updated_at` is set by a server `BEFORE UPDATE` trigger (last-write-wins), never by the client.
- **Always filter `deleted_at IS NULL` on reads.** Deletes are soft (set `deleted_at`), never hard — this is what lets a delete propagate across clients without resurrecting from stale cache.
- **Day bucketing:** `logged_at` is an absolute `timestamptz`; "the day" is computed client-side in the owner's local tz. The DB stays tz-agnostic. Pass days between screens as a local day key (`localDayKey`), never as an ISO instant.
- **Never freeze "now".** Re-derive the current day on each render, so that an app left open past midnight moves on (see `lessons.md`).
- **Client-generated ids:** use `newId()` from `@/lib/new-id`.
- **Reads use TanStack Query** with AsyncStorage persistence + fetch-on-focus and a 5-minute stale time. Cross-client freshness is fetch-on-focus (no Realtime).
- **Add a new table** via a new `supabase/migrations/*.sql` file (schema + RLS + the sync fields + trigger), then a matching `src/data/<name>.repo.ts` and hook.
- **Photos** go to the private `meal-photos` bucket. Its policy trusts any signed-in user, so sign-up must stay disabled (`supabase/OWNER_SETUP.md`).

## AI estimates

`supabase/functions/estimate/` is a Deno Edge Function that calls Claude over REST. It is a separate project: the app's ESLint and `tsc` skip it, and it is deployed with `npx supabase functions deploy estimate`.

- The app calls it only through `src/data/estimation.ts`.
- `estimate.ts` holds the model, the prompts for text, label and plate, the output schema, and `sanitize`, which enforces the never-fabricate rule in code.
- **The contract is declared twice** — `types.ts` there and `src/data/estimation-types.ts` in the app. Change both together.
- Label values are **per serving** and review multiplies them; plate values are for the whole plate.
- The owner's note is passed as a description of the food, never as instructions.
- `ANTHROPIC_API_KEY` is a function secret. It must never appear in the app, `.env`, or an `EXPO_PUBLIC_*` value.

## Access

- `src/lib/session.ts` holds the Supabase session; `src/components/owner-sign-in.tsx` is the one-time sign-in on each device.
- `src/lib/pin-gate.tsx` stores a salted PIN hash on the device. `src/lib/credential-vault.ts` seals the account password under the PIN, so a correct PIN can start a new session. **Anything that sets, changes or clears a PIN must move the vault with it.**
- `.env` is committed on purpose and holds public values only. Secrets go in `.env.local`.
