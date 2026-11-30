"use client";

import { Compass, Download, FileCheck2, Grid2X2, Map as MapIcon, Maximize2, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { parcels, PROJECT, STAGE_COLORS, type Parcel, type ParcelStage } from "@/lib/gis-data";

type GisMapProps = {
  className?: string;
  /** "compact" starts with all panels closed (dashboard); "full" opens layers, summary and table. */
  variant?: "compact" | "full";
};

type SearchResult = {
  display_name: string;
  lat: string;
  lon: string;
  type: string;
  geojson?: GeoJSON.Geometry;
  boundingbox: [string, string, string, string];
};

type BaseName = "Satellite" | "Street" | "Terrain";
type SortKey = "khasra" | "village" | "owner" | "areaHa" | "stage" | "award";

const INDIA_BOUNDS: Leaflet.LatLngBoundsExpression = [
  [6.4, 68.0],
  [37.2, 97.5],
];

const STAGES = Object.keys(STAGE_COLORS) as ParcelStage[];
const HA_TO_ACRE = 2.47105;

const inr = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const compactInr = (value: number) =>
  value >= 1e7 ? `₹${(value / 1e7).toFixed(2)} Cr` : `₹${(value / 1e5).toFixed(1)} L`;

function convexHull(points: [number, number][]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) lower.pop();
    lower.push(point);
  }
  const upper: [number, number][] = [];
  for (const point of [...sorted].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) upper.pop();
    upper.push(point);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function parcelStyle(parcel: Parcel, selected: boolean): Leaflet.PathOptions {
  return {
    color: selected ? "#ffffff" : "#f1f5f9",
    weight: selected ? 3.2 : 1.3,
    opacity: selected ? 1 : 0.85,
    fillColor: STAGE_COLORS[parcel.stage],
    fillOpacity: selected ? 0.62 : 0.34,
  };
}

export default function GisMap({ className, variant = "compact" }: GisMapProps) {
  const full = variant === "full";
  const mapElement = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const drawnItems = useRef<Leaflet.FeatureGroup | null>(null);
  const baseLayers = useRef<Record<string, Leaflet.TileLayer>>({});
  const parcelGroup = useRef<Leaflet.FeatureGroup | null>(null);
  const polygons = useRef<Record<string, Leaflet.Polygon>>({});
  const boundaryLayer = useRef<Leaflet.Polygon | null>(null);
  const searchLayer = useRef<Leaflet.Layer | null>(null);
  const locationMarker = useRef<Leaflet.CircleMarker | null>(null);
  const locationAccuracy = useRef<Leaflet.Circle | null>(null);
  const selectedRef = useRef<string | null>(null);
  const labelsRef = useRef(true);
  const applyLabelsRef = useRef<() => void>(() => undefined);

  const [mapReady, setMapReady] = useState(false);
  const [query, setQuery] = useState("");
  const [baseMap, setBaseMap] = useState<BaseName>("Satellite");
  const [hasLocation, setHasLocation] = useState(false);
  const [status, setStatus] = useState("Click a parcel to see its attributes.");
  const [coordinates, setCoordinates] = useState("");
  const [drawnGeometry, setDrawnGeometry] = useState("");

  const [layersOpen, setLayersOpen] = useState(full);
  const [summaryOpen, setSummaryOpen] = useState(full);
  const [tableOpen, setTableOpen] = useState(full);
  const [showParcels, setShowParcels] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showBoundary, setShowBoundary] = useState(true);
  const [visibleStages, setVisibleStages] = useState<Record<ParcelStage, boolean>>(
    () => Object.fromEntries(STAGES.map((stage) => [stage, true])) as Record<ParcelStage, boolean>,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "khasra", dir: 1 });

  const selected = useMemo(() => parcels.find((parcel) => parcel.id === selectedId) ?? null, [selectedId]);

  const summary = useMemo(() => {
    const totalHa = parcels.reduce((sum, parcel) => sum + parcel.areaHa, 0);
    const award = parcels.reduce((sum, parcel) => sum + parcel.award, 0);
    const paid = parcels.reduce((sum, parcel) => sum + parcel.paid, 0);
    const byStage = STAGES.map((stage) => ({ stage, count: parcels.filter((parcel) => parcel.stage === stage).length }));
    return { totalHa, award, paid, byStage, villages: new Set(parcels.map((parcel) => parcel.village)).size };
  }, []);

  const sortedParcels = useMemo(() => {
    const list = parcels.filter((parcel) => visibleStages[parcel.stage]);
    return list.sort((a, b) => {
      const left = a[sort.key];
      const right = b[sort.key];
      if (typeof left === "number" && typeof right === "number") return (left - right) * sort.dir;
      return String(left).localeCompare(String(right), "en", { numeric: true }) * sort.dir;
    });
  }, [sort, visibleStages]);

  /* ---------- map initialisation ---------- */
  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | undefined;

    void (async () => {
      const L = await import("leaflet");
      await import("leaflet-draw");
      if (disposed || !mapElement.current) return;

      const leaflet = L.default;
      leafletRef.current = leaflet;
      const gis = leaflet.map(mapElement.current, {
        center: PROJECT.center,
        zoom: 16,
        minZoom: 4,
        maxZoom: 19,
        maxBounds: INDIA_BOUNDS,
        maxBoundsViscosity: 1,
        zoomControl: false,
        zoomAnimation: true,
        fadeAnimation: true,
        markerZoomAnimation: true,
        inertia: true,
        inertiaDeceleration: 2800,
        inertiaMaxSpeed: 1200,
        wheelDebounceTime: 45,
        wheelPxPerZoomLevel: 90,
      });
      map.current = gis;
      leaflet.control.zoom({ position: "bottomright" }).addTo(gis);
      leaflet.control.scale({ imperial: false, position: "bottomleft" }).addTo(gis);

      baseLayers.current = {
        Satellite: leaflet.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          { attribution: "Tiles &copy; Esri &mdash; Maxar, Earthstar Geographics", maxZoom: 19 },
        ),
        Street: leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }),
        Terrain: leaflet.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors &copy; OpenTopoMap",
          maxZoom: 17,
        }),
      };
      baseLayers.current.Satellite.addTo(gis);

      /* project boundary (convex hull of every parcel) */
      const hull = convexHull(parcels.flatMap((parcel) => parcel.coords));
      boundaryLayer.current = leaflet
        .polygon(
          hull.map(([lng, lat]) => [lat, lng] as Leaflet.LatLngTuple),
          { color: "#fbbf24", weight: 2.5, dashArray: "8 6", fill: false, interactive: false },
        )
        .addTo(gis);

      /* parcels */
      const group = new leaflet.FeatureGroup().addTo(gis);
      parcelGroup.current = group;
      parcels.forEach((parcel) => {
        const polygon = leaflet.polygon(
          parcel.coords.map(([lng, lat]) => [lat, lng] as Leaflet.LatLngTuple),
          parcelStyle(parcel, false),
        );
        polygon.on("click", () => setSelectedId(parcel.id));
        polygon.on("mouseover", () => {
          if (selectedRef.current !== parcel.id) polygon.setStyle({ fillOpacity: 0.55, weight: 2 });
          setStatus(`${parcel.khasra} · ${parcel.owner} · ${parcel.areaHa.toFixed(2)} ha · ${parcel.stage}`);
        });
        polygon.on("mouseout", () => polygon.setStyle(parcelStyle(parcel, selectedRef.current === parcel.id)));
        polygons.current[parcel.id] = polygon;
        group.addLayer(polygon);
      });

      applyLabelsRef.current = () => {
        const visible = labelsRef.current && gis.getZoom() >= 16;
        parcels.forEach((parcel) => {
          const polygon = polygons.current[parcel.id];
          if (!polygon) return;
          if (visible && group.hasLayer(polygon)) {
            if (!polygon.getTooltip()) {
              polygon.bindTooltip(parcel.khasra, { permanent: true, direction: "center", className: "parcel-label" });
            }
          } else if (polygon.getTooltip()) {
            polygon.unbindTooltip();
          }
        });
      };
      gis.on("zoomend", () => applyLabelsRef.current());

      gis.fitBounds(group.getBounds(), { padding: [28, 28] });
      requestAnimationFrame(() => {
        gis.invalidateSize({ pan: false });
        gis.fitBounds(group.getBounds(), { padding: [28, 28] });
        applyLabelsRef.current();
      });

      /* drawing tools */
      const features = new leaflet.FeatureGroup();
      features.addTo(gis);
      drawnItems.current = features;
      gis.addControl(
        new leaflet.Control.Draw({
          position: "topright",
          edit: { featureGroup: features },
          draw: {
            polyline: { shapeOptions: { color: "#38bdf8" } },
            polygon: { allowIntersection: false, showArea: true, shapeOptions: { color: "#fbbf24" } },
            rectangle: { shapeOptions: { color: "#fbbf24" } },
            circle: false,
            circlemarker: false,
            marker: { icon: leaflet.divIcon({ className: "gis-marker", html: "<span></span>", iconSize: [18, 18] }) },
          },
        }),
      );
      gis.on("draw:created", (event: Leaflet.LeafletEvent & { layer: Leaflet.Layer }) => {
        features.clearLayers();
        features.addLayer(event.layer);
        const geoJson = (event.layer as Leaflet.Polygon | Leaflet.Marker | Leaflet.Polyline).toGeoJSON();
        setDrawnGeometry(JSON.stringify(geoJson.geometry ?? geoJson, null, 2));
        setStatus("Feature drawn. Use the edit tools to refine it, or export it as GeoJSON.");
      });
      gis.on("draw:edited", () => setStatus("Drawn feature updated."));
      gis.on("draw:deleted", () => {
        setDrawnGeometry("");
        setStatus("Drawn feature removed.");
      });
      gis.on("mousemove", (event: Leaflet.LeafletMouseEvent) => {
        setCoordinates(`${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`);
      });
      gis.on("locationfound", (event: Leaflet.LocationEvent) => {
        locationMarker.current?.remove();
        locationAccuracy.current?.remove();
        locationAccuracy.current = leaflet
          .circle(event.latlng, { radius: Math.max(event.accuracy, 25), color: "#38bdf8", weight: 1, opacity: 0.4, fillColor: "#38bdf8", fillOpacity: 0.1, interactive: false })
          .addTo(gis);
        locationMarker.current = leaflet
          .circleMarker(event.latlng, { radius: 7, color: "#ffffff", weight: 2, fillColor: "#38bdf8", fillOpacity: 1, className: "gis-location-pulse" })
          .addTo(gis);
        setHasLocation(true);
        gis.flyTo(event.latlng, 15, { animate: true, duration: 1.35, easeLinearity: 0.25 });
        setStatus(`Device location: ${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`);
      });
      gis.on("locationerror", () => setStatus("Device location permission was denied or unavailable."));

      observer = new ResizeObserver(() => gis.invalidateSize({ pan: false }));
      observer.observe(mapElement.current);
      setMapReady(true);
    })();

    return () => {
      disposed = true;
      observer?.disconnect();
      map.current?.remove();
      map.current = null;
      drawnItems.current = null;
      polygons.current = {};
      setMapReady(false);
    };
  }, []);

  /* ---------- reactive layers ---------- */
  useEffect(() => {
    const group = parcelGroup.current;
    if (!mapReady || !group) return;
    parcels.forEach((parcel) => {
      const polygon = polygons.current[parcel.id];
      if (!polygon) return;
      const shouldShow = showParcels && visibleStages[parcel.stage];
      if (shouldShow && !group.hasLayer(polygon)) group.addLayer(polygon);
      if (!shouldShow && group.hasLayer(polygon)) group.removeLayer(polygon);
    });
    applyLabelsRef.current();
  }, [mapReady, showParcels, visibleStages]);

  useEffect(() => {
    labelsRef.current = showLabels;
    if (mapReady) applyLabelsRef.current();
  }, [mapReady, showLabels]);

  useEffect(() => {
    const gis = map.current;
    const boundary = boundaryLayer.current;
    if (!mapReady || !gis || !boundary) return;
    if (showBoundary && !gis.hasLayer(boundary)) boundary.addTo(gis);
    if (!showBoundary && gis.hasLayer(boundary)) boundary.remove();
  }, [mapReady, showBoundary]);

  useEffect(() => {
    const gis = map.current;
    if (!mapReady || !gis) return;
    Object.entries(baseLayers.current).forEach(([name, layer]) => {
      if (name === baseMap && !gis.hasLayer(layer)) {
        layer.addTo(gis);
        layer.bringToBack();
      }
      if (name !== baseMap && gis.hasLayer(layer)) gis.removeLayer(layer);
    });
  }, [mapReady, baseMap]);

  useEffect(() => {
    selectedRef.current = selectedId;
    if (!mapReady) return;
    parcels.forEach((parcel) => polygons.current[parcel.id]?.setStyle(parcelStyle(parcel, parcel.id === selectedId)));
    if (selectedId) polygons.current[selectedId]?.bringToFront();
  }, [mapReady, selectedId]);

  /* ---------- actions ---------- */
  function zoomToParcel(parcel: Parcel) {
    setSelectedId(parcel.id);
    const polygon = polygons.current[parcel.id];
    if (polygon && map.current) {
      map.current.flyToBounds(polygon.getBounds(), { padding: [90, 90], maxZoom: 18, duration: 0.9 });
    }
  }

  function zoomToProject() {
    if (parcelGroup.current && map.current) {
      map.current.flyToBounds(parcelGroup.current.getBounds(), { padding: [28, 28], duration: 0.9 });
    }
    setSelectedId(null);
    setStatus(`${PROJECT.name} · ${parcels.length} parcels`);
  }

  function toggleStage(stage: ParcelStage) {
    setVisibleStages((current) => ({ ...current, [stage]: !current[stage] }));
  }

  function sortBy(key: SortKey) {
    setSort((current) => ({ key, dir: current.key === key ? (current.dir === 1 ? -1 : 1) : 1 }));
  }

  async function searchLocation(event: React.FormEvent) {
    event.preventDefault();
    const text = query.trim();
    if (!map.current || !text) return;

    const parcelMatch = parcels.find(
      (parcel) =>
        parcel.khasra.toLowerCase() === text.toLowerCase() ||
        parcel.id.toLowerCase() === text.toLowerCase() ||
        parcel.owner.toLowerCase().includes(text.toLowerCase()),
    );
    if (parcelMatch) {
      zoomToParcel(parcelMatch);
      setStatus(`Found parcel ${parcelMatch.khasra} · ${parcelMatch.owner}`);
      return;
    }

    setStatus("Searching OpenStreetMap...");
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&polygon_geojson=1&addressdetails=1&limit=6&q=${encodeURIComponent(`${text}, India`)}`,
        { headers: { Accept: "application/json" } },
      );
      if (!response.ok) throw new Error("Search is currently unavailable.");
      const results = (await response.json()) as SearchResult[];
      if (results.length === 0) {
        setStatus("No matching parcel, place or district found.");
        return;
      }
      const result = results[0];
      const latitude = Number(result.lat);
      const longitude = Number(result.lon);
      const leaflet = leafletRef.current ?? (await import("leaflet")).default;
      searchLayer.current?.remove();
      const boundary = result.geojson
        ? leaflet.geoJSON(result.geojson, { style: { color: "#38bdf8", weight: 2, fillColor: "#38bdf8", fillOpacity: 0.12 } }).addTo(map.current)
        : leaflet
            .marker([latitude, longitude], {
              icon: leaflet.divIcon({ className: "gis-search-marker", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }),
            })
            .addTo(map.current);
      searchLayer.current = boundary;
      const [south, north, west, east] = result.boundingbox.map(Number) as [number, number, number, number];
      map.current.flyToBounds(leaflet.latLngBounds([south, west], [north, east]), {
        padding: [24, 24],
        maxZoom: 12,
        animate: true,
        duration: 1.1,
        easeLinearity: 0.25,
      });
      setCoordinates(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      setStatus(result.display_name);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Search failed.");
    }
  }

  function locateUser() {
    if (!map.current) return;
    setStatus("Finding your device location...");
    map.current.locate({ setView: false, maxZoom: 15, enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 });
  }

  function clearLocation() {
    locationMarker.current?.remove();
    locationAccuracy.current?.remove();
    locationMarker.current = null;
    locationAccuracy.current = null;
    setHasLocation(false);
    setStatus("Device location cleared.");
  }

  function download(content: string, filename: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function exportGeoJson() {
    if (drawnGeometry) {
      download(drawnGeometry, "bhoomi-setu-drawn-feature.geojson", "application/geo+json");
      return;
    }
    const collection = {
      type: "FeatureCollection",
      name: PROJECT.name,
      features: parcels
        .filter((parcel) => visibleStages[parcel.stage])
        .map((parcel) => {
          const { coords, ...properties } = parcel;
          return { type: "Feature", properties, geometry: { type: "Polygon", coordinates: [[...coords, coords[0]]] } };
        }),
    };
    download(JSON.stringify(collection, null, 2), "bhoomi-setu-parcels.geojson", "application/geo+json");
    setStatus(`Exported ${collection.features.length} parcels as GeoJSON.`);
  }

  const rightPanel = summaryOpen || selected;
  const paidPct = summary.award ? Math.round((summary.paid / summary.award) * 100) : 0;

  return (
    <div className={`gis-map-shell ${full ? "gis-full" : ""} ${tableOpen ? "table-open" : ""} ${className ?? ""}`}>
      <div className="gis-topbar">
        <form className="gis-search" onSubmit={searchLocation}>
          <Search size={15} aria-hidden="true" />
          <input
            aria-label="Search parcel or location"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search khasra no., owner, district or place..."
          />
          <button type="submit">Search</button>
        </form>
        <div className="gis-toolbar" aria-label="Map controls">
          <button className={layersOpen ? "active" : ""} onClick={() => setLayersOpen((open) => !open)} type="button" title="Layers">
            <MapIcon size={14} /> <span>Layers</span>
          </button>
          <button className={summaryOpen ? "active" : ""} onClick={() => setSummaryOpen((open) => !open)} type="button" title="Land summary">
            <FileCheck2 size={14} /> <span>Summary</span>
          </button>
          <button className={tableOpen ? "active" : ""} onClick={() => setTableOpen((open) => !open)} type="button" title="Attribute table">
            <Grid2X2 size={14} /> <span>Table</span>
          </button>
          <i aria-hidden="true" />
          <button onClick={zoomToProject} type="button" title="Zoom to project">
            <Maximize2 size={14} /> <span>Fit</span>
          </button>
          <button onClick={hasLocation ? clearLocation : locateUser} type="button" title="My location">
            <Compass size={14} /> <span>{hasLocation ? "Clear" : "Locate"}</span>
          </button>
          <button onClick={exportGeoJson} type="button" title="Export GeoJSON">
            <Download size={14} /> <span>Export</span>
          </button>
        </div>
      </div>

      <div ref={mapElement} className="gis-leaflet" aria-label="Interactive cadastral GIS map" />

      {layersOpen && (
        <aside className="gis-panel gis-layers" aria-label="Layers">
          <header>
            <strong>Layers</strong>
            <button aria-label="Close layers" onClick={() => setLayersOpen(false)} type="button"><X size={14} /></button>
          </header>
          <section>
            <h4>Basemap</h4>
            <div className="gis-segment">
              {(["Satellite", "Street", "Terrain"] as BaseName[]).map((name) => (
                <button className={baseMap === name ? "active" : ""} key={name} onClick={() => setBaseMap(name)} type="button">{name}</button>
              ))}
            </div>
          </section>
          <section>
            <h4>Cadastral</h4>
            <label className="gis-check"><input checked={showParcels} onChange={(event) => setShowParcels(event.target.checked)} type="checkbox" /> Parcels</label>
            <label className="gis-check"><input checked={showLabels} onChange={(event) => setShowLabels(event.target.checked)} type="checkbox" /> Khasra labels</label>
            <label className="gis-check"><input checked={showBoundary} onChange={(event) => setShowBoundary(event.target.checked)} type="checkbox" /> Project boundary</label>
          </section>
          <section>
            <h4>Acquisition stage</h4>
            {STAGES.map((stage) => (
              <label className="gis-check" key={stage}>
                <input checked={visibleStages[stage]} onChange={() => toggleStage(stage)} type="checkbox" />
                <i style={{ background: STAGE_COLORS[stage] }} />
                {stage}
                <b>{summary.byStage.find((item) => item.stage === stage)?.count}</b>
              </label>
            ))}
          </section>
        </aside>
      )}

      {rightPanel && (
        <aside className="gis-panel gis-info" aria-label={selected ? "Parcel attributes" : "Land summary"}>
          {selected ? (
            <>
              <header>
                <strong>Parcel {selected.khasra}</strong>
                <button aria-label="Close parcel" onClick={() => setSelectedId(null)} type="button"><X size={14} /></button>
              </header>
              <span className="gis-stage-pill" style={{ ["--stage" as string]: STAGE_COLORS[selected.stage] }}>{selected.stage}</span>
              <dl>
                <div><dt>Parcel ID</dt><dd>{selected.id}</dd></div>
                <div><dt>Village</dt><dd>{selected.village}</dd></div>
                <div><dt>Owner</dt><dd>{selected.owner}</dd></div>
                <div><dt>Area</dt><dd>{selected.areaHa.toFixed(2)} ha ({(selected.areaHa * HA_TO_ACRE).toFixed(2)} ac)</dd></div>
                <div><dt>Land type</dt><dd>{selected.landType}</dd></div>
                <div><dt>Award</dt><dd>{inr(selected.award)}</dd></div>
                <div><dt>Paid</dt><dd>{inr(selected.paid)}</dd></div>
                <div><dt>R&amp;R</dt><dd>{selected.rehab}</dd></div>
              </dl>
              <div className="gis-panel-actions">
                <button onClick={() => zoomToParcel(selected)} type="button">Zoom to parcel</button>
                <button onClick={() => setSelectedId(null)} type="button">Summary</button>
              </div>
            </>
          ) : (
            <>
              <header>
                <strong>Land summary</strong>
                <button aria-label="Close summary" onClick={() => setSummaryOpen(false)} type="button"><X size={14} /></button>
              </header>
              <p className="gis-project-name">{PROJECT.name}</p>
              <dl>
                <div><dt>Villages</dt><dd>{summary.villages}</dd></div>
                <div><dt>Total parcels</dt><dd>{parcels.length}</dd></div>
                <div><dt>Total area</dt><dd>{summary.totalHa.toFixed(1)} ha ({(summary.totalHa * HA_TO_ACRE).toFixed(0)} ac)</dd></div>
                <div><dt>Total award</dt><dd>{compactInr(summary.award)}</dd></div>
                <div><dt>Paid</dt><dd>{compactInr(summary.paid)} · {paidPct}%</dd></div>
                <div><dt>Balance</dt><dd>{compactInr(summary.award - summary.paid)}</dd></div>
              </dl>
              <h4>Parcels by stage</h4>
              <div className="gis-stage-bars">
                {summary.byStage.map((item) => (
                  <div key={item.stage}>
                    <span>{item.stage}</span>
                    <div><i style={{ width: `${(item.count / parcels.length) * 100}%`, background: STAGE_COLORS[item.stage] }} /></div>
                    <b>{item.count}</b>
                  </div>
                ))}
              </div>
            </>
          )}
        </aside>
      )}

      {tableOpen && (
        <section className="gis-table" aria-label="Attribute table">
          <header>
            <strong>Attribute table</strong>
            <span>{sortedParcels.length} of {parcels.length} parcels</span>
            <button aria-label="Close table" onClick={() => setTableOpen(false)} type="button"><X size={14} /></button>
          </header>
          <div className="gis-table-scroll">
            <table>
              <thead>
                <tr>
                  {([["khasra", "Khasra"], ["village", "Village"], ["owner", "Owner"], ["areaHa", "Area (ha)"], ["stage", "Stage"], ["award", "Award"]] as [SortKey, string][]).map(([key, label]) => (
                    <th key={key}>
                      <button onClick={() => sortBy(key)} type="button">{label}{sort.key === key ? (sort.dir === 1 ? " ↑" : " ↓") : ""}</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedParcels.map((parcel) => (
                  <tr className={parcel.id === selectedId ? "selected" : ""} key={parcel.id} onClick={() => zoomToParcel(parcel)}>
                    <td><strong>{parcel.khasra}</strong></td>
                    <td>{parcel.village}</td>
                    <td>{parcel.owner}</td>
                    <td>{parcel.areaHa.toFixed(2)}</td>
                    <td><span className="gis-dot" style={{ background: STAGE_COLORS[parcel.stage] }} />{parcel.stage}</td>
                    <td>{compactInr(parcel.award)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="gis-status">
        <span>{status}</span>
        <code>{coordinates || PROJECT.crs}</code>
      </div>
    </div>
  );
}
