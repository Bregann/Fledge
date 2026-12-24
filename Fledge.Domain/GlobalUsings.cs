// A reserve's outline as GeoJSON writes a MultiPolygon, which is what the app's map takes: a boundary is its separate pieces, each
// a list of rings with the outline first and then any holes, and each ring is points as [longitude, latitude]. One alias can't use
// another, so they're written out in full
global using MapBoundary = double[][][][];
global using MapPoint = double[];
global using MapRing = double[][];
