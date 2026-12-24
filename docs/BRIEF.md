# Fledge: brief (v0 draft)

"Fledge" is a working title. All eight slices of the build order are built. Data sources were checked on 23 December 2026; see Data.

---

Design canvas (mockups): https://claude.ai/artifact/2YMHo7eCrPJ2yR9GmthGKD

---

## What it is

A birdwatching app that turns reserves into collections. Open the map, pick a reserve, see which birds are likely there this
month, and tick them off as you find them. It helps you work out what you're looking at, because that's the hard part.

**The idea that ties it together:** the reserve's list is both the collection *and* the identification aid. A field guide asks
"which of several hundred birds is this?". Standing at one reserve in one month, the real question is "which of these 50 or so?".

---

## Decisions

| Area | Proposal |
|---|---|
| Area covered | UK first |
| Stack | Rabbithole's: ASP.NET Core API, Postgres, one Expo app for web + Android |
| Conventions | Rabbithole's `CLAUDE.md`, copied and trimmed. `Result` not exceptions, stories for every component, no hex outside `theme.ts` |
| Map | MapLibre + OpenFreeMap, from GeoSlayer. GeoSlayer's is native only, so the web needs `maplibre-gl` behind a `.web.ts` file |
| Geometry | PostGIS + NetTopologySuite, from GeoSlayer |
| Accounts | Own register and sign-in (GeoSlayer has both screens); tokens as in Rabbithole |
| Offline | Needed early: reserves often have poor signal. Trips are saved on the device first and send later. The latest change to a trip wins |

---

## The game

**Each bird at each reserve has a card with four states:** not found (grey photo) → heard → seen → photographed.
Grey photos, not silhouettes: you need to see what a bird looks like in order to go and find it.
A photo upgrades a card; it is never needed to complete a collection.

| Mechanic | How it works |
|---|---|
| Reserve collection | The regulars: the most-recorded birds that together make up 90% of its records. About 55 to 90 birds. This is the 100% target |
| Bonus birds | Rarities sit outside the 100%, so a collection can be finished without luck |
| Seasonal sets | Winter wildfowl, spring arrivals and so on: a reason to go back |
| Life list | Every species, once, with where and when you first saw it |
| Rarity | Set per reserve from how often it's recorded there, so a bird can be common at one and scarce at another |
| Reserve badges | Bronze / silver / gold at 25%, 50% and 75% of the collection found, rounded up |
| Trips | A dated visit to a reserve: birds, counts, photos, notes, and a summary at the end |

How trips work:
- One trip is open at a time. Tapping a bird's plus counts it as seen; one more tap says it was only heard.
- The list to tick is what's usual there that month, likeliest first. Any other bird can be added by name.
- A finished trip can still be changed or deleted, and everything in the collection is worked out from the trips.
- A bird is "new" the first time it's found at that reserve. The best way it's been found is what its card shows.
- A trip left running for over a day ends when its last bird was ticked.

How badges and sets work:
- Nothing is stored: badges, sets and the trip summary are all worked out from the trips, so changing an old trip changes them too.
- A set's birds count when they're found in its months, at any reserve and in any year. Sensitive species are never in one.
- Rarity goes by a bird's best month at the reserve: common, fairly common, scarce or rare there.
- The full-blue page shows when a new bird has been *worked out*, or when a tick earns a badge or finishes a set. Other new birds
  don't stop you, because a first trip would show it twenty times over.

How photos work:
- A photo belongs to a bird on a trip. Adding one ticks the bird, and changes heard to seen.
- Only you see them, and Fledge doesn't keep where they were taken.
- Your latest photo of a bird replaces the app's own on your cards, but not in the lists that help you identify one.

Rules:
- **Honesty-based.** No location checks on ticks. It's your own list.
- **No daily streaks.** They reward opening the app, not going birding.
- **Nothing rewards getting close.** No points for nests, chicks or distance. Disturbing some nesting birds is illegal.
- **Sensitive species** have no location or reserve shown while breeding.

---

## Identification

In build order. Each step is useful without the next.

1. **What's likely here now.** The reserve's birds for this month, most often recorded first. Needs only the data below.
2. **Narrow it down.** Size against a known bird, main colours, where it was (water, reeds, tree, sky), what it was doing.
   Filters the list from step 1, and shows lookalikes side by side with the one difference to check. A bird has to fit every answer,
   and any question can be skipped. The answers for each bird cover both sexes, in summer and winter.
3. **Listen.** BirdNET+ V3.0 recognises birds by sound on the device: 69 MB, downloaded the first time it's used, and it works without
   signal after that. Sound is never kept or sent. The model's weights are Apache 2.0, so credit it, but don't use the BirdNET name as
   branding. Older BirdNET models are non-commercial. The reserve's list takes the place of BirdNET's own location model: a bird that's usual there that
   month needs less convincing. Any bird has to be heard twice, close together. What's added from here counts as heard.
4. **Photo.** The photo goes to Gemini with the names of the birds usual at the reserve that month, and up to three suggestions come
   back with reasons. Nothing is chosen to begin with. Accuracy still needs testing on real, distant, blurry photos.

The app always suggests and you always confirm. "Not sure" is a valid sighting and can be settled later: it's kept on the
trip with what was noticed, or the two birds it was between, and counts for nothing until it has a name.

---

## Data

### Birds per reserve: works

GBIF bird records since 2015, inside a rough rectangle around each reserve (not its true boundary):

| Reserve | Records | Species ever | Regulars (90% of records) | Regulars, December | Regulars, May |
|---|---|---|---|---|---|
| Minsmere | 422,363 | 298 | 89 | 68 | 81 |
| Fairburn Ings | 78,020 | 189 | 70 | 56 | 58 |
| Sandwell Valley | 59,926 | 158 | 56 | 48 | 49 |
| Rye Meads | 56,429 | 166 | 56 | 47 | 50 |

The first 139 reserves were checked over the last ten years, and 133 had over 3,000 records. The quietest use the area about 3
miles around them instead, and say so.

**How likely a bird is** comes from how often it's reported that month compared with the month's most reported bird, which is on
nearly every visit's list. GBIF doesn't say how many visits there were, so the app uses words (very likely, likely, possible,
unlikely) and a bar rather than a percentage.

### Sources

| Need | Use | Notes |
|---|---|---|
| Birds per reserve and month | GBIF | About 98% of the records above are CC BY or CC0; leave out the CC BY-NC ones. Import counts from the search API, not the records themselves: about 14 small requests per reserve, once a month. Bulk downloads need a GBIF account. Credit the datasets |
| Reserve boundaries | OpenStreetMap | Credit required (ODbL). Has many places that aren't birding sites, so start from a hand-picked list. Some reserves aren't drawn at all: those get a circle |
| Species photos | iNaturalist, CC0 and CC BY only | Over 20,000 such robin observations. Default species photos are often all rights reserved, so always filter by licence and store the credit. Pick each photo by hand: the top results include hybrids and unclear birds |
| Bird names | A British names list | GBIF returns American names ("Gray Wagtail") and merged entries ("Great Cormorant/European Shag"), so species need a mapping table |

### Not using

- **RSPB boundary data.** Its licence is non-commercial, and needs the RSPB's written permission before use in a public internet map.
  Worth asking for (dataunit@rspb.org.uk) if OpenStreetMap's boundaries aren't good enough.
- **NBN Atlas.** Around Minsmere, 94% of its bird records are CC BY-NC.
- **eBird API.** Non-commercial without written permission. Possible later for recent sightings.

Reserve lists are imported by a scheduled job and stored. The app never calls these services directly.

---

## Screens

Bottom tabs on Android, icon rail on the web, as in Rabbithole.

- **Map:** reserves as pins with a progress ring; filter by distance and completion.
- **Reserve:** progress, "Likely now", the full collection, your past trips.
- **Trip** (middle tab): start a trip, tick birds quickly, "Help me identify", and a summary at the end.
- **Collection:** life list, badges, photos.
- **Bird:** photos, how to know it, your sightings, lookalikes, where to look, and how often it's reported there each month.

### Look

The logo's kingfisher colours on a ground of pale water, light by default so it can be read in daylight. The ring is the motif, after the rings put on
birds' legs: it shows progress on the map and reserve pages, and each bird's state in the collection.

| Token | Value | Used for |
|---|---|---|
| Ground / surface | `#E6F5F3` / `#FFFFFF` | Pages / cards and sheets |
| Text / muted | `#0B1F2A` / `#3F5F69` | |
| Wing blue | `#075B86` | Main actions, seen (solid ring), heard (dotted ring) |
| Breast orange | `#C9430F` | Photographed, new birds, "What's that bird?" |
| Not found | `#8FB1B4`, dashed ring | With the photo in grey |

No solid colour bands across the top of pages: headers sit on the pale ground, and colour comes from the rings, the photos and the main
action. The "new bird found" screen is the one full-blue page, so it feels like an event. In progress rings, heard is `#2496C4`. As small text, orange is
`#B33A0A`, which is dark enough to read on the pale ground.

Type: Familjen Grotesk (headings, numbers), Figtree (everything else). States always differ by ring style and icon as well as colour.
Every main screen is drawn, plus a dark theme for the most-used ones. Dark uses ground `#071B22`, surface `#102B35`, text `#E4F4F4`,
muted `#9DBCC1`, links `#74D6F0`, seen `#2CB9E3`, photographed `#F58238`. Not drawn: settings, empty and error states, and web versions of everything but the map.

---

## Build order

Each slice runs on web and Android before the next starts.

1. **Skeleton:** solution, app, auth, CI, theme, common components.
2. **Reserves:** import job, map, reserve page.
3. **Bird lists:** species, per-reserve monthly lists, "Likely now".
4. **Sightings:** trips, ticking, card states, life list, offline queue. *First version worth taking on a walk.*
5. **Photos:** upload, attach to a sighting, card upgrade.
6. **Narrow it down:** filters and lookalikes.
7. **Game layer:** badges, seasonal sets, trip summary.
8. **Listen**, then **photo ID**.

---

## Prior art

Birda already does gamified challenges and has run RSPB reserve challenges; Birdex does Pokémon-style collecting; Merlin is the one
to beat for identification. The gap this aims at is a persistent collection per reserve that doubles as the identification shortlist.

---

## Open questions

- Just for you, or for other people too? It changes sign-up and photo moderation. The data plan above works for both.
- The name.
