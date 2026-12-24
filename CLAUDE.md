# Fledge: project conventions

Fledge is a gamified birdwatching app for the UK: a map of reserves, a collection to fill at each one, and help identifying
what's out there. One API and one Expo codebase for the web and Android.

**`docs/BRIEF.md` is the product plan** (scope, game rules, design, data sources, build order). This file is how the code is
written.

It follows the same architecture as Ben's Rabbithole. The repo is **public**: no secrets, private addresses or personal details
in code, docs or commits.

Core principles:
- **Small components.** One responsibility per class, component or file.
- **Everything through DI.** Every service and helper has an interface and is injected. No statics with state.
- **Tests for every service**, against a real database.
- **Vertical slices.** Build one feature end to end (API, then app on web and Android) and get it running before the next.

## Layout

```
Fledge.sln
├── Fledge.Core/       ASP.NET Core host: Controllers, Extensions (results, and what Program.cs sets up), Program.cs. Thin
├── Fledge.Domain/     Everything else
│   ├── Database/      Context, Models, Migrations
│   ├── Data/          soundModel.json, and Starter/ with the lists a new database is filled from
│   ├── DTOs/<Feature>/Requests | Responses
│   ├── Enums/
│   ├── Helpers/<Area>/          with Interfaces/Helpers/<Area>/
│   ├── Results/Result.cs
│   └── Services/<Feature>/      with Interfaces/Api/<Feature>/
├── Fledge.Tests/      Infrastructure, Helpers/<Area>, Services/<Feature>
└── fledge.app/        Expo Router app
    ├── app/           Routes: (auth), (tabs), (stack). They fetch and arrange; components render
    ├── components/<feature>/    each with <Component>.stories.tsx beside it
    ├── constants/theme.ts       the only file with colours in it
    ├── context/                 auth, theme, trips
    ├── helpers/api | auth | game | geo | photos | sounds | storage | trips | ui
    ├── hooks/game | sounds | trips | ui
    ├── interfaces/api/<feature>/   mirror the API's DTOs
    ├── modules/sound-model/     Fledge's own native module, in Kotlin: runs the listening model on Android
    ├── public/sound-engine/     the same for browsers, plus the microphone. Plain JavaScript, because Metro doesn't bundle it
    └── styles/<feature>Styles.ts   StyleSheet factories
```

## Backend

- Block-scoped namespaces matching the folder, primary constructors, one public type per file, `using`s sorted alphabetically
  with System last. `dotnet format` decides the rest.
- Controllers: `[Route("api/[controller]/[action]")] [ApiController] [Authorize]`, one line into the service, then
  `result.ToActionResult()`. No logic.
- **Expected failures are `Result`s, not exceptions** (`Result.Fail`, `NotFoundFail`, `ConflictFail`, `UnauthorizedFail`). The
  error text is always safe to show. Broken invariants still throw and become a plain 500.
- EF Core on Postgres with lazy-loading proxies (`virtual` navigations) and data annotations. Read into DTOs with `Select`; use
  `ExecuteUpdateAsync` / `ExecuteDeleteAsync` for bulk changes. Times are UTC.
- **Never hand-write a migration.** Make them with `dotnet ef`; it runs `Program.cs`, so use Release with placeholder settings:

  ```bash
  FledgeConnString="Host=x;Database=x" JwtKey=design-time-only-0123456789abcdef dotnet ef migrations add <Name> --project Fledge.Domain --startup-project Fledge.Core --configuration Release -o Database/Migrations
  ```
- Settings: only the connection string, the JWT values and `SeqUrl` are environment variables. Everything else is a row in
  `EnvironmentalSettings`, named in `EnvironmentalSettingEnum` and read through `IEnvironmentalSettingHelper`.
- Hangfire runs the jobs. Recurring ones are set up in `HangfireJobSetup` and only run in Release. One that takes more than a few minutes
  runs through `IDatabaseLockHelper`, so two never overlap.
- Places are PostGIS geometry (SRID 4326, longitude first) through NetTopologySuite. Every database image is `postgis/postgis`.
- **Reserves, birds, lookalikes and seasonal sets live in the database.** `Data/Starter/*.json` only fills it: each line is copied in once,
  ever, and noted in `StarterItems`, so what's changed or removed since stays that way. New things go in the JSON. To change something
  that's already out there, write a migration or change it in the database, as editing its line does nothing.
- **Reserves** have a boundary from OpenStreetMap, through the Overpass server in the `OverpassUrl` setting, or a circle when there's no
  `OsmReference`. Get references from OpenStreetMap; never guess one. Only the admin can add, change or remove them
  (`ReserveEditService`).
- **Birds** are keyed to GBIF's taxonomy. `BirdListImportService` makes each reserve's list from GBIF's
  counts per species and month; `BirdListHelper` holds the rules (regulars, monthly frequency, what's hidden while breeding).
  Only CC0 and CC BY records. The numbers are how often a bird is reported compared with that month's most reported one: say
  "likely", never "% of visits".
- **Working out a bird** uses what `Species` has on each bird (sizes, colours, places, actions) and `Lookalikes`. Both go to the app with
  the birds, so filtering works with no signal. List what's true of either sex at any time of year: leaving a bird out is worse than
  leaving one in.
- **Trips are saved whole.** The device makes a trip's id and `SaveTrip` takes all of it, so sending one twice does no harm. The
  latest `ChangedAt` wins, and the answer is the trip as it's now stored. A 409 is only for a trip that's being saved twice at once: any other
  database error stays a 500, so it's logged.
- **Photos** are files on disk (`IPhotoFileHelper`), two sizes each, with only their details in the database. `PhotoResizeHelper` always
  re-encodes what it's sent, so nothing about the camera or the place is kept. `GetPhoto` needs no sign-in because an image tag can't
  send a token: the photo's random `Key` is the secret, so never log it or show it to anyone else.
- **The listening model** is a file beside the API (`Sounds/model.onnx`), fetched and checked by `Dockerfile.api`. `Data/soundModel.json` maps
  our birds to places in its answer, so a new model needs a new map, a new `version` and a new checksum. Only its credit may name BirdNET.
- **Photo suggestions** go through `IClaudeClient`. `BirdSuggestionService` sends the photo and the reserve's shortlist, and nothing about
  the person or the place. Take only birds from that shortlist out of the answer: a model can make things up.
- Logs: `Log.Information($"[Area] What happened")`. Never log a password, email address or token.

### Sign-in

A one-hour JWT and a 30-day refresh token that's replaced each time it's used. The web gets both as HttpOnly cookies
(`RefreshToken`); Android gets them in the body when `isMobile` is true, keeps them in secure storage and sends a bearer token
(`RefreshAppToken`). The first account created is the admin.

Only a hash of each refresh token is stored. Using one ends those before it, but it keeps working itself until its replacement is used, because
the answer can be lost on a weak signal. In the app, only a 401 ends a session: no answer or a server error never signs anyone out.

### Tests

NUnit, Moq and Testcontainers. Service tests extend `DatabaseIntegrationTestBase`, which gives each test a freshly migrated
database. Never mock the database. Mocks come from `MockFactory`, rows from `TestDatabaseSeedHelper`. Name them
`Method_Scenario_ExpectedResult`, and cover the failures as well as the happy path.

## App

- Strict TypeScript, single quotes, no semicolons, braces on every `if`. Props are `<Component>Props`; parameters in a callback's
  type start with `_`.
- **Styles:** `makeXStyles(theme)` factories in `styles/`, used through `useThemedStyles`. No colours outside
  `constants/theme.ts`, and no UI kit.
- **Layout** follows window width through `useResponsive`, never the platform. A narrow browser gets the phone layout.
- **Platform code** goes behind a helper with `.native.ts` and `.web.ts` files (or `native/` and `web/` folders). No `Platform.OS`
  in screens or components.
- **API calls** go through `helpers/api/apiClient`, which refreshes the session once on a 401. Queries are defined in
  `helpers/api/queryHelper.ts` with keys from the `QueryKeys` enum.
- **Trips work with no signal.** Every change goes through `useTrips` (`context/tripContext`), which saves it on the device before
  sending it. The rules are plain functions in `helpers/trips`, with unit tests: `tripChanges` makes a changed trip, `deviceTrips`
  is what's waiting, `tripSender` sends it. Never write to the trips query from a screen, and never save over trips that couldn't
  be read. Photos wait in the same place, with their files in `helpers/photos`, and go after the trip they belong to.
- **The game** (`helpers/game`, `components/game`) is worked out from the trips too: badges, rarity, seasonal sets, what one find did
  (`measureFind`) and what a trip did (`summariseTrip`). `useCollected` gives them what they need. Don't store any of it.
- **`found` is the only full-blue page.** Its colours are `eventColours`, and `AppShell` takes a phone's tabs away for it.
- **Working out a bird** is `identify`, `compare` and the bird's page, joined by `useIdentifying`. They take the trip it's for, and the
  unsure sighting if they're going back to one, as route params. With no trip they only look things up.
- **Identify and Listen are tabs** that follow the open trip, or cover the whole UK without one. `/identify/[reserve]` and
  `/listen/[reserve]` are the same pages for one reserve or an earlier trip.
- **Listening** (`helpers/sounds`): `listener` joins the microphone to the model, and the rest are plain functions: `resampler`,
  `soundWindows`, `soundPicture` and `heardHelper`, which has the rules for believing a bird was heard. The model and the microphone
  each have a native and a web version. Sound never leaves the device and is never written down.
- **Suggestions never choose.** Whether it's from a photo, a sound or their answers, they pick the bird.
- **Collections are worked out on the device** from the trips (`collectionHelper`), so they're right with no signal too. So are the
  stats (`statsHelper`), where a count is what they logged: the same bird on two trips is two.
- **Queries a trip needs are kept on the device** (`queryPersistence`). Add a key there only if it's useful on a reserve, and change
  the `buster` when a kept answer's shape changes. Show an error only when there's no data: old data is still useful.
- **Pages aren't split up** (`asyncRoutes` is off), because a page that hasn't loaded yet can't be opened with no signal.
- **The map** is MapLibre: `components/map/MapCanvas` and `MapMarker` each have a `.web.tsx`, a `.native.tsx` and a `.d.ts` with the
  shared props. Everything above them is the same on both. A marker that can be pressed needs `onPress` on the `MapMarker` as well as
  on what's inside it: Android's map keeps touches from the inside. Its colours are in `theme.ts` and its layers in `helpers/ui/mapStyle.ts`.
- **Bird photos** ship with the app: `assets/birds/<code>.webp` and its credit in `constants/birdPhotos.ts`. CC0 or CC BY only, and the
  credit shows wherever the photo is large.
- **Their own photos** are shown with `OwnImage`, which tries again when the signal's back. They replace the app's photo on cards, but never
  where someone's working out what a bird is.
- **Accessibility:** use `role` and `aria-*`. A state never differs by colour alone. Text is 13 px at the smallest, and anything
  you tap is at least 44 px.
- **Every component has stories**, including dark where the colours change. Each story runs in Chromium as a test, with
  accessibility checks. `components/storyCoverage.test.ts` fails if one is missing.
- Expo packages move together: `npx expo install --fix`, not one at a time.

### Design

The tokens and rules are in the brief. The ring is the motif (solid for seen, dotted for heard, orange for photographed, dashed
for not found). Page titles sit straight on the pale background: **no solid colour bands across the top of pages**.

## Done means

1. `dotnet format Fledge.sln --verify-no-changes`, `dotnet build` with no warnings, `dotnet test`
2. In `fledge.app`: `npx expo lint -- --max-warnings 0`, `npx tsc --noEmit`, `npm test`, `npx expo export -p web`
3. The feature tried in a browser at phone and desktop widths, in light and dark, and on Android

Commits are authored by Ben, with Claude as co-author.
