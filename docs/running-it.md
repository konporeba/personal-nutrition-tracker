# Running it

[← Back to the README](../README.md)

You need Node.js 22, a [Supabase](https://supabase.com/) project and, for estimates, a key for the [Claude API](https://docs.claude.com/).

## Setting up

**1. Get the code**

```bash
git clone https://github.com/konporeba/personal-nutrition-tracker.git
cd personal-nutrition-tracker
npm install
```

**2. Point it at your project.** The `.env` in the repository belongs to the author's own private project, where you cannot sign in. Replace both values with yours:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

These two are public by design and end up in the app. Never put a secret in this file.

**3. Create the tables.** Apply the files in `supabase/migrations/`, in order:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

**4. Create the owner.** Add one user in the Supabase dashboard, then turn sign-up off. The steps are in [Setting up the owner](../supabase/OWNER_SETUP.md).

> [!IMPORTANT]
> Do not skip turning sign-up off. The rule that protects the photos relies on there being only one user.

**5. Turn on estimates.** The key is kept on the server, not in the app:

```bash
npx supabase secrets set ANTHROPIC_API_KEY=<key>
npx supabase functions deploy estimate
```

Without this step everything else works, and meals can still come from the library.

## Starting

```bash
npx expo start
```

| Press | To open |
| --- | --- |
| `w` | The web version |
| `i` | The iOS simulator |
| `a` | An Android device or emulator |

The phone versions use a development build. Make one first with `npx expo run:ios` or `npx expo run:android`.

The first time, sign in as the owner and choose a PIN. Then fill in the Profile page and log your weight, because the daily targets need both.

## Putting the web version live

`netlify.toml` has everything Netlify needs: the build command, the folder to publish and the headers. To make the same build yourself:

```bash
npx expo export --platform web
```

The result is in `dist/`. On a phone, the site can be added to the home screen and then opens like an app.

## Other commands

| Command | What it does |
| --- | --- |
| `npm run lint` | Checks the code |
| `npm run smoke` | Checks the database, signed in as the owner |
| `npm run smoke:estimate` | Checks the estimate function, with real calls to Claude |
| `npm run parity` | Checks that two signed-in devices see the same data |

The last three need `OWNER_EMAIL` and `OWNER_PASSWORD` in `.env.local`, which Git ignores. They write to the project in `.env`. There is a `smoke:` command for most features; `package.json` has the list.
