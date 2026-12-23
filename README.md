# Fledge

A birdwatching app for the UK, on the web and Android: find a reserve, tick off what you see there, and get help working out
what you're looking at. Each reserve is a collection to fill.

It's early days. The map, the reserves and their bird lists work, and you can take it on a walk: start a trip, tick off what you
see and hear, add your photos, and watch your collection fill. When you don't know what you're looking at, it narrows it down. The plan is in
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
emulator connected. The map, location, camera and storage are native modules, so a build from before they were added needs making again.

The reserves fill in a few seconds after the API starts, from OpenStreetMap's Overpass server. It refuses some networks: point
the `OverpassUrl` setting at another Overpass server if yours is one.

## Reserves

[Fledge.Domain/Data/reserves.json](Fledge.Domain/Data/reserves.json) is the hand-picked list. To add one, find it on
[openstreetmap.org](https://www.openstreetmap.org), and add its `way/…` or `relation/…` number with the name and county to show.
New ones are imported when the API next starts, and every boundary is refreshed once a month.

## Birds

[Fledge.Domain/Data/species.json](Fledge.Domain/Data/species.json) holds the birds the app knows, with how to spot each one.
Each has its key in [GBIF](https://www.gbif.org)'s taxonomy. A bird marked `sensitive` is left out of the lists from March to
August, to keep its nests safe.

Each reserve's list is made from ten years of GBIF records. In release the API makes them all in the background, which takes about
half an hour the first time, then remakes each one monthly. In debug a list is made the first time its reserve is opened,
which takes about half a minute.

Each bird also has what someone might notice about it (`sizes`, `colours`, `places`, `actions`), which is what "What's that bird?"
filters by. [lookalikes.json](Fledge.Domain/Data/lookalikes.json) has the pairs that are easily mixed up, with the difference to
check first at the top.

[seasonalSets.json](Fledge.Domain/Data/seasonalSets.json) has the birds to find at each time of year.

To add a bird's photo, put a square `<code>.webp` in `fledge.app/assets/birds` and a line in `fledge.app/constants/birdPhotos.ts`.
Only use a photo that's CC0 or CC BY, and pick it by eye.

## Your photos

The API shrinks each photo to two sizes and saves them as files, without where or when they were taken. In Docker they're in
`/app/Photos`, which [docker-compose.example.yml](docker-compose.example.yml) keeps in a folder beside it. **Back that folder up along with
the database.** On your own machine they're in `Fledge.Core/bin`.

Photos are only listed for whoever took them, but anyone with a photo's exact address can open it. The address has a long random key.

## Trips without signal

Reserves often have none, so every tick is saved on the device first and sent when it can be. The app also keeps a copy of the
reserves, every bird's description, your trips, and the bird list of each reserve you've opened. **Open the reserve before you
lose signal**, or you'll have to add birds by name.

That covers Android, and a browser tab that's already open. A web page can't be opened from scratch without a connection, and only shows
the photos it had already loaded. The map itself needs a connection on both.

## Check it

```bash
dotnet test Fledge.sln
```

```bash
cd fledge.app && npm run lint && npx tsc --noEmit && npm test
```

`npm run storybook` shows every component on its own.

## Map credits

Map data and reserve boundaries are © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, under the ODbL.
The map is served by [OpenFreeMap](https://openfreemap.org) in the [OpenMapTiles](https://openmaptiles.org) schema.

## Bird record credits

The bird lists come from records shared through GBIF under CC0 and CC BY 4.0. The app's Credits page names every dataset used.

## Photo credits

- Birds: photos shared on [iNaturalist](https://www.inaturalist.org) under CC0 and CC BY 4.0, cropped. The photographers are named beside each
  photo in the app, on its Credits page and in [birdPhotos.ts](fledge.app/constants/birdPhotos.ts).
- Kingfisher on the sign-in page: [SteveM4560](https://www.inaturalist.org/photos/182911525), CC BY 4.0, cropped.
