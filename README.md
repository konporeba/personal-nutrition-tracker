<div align="center">

<img src="public/icon-512.png" width="88" alt="">

# Personal Nutrition Tracker

**Say what you ate, or take a picture of it. The calories and macros fill themselves in, and nothing is logged until you agree.**

Meals, training, body weight and a daily calorie budget in one app.<br>
On iPhone, Android and the web, in sync between your devices.

[All features](docs/features.md) · [How it is built](docs/architecture.md) · [Running it](docs/running-it.md) · [Roadmap](context/foundation/roadmap.md)

</div>

![Today: 975 kcal left in the ring, protein, carbs and fat below it, and the day's meals from breakfast to supper](docs/images/today.webp)

<sub>The pictures show the real app with a made-up person, made-up meals and example estimates.</sub>

## Why it exists

Most food diaries die of paperwork: search a database, pick the right variant, type the grams, repeat for every ingredient. After a few days you stop, and a diary with gaps tells you nothing.

So this one is built around a single idea: **as little typing as possible.** A rough number every day beats an exact number twice a week.

## A meal in three steps

| 1. Choose a way | 2. Say it your way | 3. Check, then log |
| :---: | :---: | :---: |
| <img src="docs/images/phone-choose.webp" width="240" alt="Four ways to log a meal: describe it, photograph a plate, scan a label, or pick a saved meal"> | <img src="docs/images/phone-describe.webp" width="240" alt="A meal typed as a sentence: two slices of margherita pizza and a side salad"> | <img src="docs/images/phone-review.webp" width="240" alt="The estimate, with every number open for editing"> |

Had it before? Tap a saved meal and it is logged, with no AI and no review.

## What makes it different

### 🤝 It estimates, you decide

Every number from the AI is marked "Estimated", comes with how sure it is and what it assumed, and can be changed. When it does not recognise a food, it leaves the numbers blank instead of making them up. [More](docs/features.md#check-the-estimate)

### 🏃 Training earns calories back

Your budget starts from a day without exercise. Each session you log adds what it burned: 2,075 base − 1,520 eaten + 420 from a run = **975 left**. Nothing is counted twice. [More](docs/features.md#the-daily-budget)

### 📈 It shows whether it is working

Calories in, calories out, the balance against your budget, and your weight against your goal, over 7 or 30 days. Tap a day to open it. [More](docs/features.md#trends)

![Analytics for 30 days: intake, expenditure, net against the budget with the on-target band shaded, and weight against the goal](docs/images/analytics.webp)

### 📱 Made for the phone, at home on a computer

| Today | Label scan | Training |
| :---: | :---: | :---: |
| <img src="docs/images/phone-today.webp" width="240" alt="Today on a phone"> | <img src="docs/images/phone-label.webp" width="240" alt="A photographed nutrition label with the note &quot;Had two servings&quot;"> | <img src="docs/images/phone-training.webp" width="240" alt="Training sessions with the calories each one burned"> |

## Under the hood

```mermaid
flowchart LR
  you([You]) --> app[App<br>phone and web]
  app -->|text or photo| fn[Estimate<br>function]
  fn --> claude[Claude]
  claude --> fn
  fn -->|estimate| review{{You review}}
  review -->|log it| db[(Supabase)]
  db <-->|sync| app
```

| Part | Built with |
| --- | --- |
| App for iPhone, Android and web, from one codebase | [Expo](https://expo.dev/), [React Native](https://reactnative.dev/) and TypeScript |
| Reading, caching and refreshing data | [TanStack Query](https://tanstack.com/query) |
| Database, photos and sign-in | [Supabase](https://supabase.com/), with row-level security |
| Estimates from text and photos | [Claude](https://www.anthropic.com/) by Anthropic, called from a Supabase Edge Function |
| Web hosting | [Netlify](https://www.netlify.com/) |

The AI key stays on the server and never reaches the app. [How it is built](docs/architecture.md) has the details, and shows where everything is.

## Your data

- **One owner.** There is no sign-up and nothing to share. Each device opens with a six-digit PIN.
- **Photos are evidence, not decoration.** They are kept in private storage and never shown in the log.
- **Only what you send is sent.** Claude gets the text, photo and note of the meal you ask about, not your weight, profile or history.

## Try it

Needs Node.js 22 and a Supabase project of your own.

```bash
npm install
npx expo start
```

Then press `w` for the web, `i` for iOS or `a` for Android. [Running it](docs/running-it.md) covers the database, the owner account and the AI key, which are needed first.

## Status

Version 1 is complete: every step on the [roadmap](context/foundation/roadmap.md) is built. It is a personal tool for one person, and its numbers are estimates, not medical advice.

The [product requirements](context/foundation/prd.md) and a plan for each change are in [`context/`](context/).

## Licence

MIT, see [LICENSE](LICENSE), which also holds the notice of the Expo starter template.
