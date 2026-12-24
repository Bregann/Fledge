<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.png" />
    <img src="docs/images/banner-light.png" alt="Fledge" width="300" />
  </picture>
</p>

<p align="center">
  A birdwatching app for the UK, on the web and Android.
</p>

Find a reserve, tick off what you see there, and get help working out what you're looking at. Each reserve is a collection to fill.

The plan is in [docs/BRIEF.md](docs/BRIEF.md) and how the code is written is in [CLAUDE.md](CLAUDE.md).

![The map on desktop, with Sculthorpe Moor open](docs/screenshots/desktop-map.webp)

<p align="center">
  <img src="docs/screenshots/phone-map-reserve.webp" alt="A reserve on the map, on a phone" width="190" />
  <img src="docs/screenshots/phone-trip.webp" alt="Ticking off birds on a trip" width="190" />
  <img src="docs/screenshots/phone-collection.webp" alt="Every bird you've found" width="190" />
  <img src="docs/screenshots/phone-sets.webp" alt="Seasonal sets" width="190" />
</p>

## Features

### Out at a reserve

- **Map:** 523 UK reserves, with your progress on each pin. Filter by the ones you've started, not visited, or can reach within 25 miles.
- **Likely now:** what people find at each reserve in any month, made from ten years of records.
- **Trips:** start one, then tick off what you see and hear. It works without signal and sends everything later.
- **Photos:** add your own to a bird you've found.

### Working out what it was

- **By what you noticed:** where it was, how big, its colours and what it was doing.
- **By its song or call:** listens on the device itself, and the sound never leaves it.
- **From a photo:** suggestions from Claude, if you turn it on.
- **Easily mixed up:** 166 pairs of similar birds, with the difference to check first.

| What did you see? | Easily mixed up |
|---|---|
| ![What did you see? on desktop](docs/screenshots/desktop-identify.webp) | ![Marsh tit or willow tit? on desktop](docs/screenshots/desktop-compare.webp) |

### Filling your collection

- **A collection for each reserve,** with bronze, silver and gold badges.
- **Three kinds of find:** heard, seen and photographed. A photo is a bonus, never needed.
- **Seasonal sets,** such as winter wildfowl and spring arrivals, at any reserve.
- **Nesting birds are kept safe:** sensitive ones are left off the lists from March to August.

| After a trip | Your photos |
|---|---|
| ![A trip's summary on desktop](docs/screenshots/desktop-summary.webp) | ![Your photos on desktop](docs/screenshots/desktop-photos.webp) |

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
emulator connected. The map, location, camera, microphone, storage and the listening model all use native code, so a build from before
they were added needs making again.

The reserves fill in a few seconds after the API starts, from OpenStreetMap's Overpass server. It refuses some networks: point
the `OverpassUrl` setting at another Overpass server if yours is one.

## Deploy it

Pushing to `main` builds both images on GitHub's runners and publishes them as `ghcr.io/bregann/fledgeapi:latest` and
`ghcr.io/bregann/fledgeweb:latest` (the Actions tab also has a Run workflow button).
[docker-compose.example.yml](docker-compose.example.yml) shows how to run them.

The web container passes the app's requests on to the API, at its `API_BASE_URL`. That can be an address on the Docker network, such as
`http://fledgeapi:8080`. The Android app calls the API itself, so the API needs a public address too if you use that.

### Android

**Release Android** on the Actions tab (Run workflow) builds a signed app bundle on a self-hosted Windows runner with
the Android SDK, and uploads it to the Google Play track you pick.
Moving it on to production is done in Play Console.

The Android app has the API's address baked in, from the `API_BASE_URL` repository variable (Settings, then Secrets and variables, then
Actions, then Variables). The workflow also needs these repository secrets:

| Secret | What it is |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | The upload keystore, as base64 |
| `ANDROID_KEYSTORE_PASSWORD` | The keystore's password |
| `ANDROID_KEY_ALIAS` | The key's name in the keystore |
| `ANDROID_KEY_PASSWORD` | The key's password |
| `PLAY_SERVICE_ACCOUNT_JSON` | The key of a Google Cloud service account that Play Console lets release the app. Not needed for the first upload |

Google Play doesn't take an app's first bundle from a workflow. Tick **First upload** for that one, then download the bundle from the run
and upload it in Play Console yourself.

## Accounts

Anyone who can reach your server can make an account. To stop that, add an `AllowSignUps` row set to `false` to the
`EnvironmentalSettings` table and restart the API. The first account can always be made.

People can delete their account on its page in the app, which deletes their trips and photos too. There's no way to reset a forgotten
password yet, because Fledge doesn't send email.

## Reserves

Fledge starts with 523 reserves. If one's missing, the admin can add it in the app, from the end of the list on the map or the account
page: point at it on the map, then pick its outline from what OpenStreetMap has there, or use a circle. The admin can also change a
reserve's details or remove it. One that someone has been to can't be removed, as their trips need it.

Reserves live in the database. Boundaries from OpenStreetMap are refreshed once a month.

## The starter lists

The files in [Fledge.Domain/Data/Starter](Fledge.Domain/Data/Starter) fill a new database with reserves, birds, lookalikes and
seasonal sets. When the API starts, it copies in any line it hasn't copied before, and never looks at that line again. So:

- **To give every Fledge something new,** add a line to a file.
- **To change something a Fledge already has,** change it in its database. Changing its line does nothing there.

A line in [reserves.json](Fledge.Domain/Data/Starter/reserves.json) has either a `way/…` or `relation/…` number from
[openstreetmap.org](https://www.openstreetmap.org), or a place and a radius if nobody has drawn the reserve there yet.

## Birds

[species.json](Fledge.Domain/Data/Starter/species.json) holds the birds the app starts with, with how to spot each one.
Each has its key in [GBIF](https://www.gbif.org)'s taxonomy. Two also have a `gbifGenusKey`, because GBIF files many of their
records under the genus alone. A bird marked `sensitive` is left out of the lists from March to August, to keep its nests safe.

Each reserve's list is made from ten years of GBIF records. In release the API makes them all in the background, which takes over
two hours the first time, then remakes each one monthly. In debug a list is made the first time its reserve is opened,
which takes about half a minute.

Each bird also has what someone might notice about it (`sizes`, `colours`, `places`, `actions`), which is what "What's that bird?"
filters by. [lookalikes.json](Fledge.Domain/Data/Starter/lookalikes.json) has the pairs that are easily mixed up, with the difference to
check first at the top.

[seasonalSets.json](Fledge.Domain/Data/Starter/seasonalSets.json) has the birds to find at each time of year.

To add a bird's photo, put a square `<code>.webp` in `fledge.app/assets/birds` and a line in `fledge.app/constants/birdPhotos.ts`.
Only use a photo that's CC0 or CC BY, and pick it by eye.

## Your photos

The API shrinks each photo to two sizes and saves them as files, without where or when they were taken. In Docker they're in
`/app/Photos`, which [docker-compose.example.yml](docker-compose.example.yml) keeps in a folder beside it. **Back that folder up along with
the database.** On your own machine they're in `Fledge.Core/bin`.

Each account can keep 2,000 photos.

Photos are only listed for whoever took them, but anyone with a photo's exact address can open it. The address has a long random key.

## Listening

Fledge recognises birds by their sound on the device itself, so it works without signal, and the sound is never kept or sent. The first
time someone listens, the app downloads a 69 MB model from your API. The Docker image has the model in it. To listen on your own machine,
fetch it first (it's too big for this repository), then build the API again:

```bash
curl --create-dirs -o Fledge.Core/Sounds/model.onnx https://media.githubusercontent.com/media/birdnet-team/birdnet-live-app/f5ae29275b89f453c2b265d1c3768703bfc9f700/assets/models/BirdNET%2B_V3.0_Global_10K_FP16_BNL.onnx
```

[soundModel.json](Fledge.Domain/Data/soundModel.json) says which of the model's answers is which of our birds. It knows all of them but the
Balearic shearwater. A bird is only shown once it's been heard twice within ten seconds, and one that isn't usual at the reserve that
month has to sound a lot more like itself.

## Suggestions from a photo

This is off until you add a `ClaudeApiKey` row to the `EnvironmentalSettings` table and restart the API. Make the key in the
[Claude Console](https://platform.claude.com), which needs some credit on it. The API sends Claude the photo and the names of the birds
usual at that reserve that month. It never sends who took it or where. Anthropic says it
[doesn't train on what's sent through its API](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) unless
you agree to it. Each account can ask 30 times an hour.

It asks Claude Haiku 5.5. `ClaudeModel` is optional, and picks another model.

## Project Monitor

Fledge can tell [Project Monitor](https://github.com/Bregann/ProjectMonitor) it's running, once a minute. Copy its key from Project
Monitor's Manage projects page into a `ProjectMonitorApiKey` row in the `EnvironmentalSettings` table, and restart the API. The two
containers need to be on the same Docker network, with Project Monitor's called `ProjectMonitor`.

## Trips without signal

Reserves often have none, so every tick is saved on the device first and sent when it can be. The app also keeps a copy of the
reserves, every bird's description, your trips, and the bird list of each reserve you've opened. **Open the reserve before you
lose signal**, or you'll have to add birds by name.

Listening works too, once its model has been downloaded. Suggestions from a photo need a connection.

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

## Listening credits

Birds are recognised with the BirdNET+ V3.0 model by the BirdNET Team (Lasseck, Eibl, Klinck and Kahl, 2026,
[doi:10.5281/zenodo.24362980](https://doi.org/10.5281/zenodo.24362980)), under the Apache License 2.0. Its licence is in the API's image beside
it. Fledge isn't connected with or endorsed by the BirdNET project. The model runs on [ONNX Runtime](https://onnxruntime.ai) (MIT).

## Photo credits

- Birds: photos shared on [iNaturalist](https://www.inaturalist.org) under CC0 and CC BY 4.0, cropped. The photographers are named beside each
  photo in the app, on its Credits page and in [birdPhotos.ts](fledge.app/constants/birdPhotos.ts).
