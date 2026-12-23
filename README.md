# Fledge

A birdwatching app for the UK, on the web and Android: find a reserve, tick off what you see there, and get help working out
what you're looking at. Each reserve is a collection to fill.

It's early days. Accounts, themes and navigation work; the map and reserves are next. The plan is in
[docs/BRIEF.md](docs/BRIEF.md) and how the code is written is in [CLAUDE.md](CLAUDE.md).

## Run it

You need the .NET 11 SDK, Node 26 and Docker (the API starts its own throwaway Postgres in debug, so data is lost when it stops).

```bash
dotnet run --project Fledge.Core
```

The API is on http://localhost:5080, with Swagger at `/swagger`. In another terminal:

```bash
cd fledge.app && npm install && npm run web
```

Open http://localhost:8081 and create an account. The first one is the admin. For Android, use `npm run android` with a phone or
emulator connected.

## Check it

```bash
dotnet test Fledge.sln
```

```bash
cd fledge.app && npm run lint && npx tsc --noEmit && npm test
```

`npm run storybook` shows every component on its own.

## Photo credits

- Kingfisher on the sign-in page: [SteveM4560](https://www.inaturalist.org/photos/182911525), CC BY 4.0, cropped.
