# How it is built

[← Back to the README](../README.md)

One Expo app for iPhone, Android and the web. It keeps its data in Supabase and gets its estimates from Claude through one small server function.

## From a photo to the log

```mermaid
sequenceDiagram
  actor You
  participant App
  participant Fn as Estimate function
  participant Claude
  participant DB as Supabase
  You->>App: Text, or a photo with a note
  App->>Fn: The input, with the owner's session
  Fn->>Claude: Input and rules
  Claude-->>Fn: A structured estimate
  Fn->>Fn: Check the numbers
  Fn->>DB: Record the run
  Fn-->>App: The estimate
  You->>App: Edit and press Log it
  App->>DB: The meal
```

## Rules to keep

- **Never invent a value.** Claude is told to leave out what it does not recognise. The function then checks: without a usable calorie figure, every number is emptied.
- **Nothing is logged without a review.** The only exception is a saved meal, which you reviewed when you saved it.
- **One AI call per estimate.** Photos are shown before they are sent, so a blurry one costs nothing.
- **A note describes food.** The text you add to a photo is passed to Claude as a description, not as instructions.
- **The AI key stays on the server.** The app never holds it.
- **Rest and training stay apart.** The budget assumes a day without exercise, and training is added to it: to the calories in `day-ledger.ts`, to carbs and fat in `training-targets.ts`. The activity level is saved but not used in the sum.
- **Past days are frozen.** Each day keeps a snapshot of its targets. Only today follows the profile.
- **Deleting is soft.** A deleted row gets a date in `deleted_at`, so that the other devices see it go. Every read has to leave such rows out.
- **Screens do not talk to Supabase.** They go through `src/data/`, where the queries are.
- **Days are local.** Times are stored in UTC, and the device decides which day they belong to.

## Privacy

- **Rows** can be read and written only by their owner, through row-level security. The Supabase address and public key in the app are not secrets.
- **Photos** go to a private bucket. Its rule trusts any signed-in user, which is safe only while sign-up is turned off. [Setting up the owner](../supabase/OWNER_SETUP.md) says how.
- **The PIN** is stored as a salted hash, on the device only. It also seals the password of the account, so that six digits are enough when a session runs out. Someone who can read the storage of the device could try every PIN, so treat it as a convenience and not as strong encryption.
- **The website** asks search engines not to list it, and cannot be put in a frame.

## Sync

There is no live connection. The app keeps a copy of what it has read, and when you come back to it, anything older than five minutes is fetched again. When two devices change the same meal, the last change wins.

## Where things are

| Part | Where |
| --- | --- |
| Screens, one file for each address | `src/app/` |
| Parts of the screens | `src/components/`, with the basic ones in `ui/` |
| Colours, type and spacing | `src/constants/theme.ts` |
| Queries, and the hooks that screens use | `src/data/` |
| The sums: targets, budget, streak, averages | `src/lib/` |
| PIN and sign-in | `src/lib/pin-gate.tsx`, `credential-vault.ts`, `session.ts` |
| Taking and shrinking a photo | `src/hooks/use-capture-flow.ts`, `src/lib/capture-photo.ts` |
| Icons for food and training | `src/lib/food-emoji.ts`, `training-emoji.ts` |
| The estimate: rules, model and checks | `supabase/functions/estimate/` |
| Tables and access rules | `supabase/migrations/` |
| Checks against a real Supabase project | `scripts/` |
| Requirements, roadmap and the plan of each change | `context/` |

Files that end in `.web.ts` or `.web.tsx` are used on the web, and the ones beside them on phones. The navigation is one of these pairs, so change both.
