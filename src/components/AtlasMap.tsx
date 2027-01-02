import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  geoGraticule10,
  geoNaturalEarth1,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { FeatureCollection, Polygon } from "geojson";
import world from "../data/world-countries-110m.json";
import { useI18n } from "../i18n";
import { rezeArt } from "../lib/rezeArt";
import {
  airportByCode,
  airportCity,
  type Airport,
} from "../lib/airports";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import { quoteFreshness } from "../lib/routeStatus";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import {
  atlasRunDuration,
  atlasMotionVars,
  getAtlasTiming,
  useCompactViewport,
  useDocumentVisibility,
  useMotionPreference,
  type AtlasMotionMode,
} from "../lib/motion";
import type { RouteView, SystemSummary } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";

const WORLD = world as unknown as Topology;
const COUNTRIES = feature(
  WORLD,
  WORLD.objects.countries as GeometryCollection,
) as unknown as FeatureCollection;
const GRATICULE = geoGraticule10();

const COLORS = {
  ink: "#1D1F33",
  teal: "#327BA8",
  coral: "#CC4F5C",
  secondary: "#6F6A78",
  highlight: "#B8863B",
  white: "#FFFDF8",
  paper: "#FFFDF8",
  line: "#D8CFC0",
};

const PLANE_PATH =
  "M 8.4 0 C 8.4 -0.9 7.5 -1.5 6.7 -1.3 L 2.7 -1.1 L 0.5 -5.2 L -0.9 -5.2 L 0.2 -1.1 L -4.2 -0.9 L -6.4 -3.1 L -7.6 -3.1 L -6.7 0 L -7.6 3.1 L -6.4 3.1 L -4.2 0.9 L 0.2 1.1 L -0.9 5.2 L 0.5 5.2 L 2.7 1.1 L 6.7 1.3 C 7.5 1.5 8.4 0.9 8.4 0 Z";

type Point = [number, number];

interface MappedRoute {
  view: RouteView;
  origin: Airport;
  destination: Airport;
}

interface DrawRoute extends MappedRoute {
  a: Point;
  b: Point;
  control: Point;
  path: string;
  chip: Point;
  arrow: { x: number; y: number; angle: number };
  selected: boolean;
  hovered: boolean;
  paused: boolean;
  waiting: boolean;
  color: string;
}

interface MapNode {
  airport: Airport;
  x: number;
  y: number;
  selected: boolean;
  hovered: boolean;
  role: "origin" | "destination" | "other";
  order: number;
}

interface MapLabel {
  code: string;
  text: string;
  left: number;
  top: number;
  transform: string;
  width: number;
  height: number;
  showCity: boolean;
  selected: boolean;
  hovered: boolean;
  role: "origin" | "destination" | "other";
  order: number;
}

interface MapView {
  k: number;
  tx: number;
  ty: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startTx: number;
  startTy: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const DEFAULT_VIEW: MapView = { k: 1, tx: 0, ty: 0 };
let savedAtlasView: { fitKey: string; view: MapView } | null = null;

interface AtlasMapProps {
  views: RouteView[];
  selectedRouteId: string | null;
  summary: SystemSummary;
  onSelectRoute: (routeId: string) => void;
  onOpenRoute: (routeId: string) => void;
  onStartAddRoute: () => void;
  initialEntry?: boolean;
}

function useMapSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const update = (width?: number, height?: number) => {
      const nextWidth = width ?? element.clientWidth;
      const nextHeight = height ?? element.clientHeight;
      setSize((previous) =>
        previous.width === nextWidth && previous.height === nextHeight
          ? previous
          : { width: nextWidth, height: nextHeight },
      );
    };
    update();
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        update(
          Math.round(entry.contentRect.width),
          Math.round(entry.contentRect.height),
        );
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function quadPoint(a: Point, control: Point, b: Point, t: number): Point {
  const one = 1 - t;
  return [
    one * one * a[0] + 2 * one * t * control[0] + t * t * b[0],
    one * one * a[1] + 2 * one * t * control[1] + t * t * b[1],
  ];
}

function quadTangent(a: Point, control: Point, b: Point, t: number): Point {
  return [
    2 * (1 - t) * (control[0] - a[0]) + 2 * t * (b[0] - control[0]),
    2 * (1 - t) * (control[1] - a[1]) + 2 * t * (b[1] - control[1]),
  ];
}

function boundsPolygon(
  minLon: number,
  minLat: number,
  maxLon: number,
  maxLat: number,
): Polygon {
  return {
    type: "Polygon",
    coordinates: [
      [
        [minLon, minLat],
        [minLon, maxLat],
        [maxLon, maxLat],
        [maxLon, minLat],
        [minLon, minLat],
      ],
    ],
  };
}

function longitudeArc(lons: number[]): { center: number; span: number } {
  const normalized = lons
    .map((lon) => ((lon % 360) + 360) % 360)
    .sort((left, right) => left - right);
  let largestGap = -1;
  let gapIndex = 0;
  for (let index = 0; index < normalized.length; index += 1) {
    const next =
      index + 1 < normalized.length
        ? normalized[index + 1]
        : normalized[0] + 360;
    const gap = next - normalized[index];
    if (gap > largestGap) {
      largestGap = gap;
      gapIndex = index;
    }
  }
  const start = normalized[(gapIndex + 1) % normalized.length];
  const span = 360 - largestGap;
  return { center: start + span / 2, span };
}

function fitProjection(
  width: number,
  height: number,
  mapped: MappedRoute[],
): GeoProjection {
  const projection = geoNaturalEarth1();
  const compact = width < 640;
  const padding = {
    left: compact ? 24 : 54,
    right: compact ? 24 : 54,
    top: compact ? 128 : 120,
    bottom: compact ? 92 : 84,
  };
  const routeExtent: [[number, number], [number, number]] = [
    [padding.left, padding.top],
    [
      Math.max(padding.left + 80, width - padding.right),
      Math.max(padding.top + 80, height - padding.bottom),
    ],
  ];
  const worldExtent: [[number, number], [number, number]] = [
    [14, 14],
    [Math.max(30, width - 14), Math.max(30, height - 14)],
  ];

  if (mapped.length === 0 || width < 40 || height < 40) {
    return projection.fitExtent(worldExtent, { type: "Sphere" });
  }

  const lons: number[] = [];
  const lats: number[] = [];
  for (const route of mapped) {
    lons.push(route.origin.lon, route.destination.lon);
    lats.push(route.origin.lat, route.destination.lat);
  }
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const arc = longitudeArc(lons);

  // Wide or polar route sets are easier to read in a full-world view.
  if (arc.span > 180 || maxLat - minLat > 140) {
    return projection.fitExtent(routeExtent, { type: "Sphere" });
  }

  const centerLat = (minLat + maxLat) / 2;
  const spanLon = Math.max(arc.span, 28);
  const spanLat = Math.max(maxLat - minLat, 20);
  const minLon = arc.center - spanLon / 2;
  const maxLon = arc.center + spanLon / 2;
  const minFitLat = Math.max(centerLat - spanLat / 2, -72);
  const maxFitLat = Math.min(centerLat + spanLat / 2, 82);

  // Rotate the projection so a trans-Pacific route set can be centered on the
  // date line instead of wrapping around the long way through Europe.
  return geoNaturalEarth1()
    .rotate([-arc.center, 0])
    .fitExtent(
      routeExtent,
      boundsPolygon(minLon, minFitLat, maxLon, maxFitLat),
    );
}

function applyView(base: GeoProjection, view: MapView): GeoProjection {
  return geoNaturalEarth1()
    .rotate(base.rotate())
    .center(base.center())
    .scale(base.scale() * view.k)
    .translate([
      base.translate()[0] * view.k + view.tx,
      base.translate()[1] * view.k + view.ty,
    ]);
}

function routeColor(route: DrawRoute): string {
  if (route.selected) {
    return COLORS.coral;
  }
  if (route.paused) {
    return COLORS.secondary;
  }
  return COLORS.teal;
}

export function AtlasMap({
  views,
  selectedRouteId,
  summary,
  onSelectRoute,
  onOpenRoute,
  onStartAddRoute,
  initialEntry = false,
}: AtlasMapProps) {
  const { language, t } = useI18n();
  const clipId = useId();
  const sectionRef = useRef<HTMLElement | null>(null);
  const size = useMapSize(sectionRef);
  const { catalog, failed } = useAirportCatalog(views.length > 0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [view, setView] = useState<MapView>(DEFAULT_VIEW);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<DragState | null>(null);
  const { reduced: reducedMotion, setOverride: setMotionOverride } =
    useMotionPreference();
  const visible = useDocumentVisibility();
  // Start in `pending` so the map is never painted in its finished state
  // before the entry choreography has had a chance to run.
  const [motionMode, setMotionMode] = useState<AtlasMotionMode>(() =>
    reducedMotion ? "idle" : "pending",
  );
  const [inView, setInView] = useState(false);
  const [motionToken, setMotionToken] = useState(0);
  const motionStartedRef = useRef(false);
  const wasReducedRef = useRef(reducedMotion);
  const selectedRef = useRef(selectedRouteId);
  const viewRestoredRef = useRef(savedAtlasView === null);
  const replayTimerRef = useRef<number | null>(null);
  const compactMotion = useCompactViewport();
  const timing = useMemo(
    () =>
      getAtlasTiming(motionMode, {
        compact: compactMotion,
        reduced: reducedMotion,
      }),
    [compactMotion, motionMode, reducedMotion],
  );
  const motionActive =
    motionMode !== "idle" && motionMode !== "pending" && !reducedMotion;

  const isEmpty = views.length === 0;
  const loadingRoutes = views.length > 0 && !catalog && !failed;

  const mapped = useMemo<MappedRoute[]>(
    () =>
      catalog
        ? views.flatMap((view) => {
            const origin = airportByCode(catalog, view.origin);
            const destination = airportByCode(catalog, view.destination);
            return origin && destination
              ? [{ view, origin, destination }]
              : [];
          })
        : [],
    [catalog, views],
  );
  const canExplore = mapped.length > 0;
  const readyForMotion =
    size.width > 0 && !loadingRoutes && (mapped.length > 0 || isEmpty);

  // The map sits below the journal hero. Wait until it is actually scrolled
  // into view so the full Route Activation is seen, not played off-screen.
  useEffect(() => {
    const element = sectionRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!readyForMotion || !visible || !inView) {
      return;
    }
    if (!motionStartedRef.current) {
      motionStartedRef.current = true;
      selectedRef.current = selectedRouteId;
      if (reducedMotion) {
        setMotionMode("idle");
      } else {
        setMotionMode(initialEntry ? "activation" : "return");
        setMotionToken((token) => token + 1);
      }
      return;
    }
    if (selectedRouteId !== selectedRef.current) {
      selectedRef.current = selectedRouteId;
      if (!reducedMotion) {
        setMotionMode("focus");
        setMotionToken((token) => token + 1);
      }
    }
  }, [
    initialEntry,
    inView,
    readyForMotion,
    reducedMotion,
    selectedRouteId,
    visible,
  ]);

  useEffect(() => {
    const wasReduced = wasReducedRef.current;
    wasReducedRef.current = reducedMotion;
    if (reducedMotion) {
      setMotionMode("idle");
      return;
    }
    // The user explicitly opted back into motion from Settings or the map
    // controls. Play the full entrance once, even if the OS asks for less.
    if (wasReduced && readyForMotion && visible) {
      setMotionMode("activation");
      setMotionToken((token) => token + 1);
    }
  }, [readyForMotion, reducedMotion, visible]);

  const interruptMotion = useCallback(() => {
    setMotionMode((current) => (current === "idle" ? current : "idle"));
  }, []);

  useEffect(
    () => () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
        replayTimerRef.current = null;
      }
    },
    [],
  );

  const replayActivation = useCallback(() => {
    if (reducedMotion) {
      // The replay control doubles as an explicit motion opt-in when the
      // system asks for reduced motion. The effect above starts the run.
      setMotionOverride(true);
      return;
    }
    interruptMotion();
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
    }
    replayTimerRef.current = window.setTimeout(() => {
      replayTimerRef.current = null;
      setView(DEFAULT_VIEW);
      setHoveredId(null);
      setMotionMode("activation");
      setMotionToken((token) => token + 1);
    }, 60);
  }, [interruptMotion, reducedMotion, setMotionOverride]);

  const baseProjection = useMemo(
    () => fitProjection(size.width, size.height, mapped),
    [mapped, size.width, size.height],
  );
  const worldBounds = useMemo(
    () =>
      geoPath(baseProjection).bounds({ type: "Sphere" }) as [
        [number, number],
        [number, number],
      ],
    [baseProjection],
  );
  const projection = useMemo(
    () => applyView(baseProjection, view),
    [baseProjection, view],
  );

  const fitKey = useMemo(
    () =>
      mapped
        .map(
          (item) =>
            `${item.view.id}:${item.origin.lon},${item.origin.lat}:${item.destination.lon},${item.destination.lat}`,
        )
        .join("|"),
    [mapped],
  );

  useEffect(() => {
    setView((previous) =>
      previous.k === 1 && previous.tx === 0 && previous.ty === 0
        ? previous
        : DEFAULT_VIEW,
    );
  }, [fitKey, size.height, size.width]);

  const clampView = useCallback(
    (next: MapView): MapView => {
      const k = clamp(next.k, MIN_ZOOM, MAX_ZOOM);
      const bounds = worldBounds;
      if (
        !bounds ||
        !Number.isFinite(bounds[0][0]) ||
        !Number.isFinite(bounds[1][0]) ||
        !Number.isFinite(bounds[0][1]) ||
        !Number.isFinite(bounds[1][1])
      ) {
        return { k, tx: next.tx, ty: next.ty };
      }
      const minX = bounds[0][0] * k;
      const maxX = bounds[1][0] * k;
      const minY = bounds[0][1] * k;
      const maxY = bounds[1][1] * k;
      const spanX = maxX - minX;
      const spanY = maxY - minY;
      const tx =
        spanX >= size.width
          ? clamp(next.tx, size.width - maxX, -minX)
          : (size.width - spanX) / 2 - minX;
      const ty =
        spanY >= size.height
          ? clamp(next.ty, size.height - maxY, -minY)
          : (size.height - spanY) / 2 - minY;
      return { k, tx, ty };
    },
    [size.height, size.width, worldBounds],
  );

  const zoomAt = useCallback(
    (factor: number, pointX: number, pointY: number) => {
      interruptMotion();
      setView((previous) => {
        const nextK = clamp(previous.k * factor, MIN_ZOOM, MAX_ZOOM);
        if (Math.abs(nextK - previous.k) < 0.001) {
          return previous;
        }
        const baseX = (pointX - previous.tx) / previous.k;
        const baseY = (pointY - previous.ty) / previous.k;
        return clampView({
          k: nextK,
          tx: pointX - baseX * nextK,
          ty: pointY - baseY * nextK,
        });
      });
    },
    [clampView, interruptMotion],
  );

  useEffect(() => {
    if (viewRestoredRef.current || size.width === 0 || !fitKey) {
      return;
    }
    if (savedAtlasView?.fitKey === fitKey) {
      setView(clampView(savedAtlasView.view));
    }
    viewRestoredRef.current = true;
  }, [clampView, fitKey, size.width]);

  useEffect(() => {
    if (fitKey && viewRestoredRef.current && size.width > 0) {
      savedAtlasView = { fitKey, view };
    }
  }, [fitKey, size.width, view]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || !canExplore) {
      return;
    }
    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const factor = Math.exp(-event.deltaY * 0.002);
      zoomAt(factor, event.clientX - rect.left, event.clientY - rect.top);
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [canExplore, zoomAt]);

  const countryPaths = useMemo(() => {
    const path = geoPath(projection);
    return COUNTRIES.features
      .map((country) => ({ d: path(country) }))
      .filter((entry): entry is { d: string } => Boolean(entry.d));
  }, [projection]);

  const graticulePath = useMemo(() => {
    const path = geoPath(projection)(GRATICULE);
    return path ?? "";
  }, [projection]);

  const drawRoutes = useMemo<DrawRoute[]>(() => {
    const pairCounts = new Map<string, number>();
    const routesWithChips = mapped.map((item) => {
      const a = projection([item.origin.lon, item.origin.lat]) ?? [0, 0];
      const b = projection([item.destination.lon, item.destination.lat]) ?? [0, 0];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const distance = Math.hypot(dx, dy) || 1;
      const pairKey = [item.origin.iata, item.destination.iata].sort().join("-");
      const pairIndex = pairCounts.get(pairKey) ?? 0;
      pairCounts.set(pairKey, pairIndex + 1);
      const bow = pairIndex % 2 === 0 ? 1 : -1;
      const arcHeight = Math.min(68, Math.max(22, distance * 0.17));
      const midX = (a[0] + b[0]) / 2;
      const midY = (a[1] + b[1]) / 2;
      const control: Point = [
        midX + (dy / distance) * arcHeight * 0.12 * bow,
        midY - arcHeight * bow,
      ];
      const chip = quadPoint(a, control, b, 0.5);
      const arrowPoint = quadPoint(a, control, b, 0.68);
      const tangent = quadTangent(a, control, b, 0.68);
      const selected = item.view.id === selectedRouteId;
      const hovered = item.view.id === hoveredId;
      const paused = !item.view.enabled;
      const waiting = item.view.currentPrice === null;
      return {
        ...item,
        a,
        b,
        control,
        path: `M ${a[0].toFixed(2)} ${a[1].toFixed(2)} Q ${control[0].toFixed(2)} ${control[1].toFixed(2)} ${b[0].toFixed(2)} ${b[1].toFixed(2)}`,
        chip,
        arrow: {
          x: arrowPoint[0],
          y: arrowPoint[1],
          angle: (Math.atan2(tangent[1], tangent[0]) * 180) / Math.PI,
        },
        selected,
        hovered,
        paused,
        waiting,
        color: "",
      };
    });

    return routesWithChips;
  }, [hoveredId, mapped, projection, selectedRouteId]);

  for (const route of drawRoutes) {
    route.color = routeColor(route);
  }

  const heroRoute = drawRoutes.find((route) => route.selected) ?? null;
  const secondaryOrder = new Map<string, number>();
  let secondaryIndex = 0;
  for (const route of drawRoutes) {
    if (!route.selected) {
      secondaryOrder.set(route.view.id, secondaryIndex++);
    }
  }

  const nodes = useMemo<MapNode[]>(() => {
    const byCode = new Map<string, MapNode>();
    for (const route of mapped) {
      for (const airport of [route.origin, route.destination]) {
        if (byCode.has(airport.iata)) {
          continue;
        }
        const point = projection([airport.lon, airport.lat]) ?? [0, 0];
        byCode.set(airport.iata, {
          airport,
          x: point[0],
          y: point[1],
          selected: false,
          hovered: false,
          role: "other",
          order: 0,
        });
      }
    }
    for (const route of drawRoutes) {
      if (!route.selected && !route.hovered) {
        continue;
      }
      for (const airport of [route.origin, route.destination]) {
        const node = byCode.get(airport.iata);
        if (node) {
          node.selected = node.selected || route.selected;
          node.hovered = node.hovered || route.hovered;
        }
      }
    }
    const hero = drawRoutes.find((route) => route.selected) ?? null;
    let otherOrder = 0;
    return [...byCode.values()].map((node) => {
      const role: MapNode["role"] =
        hero && node.airport.iata === hero.origin.iata
          ? "origin"
          : hero && node.airport.iata === hero.destination.iata
            ? "destination"
            : "other";
      const order = role === "other" ? otherOrder++ : 0;
      return { ...node, role, order };
    });
  }, [drawRoutes, mapped, projection]);

  const labels = useMemo<MapLabel[]>(() => {
    const list: MapLabel[] = [];
    const codeOnly = size.width > 0 && size.width < 640;
    for (const node of nodes) {
      if (size.width > 0 && size.width < 330 && !node.selected) {
        continue;
      }
      if (
        size.width > 0 &&
        (node.x < -90 ||
          node.x > size.width + 90 ||
          node.y < -90 ||
          node.y > size.height + 90)
      ) {
        continue;
      }
      let ox = 0;
      let oy = 0;
      let connections = 0;
      for (const route of mapped) {
        let other: Airport | null = null;
        if (route.origin.iata === node.airport.iata) {
          other = route.destination;
        } else if (route.destination.iata === node.airport.iata) {
          other = route.origin;
        }
        if (!other) {
          continue;
        }
        const point = projection([other.lon, other.lat]);
        if (!point) {
          continue;
        }
        const dx = node.x - point[0];
        const dy = node.y - point[1];
        const length = Math.hypot(dx, dy) || 1;
        ox += dx / length;
        oy += dy / length;
        connections += 1;
      }
      if (connections === 0) {
        ox = 1;
        oy = -1;
      }
      const horizontal = Math.abs(ox) > 0.25 ? (ox > 0 ? 1 : -1) : 0;
      const vertical = Math.abs(oy) > 0.25 ? (oy > 0 ? 1 : -1) : 0;
      const city = airportCity(node.airport, language);
      const text = language === "zh" ? city : city.toUpperCase();
      const width = codeOnly
        ? Math.max(24, node.airport.iata.length * 7)
        : 32 + text.length * (language === "zh" ? 9.5 : 5.6);
      const labelOffset = size.width > 0 && size.width < 360 ? 18 : 14;
      let left = node.x + horizontal * labelOffset;
      if (size.width > 0) {
        if (horizontal > 0) {
          left = Math.min(left, size.width - 10 - width);
        } else if (horizontal < 0) {
          left = Math.max(left, 10 + width);
        } else {
          left = clamp(
            left,
            10 + width / 2,
            Math.max(10 + width / 2, size.width - 10 - width / 2),
          );
        }
      }
      list.push({
        code: node.airport.iata,
        text,
        left,
        top: node.y + vertical * (vertical < 0 ? -13 : 14),
        transform:
          horizontal > 0
            ? "translate(0, -50%)"
            : horizontal < 0
              ? "translate(-100%, -50%)"
              : vertical < 0
                ? "translate(-50%, -100%)"
                : "translate(-50%, 0)",
        width,
        height: 12,
        showCity: !codeOnly,
        selected: node.selected,
        hovered: node.hovered,
        role: node.role,
        order: node.order,
      });
    }
    return list;
  }, [language, mapped, nodes, projection, size.height, size.width]);

  const chipPositions = useMemo(() => {
    const positions = new Map<string, { left: number; top: number }>();
    if (size.width === 0 || size.height === 0) {
      return positions;
    }
    const chipWidth = 96;
    const chipHeight = 28;
    const gap = 7;
    const minLeft = 12;
    const maxLeft = Math.max(minLeft, size.width - chipWidth - 12);
    const minTop = 112;
    const maxTop = Math.max(minTop, size.height - 96);

    const placed = labels.map((label) => {
      let left = label.left;
      let top = label.top;
      if (label.transform === "translate(-100%, -50%)") {
        left -= label.width;
        top -= label.height / 2;
      } else if (label.transform === "translate(-50%, -100%)") {
        left -= label.width / 2;
        top -= label.height;
      } else if (label.transform === "translate(0, -50%)") {
        top -= label.height / 2;
      } else if (label.transform === "translate(-50%, 0)") {
        left -= label.width / 2;
      }
      return {
        left: left - 4,
        top: top - 4,
        width: label.width + 8,
        height: label.height + 8,
      };
    });

    const ordered = [...drawRoutes].sort((left, right) => {
      if (left.selected !== right.selected) {
        return left.selected ? -1 : 1;
      }
      return left.chip[1] - right.chip[1];
    });

    for (const route of ordered) {
      if (
        route.chip[0] < -120 ||
        route.chip[0] > size.width + 120 ||
        route.chip[1] < -120 ||
        route.chip[1] > size.height + 120
      ) {
        continue;
      }
      const baseLeft = clamp(route.chip[0] - chipWidth / 2, minLeft, maxLeft);
      const baseTop = clamp(route.chip[1] - 40, minTop, maxTop);
      const candidates: Array<{ left: number; top: number }> = [];
      for (const dy of [0, -34, 34, -68, 68, -102, 102, -136, 136]) {
        for (const dx of [0, -32, 32]) {
          candidates.push({
            left: clamp(baseLeft + dx, minLeft, maxLeft),
            top: clamp(baseTop + dy, minTop, maxTop),
          });
        }
      }
      let chosen = candidates[0];
      for (const candidate of candidates) {
        const overlaps = placed.some(
          (other) =>
            candidate.left < other.left + other.width + gap &&
            candidate.left + chipWidth + gap > other.left &&
            candidate.top < other.top + other.height + gap &&
            candidate.top + chipHeight + gap > other.top,
        );
        if (!overlaps) {
          chosen = candidate;
          break;
        }
      }
      placed.push({
        left: chosen.left,
        top: chosen.top,
        width: chipWidth,
        height: chipHeight,
      });
      positions.set(route.view.id, chosen);
    }
    return positions;
  }, [drawRoutes, labels, size.height, size.width]);

  const mappedIds = new Set(mapped.map((route) => route.view.id));
  const unmappedCount = loadingRoutes
    ? 0
    : views.filter((route) => !mappedIds.has(route.id)).length;
  const hoveredRoute = drawRoutes.find((route) => route.hovered) ?? null;
  const hasRoutes = views.length > 0;
  const showAllFareChips = drawRoutes.length <= 3;
  const failedIds = new Set(summary.lastRun?.failedRouteIds ?? []);
  const hasFailedRoute = views.some(
    (route) =>
      route.enabled &&
      route.currentPrice !== null &&
      failedIds.has(route.id),
  );
  const hoveredFreshness = hoveredRoute
    ? quoteFreshness(hoveredRoute.view, summary.lastRun)
    : null;
  const showFareChips = size.width >= 640;
  const animateNodesAndLabels =
    motionActive && (motionMode === "activation" || motionMode === "return");

  // After the last chip/ripple/plane beat, clear the animation classes and
  // unmount the transient plane/ripple layers. This gives the map a genuinely
  // stable `idle` state instead of leaving activation markup mounted forever.
  useEffect(() => {
    if (
      motionMode !== "activation" &&
      motionMode !== "return" &&
      motionMode !== "focus"
    ) {
      return;
    }
    const total = atlasRunDuration(timing, {
      nodes: nodes.length,
      secondaryRoutes: Math.max(0, drawRoutes.length - 1),
    });
    const timer = window.setTimeout(() => {
      setMotionMode("idle");
    }, total + 160);
    return () => window.clearTimeout(timer);
  }, [drawRoutes.length, motionMode, motionToken, nodes.length, timing]);

  const hoverCardStyle = useMemo<CSSProperties | null>(() => {
    if (!hoveredRoute || size.width === 0) {
      return null;
    }
    const chip = chipPositions.get(hoveredRoute.view.id);
    if (!chip) {
      return null;
    }
    const width = Math.min(252, size.width - 28);
    const left = clamp(
      chip.left + 48 - width / 2,
      14,
      size.width - width - 14,
    );
    const top = clamp(chip.top - 190, 112, size.height - 190);
    return { left, top, width };
  }, [chipPositions, hoveredRoute, size]);

  function openRoute(routeId: string) {
    onSelectRoute(routeId);
    onOpenRoute(routeId);
  }

  function handleRouteHover(routeId: string | null) {
    setHoveredId(routeId);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (
      !canExplore ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }
    const target = event.target as Element | null;
    if (target?.closest("button, a, [data-route-hit]")) {
      return;
    }
    interruptMotion();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTx: view.tx,
      startTy: view.ty,
    };
    setDragging(true);
    setHoveredId(null);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    setView(
      clampView({
        k: view.k,
        tx: drag.startTx + (event.clientX - drag.startX),
        ty: drag.startTy + (event.clientY - drag.startY),
      }),
    );
  }

  function finishPointerDrag(event: ReactPointerEvent<HTMLElement>) {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) {
      return;
    }
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function resetMapView() {
    interruptMotion();
    setView(DEFAULT_VIEW);
    setHoveredId(null);
  }

  const viewAtDefault =
    Math.abs(view.k - 1) < 0.001 &&
    Math.abs(view.tx) < 0.5 &&
    Math.abs(view.ty) < 0.5;
  const zoomedOut = view.k <= MIN_ZOOM + 0.001;
  const showPlane =
    motionActive &&
    Boolean(heroRoute) &&
    !heroRoute?.paused &&
    !compactMotion &&
    timing.planeDur > 0;
  const showRipples = motionActive && Boolean(heroRoute) && !heroRoute?.paused;
  const showOriginRipple =
    showRipples && motionMode === "activation" && !compactMotion;

  useEffect(() => {
    if (!showPlane || !heroRoute) {
      return;
    }
    // SMIL begin times are measured against the document timeline, not the
    // moment this element mounted. Start the motion explicitly at the
    // activation offset instead of replaying a stale begin value.
    const timer = window.setTimeout(() => {
      const motion = sectionRef.current?.querySelector(
        "animateMotion",
      ) as SVGAnimationElement | null;
      motion?.beginElement?.();
    }, timing.planeBegin);
    return () => window.clearTimeout(timer);
  }, [
    heroRoute?.view.id,
    motionMode,
    motionToken,
    showPlane,
    timing.planeBegin,
  ]);

  return (
    <section
      ref={sectionRef}
      aria-label={t("Interactive route atlas")}
      data-motion={motionMode}
      data-compact={compactMotion ? "true" : "false"}
      className={`atlas-map relative h-[540px] select-none overflow-hidden rounded-[26px] border border-ink/10 sm:h-[600px] lg:h-[660px] ${
        canExplore
          ? dragging
            ? "cursor-grabbing"
            : "cursor-grab"
          : ""
      }`}
      style={{
        touchAction: canExplore ? "none" : "auto",
        ...atlasMotionVars(timing),
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointerDrag}
      onPointerCancel={finishPointerDrag}
      onLostPointerCapture={() => {
        dragRef.current = null;
        setDragging(false);
      }}
      onMouseLeave={() => setHoveredId(null)}
    >
      <div
        aria-hidden="true"
        className="atlas-ocean-layer map-ocean pointer-events-none absolute inset-0"
      />
      {size.width > 0 ? (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size.width} ${size.height}`}
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width={size.width} height={size.height} rx="26" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`} opacity={isEmpty ? 0.58 : 1}>
            <path
              d={graticulePath}
              className="map-graticule atlas-graticule-layer"
            />
            <g className="atlas-land-layer">
              {countryPaths.map((country, index) => (
                <path key={index} d={country.d} className="map-land" />
              ))}
            </g>
          </g>
          {drawRoutes.map((route) => {
            const wide = route.selected || route.hovered;
            const isHero = route.selected;
            const animateHero = motionActive && isHero && !route.paused;
            const animateSecondary =
              motionActive &&
              motionMode === "activation" &&
              !isHero &&
              !route.paused;
            const routeMotionClass = animateHero
              ? "route-motion-hero"
              : animateSecondary
                ? "route-motion-secondary"
                : "";
            const secondaryDelay =
              timing.secondaryDelay +
              (secondaryOrder.get(route.view.id) ?? 0) *
                timing.secondaryStagger;
            const arrowAnimate =
              motionActive &&
              !route.paused &&
              (isHero || motionMode === "activation");
            const arrowDelay = isHero
              ? timing.arrowDelay
              : secondaryDelay + timing.secondaryDur;
            const groupKey = `${route.view.id}-${isHero ? motionToken : "static"}`;
            return (
              <g key={groupKey}>
                {wide ? (
                  <path
                    d={route.path}
                    fill="none"
                    stroke={route.selected ? COLORS.coral : COLORS.highlight}
                    strokeOpacity={route.selected ? 0.2 : 0.28}
                    strokeWidth={route.selected ? 10 : 9}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="none"
                    pathLength={route.paused ? undefined : 1}
                    className={routeMotionClass || undefined}
                    style={
                      animateSecondary
                        ? { animationDelay: `${secondaryDelay}ms` }
                        : undefined
                    }
                  />
                ) : null}
                <path
                  d={route.path}
                  fill="none"
                  stroke={COLORS.white}
                  strokeOpacity={wide ? 0.9 : 0.58}
                  strokeWidth={wide ? 6 : 4}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                  pathLength={route.paused ? undefined : 1}
                  className={routeMotionClass || undefined}
                  style={
                    animateSecondary
                      ? { animationDelay: `${secondaryDelay}ms` }
                      : undefined
                  }
                />
                <path
                  d={route.path}
                  fill="none"
                  stroke={route.color}
                  strokeWidth={route.selected ? 2.8 : route.hovered ? 2.5 : 1.9}
                  strokeLinecap="round"
                  strokeDasharray={route.paused ? "5 7" : undefined}
                  strokeOpacity={route.paused ? 0.65 : route.waiting ? 0.82 : 1}
                  pathLength={route.paused ? undefined : 1}
                  className={`route-path ${routeMotionClass}`.trim()}
                  style={
                    animateSecondary
                      ? { animationDelay: `${secondaryDelay}ms` }
                      : undefined
                  }
                  pointerEvents="none"
                />
                <polygon
                  points="5.5,0 -4,-3.8 -4,3.8"
                  fill={route.color}
                  opacity={route.paused ? 0.7 : 1}
                  transform={`translate(${route.arrow.x.toFixed(2)} ${route.arrow.y.toFixed(2)}) rotate(${route.arrow.angle.toFixed(2)})`}
                  className={arrowAnimate ? "route-arrow-motion" : undefined}
                  style={
                    arrowAnimate
                      ? { animationDelay: `${arrowDelay}ms` }
                      : undefined
                  }
                  pointerEvents="none"
                />
                {route.selected || route.hovered ? (
                  <>
                    <circle
                      cx={route.a[0]}
                      cy={route.a[1]}
                      r={route.selected ? 10 : 8}
                      fill={route.selected ? COLORS.coral : COLORS.highlight}
                      fillOpacity="0.14"
                      pointerEvents="none"
                      className={
                        animateNodesAndLabels
                          ? "atlas-halo-motion atlas-halo-origin"
                          : undefined
                      }
                      style={
                        animateNodesAndLabels
                          ? {
                              animationDelay: `${timing.originDelay}ms`,
                            }
                          : undefined
                      }
                    />
                    <circle
                      cx={route.b[0]}
                      cy={route.b[1]}
                      r={route.selected ? 10 : 8}
                      fill={route.selected ? COLORS.coral : COLORS.highlight}
                      fillOpacity="0.14"
                      pointerEvents="none"
                      className={
                        animateNodesAndLabels
                          ? "atlas-halo-motion atlas-halo-dest"
                          : undefined
                      }
                      style={
                        animateNodesAndLabels
                          ? {
                              animationDelay: `${timing.destDelay}ms`,
                            }
                          : undefined
                      }
                    />
                  </>
                ) : null}
              </g>
            );
          })}
          {nodes.map((node) => {
            const animateNode = animateNodesAndLabels;
            const nodeDelay =
              node.role === "origin"
                ? timing.originDelay
                : node.role === "destination"
                  ? timing.destDelay
                  : timing.nodeDelay + node.order * timing.nodeStagger;
            const nodeDuration =
              node.role === "origin"
                ? timing.originDur
                : node.role === "destination"
                  ? timing.destDur
                  : Math.min(320, Math.max(240, timing.originDur || 300));
            return (
            <g
              key={node.airport.iata}
              className={
                animateNode
                  ? `atlas-node-motion atlas-node-${node.role}`
                  : undefined
              }
              style={
                animateNode
                  ? {
                      animationDelay: `${nodeDelay}ms`,
                      animationDuration: `${nodeDuration}ms`,
                    }
                  : undefined
              }
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={node.selected || node.hovered ? 8.5 : 6.5}
                fill={COLORS.paper}
                fillOpacity={node.selected || node.hovered ? 1 : 0.85}
                stroke={node.selected ? COLORS.coral : node.hovered ? COLORS.ink : COLORS.ink}
                strokeWidth={node.selected ? 2.2 : 1.5}
                pointerEvents="none"
              />
              <circle
                cx={node.x}
                cy={node.y}
                r={node.selected ? 3 : 2.2}
                fill={node.selected ? COLORS.coral : node.hovered ? COLORS.ink : COLORS.teal}
                pointerEvents="none"
              />
            </g>
            );
          })}
          {showPlane && heroRoute ? (
            <g
              key={`atlas-plane-${heroRoute.view.id}-${motionToken}`}
              className="atlas-plane"
              pointerEvents="none"
              style={
                {
                  "--plane-begin": `${timing.planeBegin}ms`,
                  "--plane-total": `${timing.planeDur + 360}ms`,
                } as CSSProperties
              }
            >
              <animateMotion
                path={heroRoute.path}
                begin="indefinite"
                dur={`${timing.planeDur / 1000}s`}
                fill="freeze"
                rotate="auto"
                keyPoints="0;1"
                keyTimes="0;1"
                calcMode="spline"
                keySplines="0.25 0.6 0.2 1"
              />
              <path
                d={PLANE_PATH}
                fill={COLORS.ink}
                stroke={COLORS.paper}
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
            </g>
          ) : null}
          {showRipples && heroRoute ? (
            <g key={`atlas-ripples-${motionToken}`} pointerEvents="none">
              {showOriginRipple ? (
                <circle
                  className="atlas-ripple"
                  cx={heroRoute.a[0]}
                  cy={heroRoute.a[1]}
                  r={13}
                  fill="none"
                  stroke={heroRoute.color}
                  strokeWidth="1.4"
                  style={{
                    animationDelay: `${timing.originDelay + 60}ms`,
                  }}
                />
              ) : null}
              <circle
                className="atlas-ripple"
                cx={heroRoute.b[0]}
                cy={heroRoute.b[1]}
                r={13}
                fill="none"
                stroke={heroRoute.color}
                strokeWidth="1.4"
                style={{
                  animationDelay: `${timing.destDelay}ms`,
                }}
              />
              {!compactMotion ? (
                <circle
                  className="atlas-ripple"
                  cx={heroRoute.b[0]}
                  cy={heroRoute.b[1]}
                  r={13}
                  fill="none"
                  stroke={heroRoute.color}
                  strokeWidth="1.1"
                  style={{
                    animationDelay: `${timing.destDelay + 110}ms`,
                  }}
                />
              ) : null}
            </g>
          ) : null}
          {/* Transparent hit areas sit above the route artwork. */}
          {drawRoutes.map((route) => (
            <path
              key={`${route.view.id}-hit`}
              d={route.path}
              fill="none"
              stroke="transparent"
              strokeWidth="18"
              strokeLinecap="round"
              pointerEvents="stroke"
              data-route-hit="true"
              className="cursor-pointer"
              onMouseEnter={() => handleRouteHover(route.view.id)}
              onMouseLeave={() =>
                handleRouteHover(hoveredId === route.view.id ? null : hoveredId)
              }
              onClick={() => openRoute(route.view.id)}
            />
          ))}
        </svg>
      ) : null}

      {/* Map labels and lightweight fare chips. */}
      {!isEmpty && mapped.length > 0 ? (
        <div className="pointer-events-none absolute inset-0 z-10">
          {labels.map((label) => (
            <div
              key={label.code}
              className={`map-label-shadow pointer-events-none absolute whitespace-nowrap font-mono text-[9px] leading-none ${
                label.selected || label.hovered ? "text-ink" : "text-ink/75"
              } ${
                animateNodesAndLabels
                  ? `atlas-label-motion atlas-label-${label.role}`
                  : ""
              }`}
              style={{
                left: label.left,
                top: label.top,
                transform: label.transform,
                ...(animateNodesAndLabels
                  ? {
                      animationDelay: `${
                        label.role === "origin"
                          ? timing.originDelay + 80
                          : label.role === "destination"
                            ? timing.destDelay + 40
                            : timing.nodeDelay +
                              label.order * timing.nodeStagger +
                              70
                      }ms`,
                    }
                  : {}),
              }}
            >
              <span className="text-[10px] font-medium tracking-[0.08em]">
                {label.code}
              </span>
              {label.showCity ? (
                <>
                  <span className="mx-1 text-secondary">/</span>
                  <span className="text-[8px] uppercase tracking-[0.1em] text-ink/70">
                    {label.text}
                  </span>
                </>
              ) : null}
            </div>
          ))}
          {showFareChips
            ? drawRoutes.map((route) => {
            const waiting = route.waiting;
            const paused = route.paused;
            const selected = route.selected;
            if (!selected && !showAllFareChips) {
              return null;
            }
            const failed =
              route.view.enabled &&
              route.view.currentPrice !== null &&
              failedIds.has(route.view.id);
            const chip = chipPositions.get(route.view.id);
            if (!chip) {
              return null;
            }
            const chipAnimate =
              motionActive &&
              (motionMode === "activation" || selected);
            const chipDelay = selected
              ? timing.chipDelay
              : timing.secondaryDelay +
                (secondaryOrder.get(route.view.id) ?? 0) *
                  timing.secondaryStagger +
                timing.secondaryDur * 0.6;
            return (
              <button
                key={`${route.view.id}-chip-${selected ? motionToken : "stable"}`}
                type="button"
                onMouseEnter={() => handleRouteHover(route.view.id)}
                onMouseLeave={() => handleRouteHover(null)}
                onFocus={() => handleRouteHover(route.view.id)}
                onBlur={() => handleRouteHover(null)}
                onClick={() => openRoute(route.view.id)}
                aria-label={t("Open route dossier for {route}", {
                  route: `${route.origin.iata} to ${route.destination.iata}`,
                })}
                className={`atlas-fare-chip pointer-events-auto absolute flex h-7 w-24 items-center justify-center gap-2 rounded-full border px-2 font-mono text-[9px] leading-none transition-colors ${
                  chipAnimate ? "atlas-fare-chip-motion" : ""
                } ${
                  selected
                    ? "border-coral bg-coral text-white shadow-crimson"
                    : paused
                      ? "border-ink/12 bg-[#fffdf8]/85 text-secondary"
                      : "border-ink/15 bg-[#fffdf8]/95 text-ink shadow-ticket hover:border-coral"
                }`}
                style={{
                  left: chip.left,
                  top: chip.top,
                  ...(chipAnimate
                    ? { animationDelay: `${chipDelay}ms` }
                  : {}),
                }}
              >
                {failed ? (
                  <AlertTriangle
                    className={`h-3 w-3 shrink-0 ${selected ? "text-up-soft" : "text-up"}`}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      selected ? "bg-coral" : paused ? "bg-secondary/60" : "bg-teal"
                    }`}
                    aria-hidden="true"
                  />
                )}
                {waiting
                  ? t("Awaiting fare")
                  : (
                      <AnimatedPrice
                        value={route.view.currentPrice}
                        currency={route.view.currency}
                        compact
                        tone={selected ? "dark" : "light"}
                      />
                    )}
              </button>
            );
          })
            : null}
        </div>
      ) : null}

      {/* Top-left atlas plate. */}
      <div className="pointer-events-none absolute left-5 top-5 z-30 sm:left-7 sm:top-6">
        <p className="font-hero text-[36px] font-semibold leading-none tracking-[0.015em] text-ink sm:text-[40px]">
          {t("FLIGHT ATLAS")}
        </p>
        <p className="mt-1 font-mono text-[8px] font-medium uppercase tracking-[0.22em] text-coral">
          REZE / NIGHT ATLAS
        </p>
        <p className="mt-2 hidden font-mono text-[8px] uppercase tracking-[0.2em] text-secondary sm:block">
          {t("YOUR PERSONAL ROUTE NETWORK")}
        </p>
        {canExplore ? (
          <div className="pointer-events-auto mt-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => zoomAt(1.35, size.width / 2, size.height / 2)}
              aria-label={t("Zoom in")}
              title={t("Zoom in (Ctrl + wheel)")}
              className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-[#fffdf8]/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:border-coral hover:text-coral"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => zoomAt(1 / 1.35, size.width / 2, size.height / 2)}
              aria-label={t("Zoom out")}
              title={t("Zoom out (Ctrl + wheel)")}
              disabled={zoomedOut}
              className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-[#fffdf8]/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:border-coral hover:text-coral disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/15 disabled:hover:text-ink"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={resetMapView}
              aria-label={t("Reset map view")}
              title={t("Reset map view")}
              disabled={viewAtDefault}
              className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-[#fffdf8]/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:border-coral hover:text-coral disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/15 disabled:hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={replayActivation}
              aria-label={
                reducedMotion
                  ? t("Play entrance animation")
                  : t("Replay entrance animation")
              }
              title={
                reducedMotion
                  ? t("Motion is reduced by your system. Play the entrance anyway.")
                  : t("Replay entrance animation")
              }
              className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-[#fffdf8]/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:border-coral hover:text-coral"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
            {reducedMotion ? (
              <span className="ml-1 whitespace-nowrap rounded-full border border-coral/30 bg-coral/10 px-2 py-1 font-mono text-[7px] uppercase tracking-[0.1em] text-coral">
                {t("REDUCED MOTION")}
              </span>
            ) : null}
            <span className="ml-1 whitespace-nowrap font-mono text-[7px] uppercase tracking-[0.12em] text-secondary sm:text-[8px]">
              {t("Drag to explore")}
            </span>
          </div>
        ) : null}
      </div>

      {/* Top-right live atlas HUD. */}
      <div className="pointer-events-none absolute right-5 top-24 z-30 flex items-start gap-3 sm:right-7 sm:top-6 sm:gap-5">
        <div className="text-right">
          <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-secondary">
            {t("ACTIVE ROUTES")}
          </p>
          <p className="mt-1.5 font-mono text-[24px] leading-none text-ink sm:text-[28px]">
            {String(summary.activeCount).padStart(2, "0")}
          </p>
        </div>
        <span className="mt-0.5 h-10 w-px bg-ink/15" aria-hidden="true" />
        <div className="text-right">
          <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-secondary">
            {t("LAST UPDATED")}
          </p>
          <p className="mt-1.5 font-mono text-[10px] leading-tight text-ink">
            {summary.lastSuccessfulAt ? (
              <>
                <span className="hidden sm:inline">
                  {formatTerminalDate(summary.lastSuccessfulAt)}{" "}
                </span>
                {formatTerminalTime(summary.lastSuccessfulAt)}
              </>
            ) : (
              t("AWAITING FIRST SCAN")
            )}
          </p>
          {summary.feedKind !== "empty" ? (
            <p className="mt-1.5 hidden font-mono text-[8px] uppercase tracking-[0.1em] text-secondary sm:block">
              {t(summary.feedLabel)}
            </p>
          ) : null}
        </div>
      </div>

      {/* Empty atlas state. */}
      {isEmpty ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center px-5 py-24">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(248,250,252,0.94) 0%, rgba(248,250,252,0.6) 42%, rgba(248,250,252,0.02) 76%)",
            }}
          />
          <div className="fade-enter relative max-w-[470px] text-center">
            <img
              src={rezeArt("route")}
              alt=""
              aria-hidden="true"
              className="mx-auto mb-5 h-36 w-28 rounded-[14px] border border-ink/10 object-cover object-top shadow-ticket sm:h-40 sm:w-32"
              loading="lazy"
            />
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-coral">
              {t("YOUR MAP IS WAITING.")}
            </p>
            <h2 className="mt-4 font-hero text-[38px] font-semibold leading-[1.06] tracking-[-0.01em] text-ink sm:text-[46px]">
              {t("Start tracking your first route.")}
            </h2>
            <p className="mx-auto mt-4 max-w-sm text-[13px] leading-relaxed text-ink/70">
              {t(
                "Add a destination and let FLIGHTLY watch the price for you.",
              )}
            </p>
            <button
              type="button"
              onClick={onStartAddRoute}
              className="focus-ring pointer-events-auto mt-7 inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#b8424f]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
              {t("Add Your First Route")}
            </button>
          </div>
        </div>
      ) : null}

      {/* Hover card for a route. */}
      {hoveredRoute && hoverCardStyle ? (
        <div
          className="pointer-events-none absolute z-40 rounded-[14px] border border-ink/15 bg-paper/95 p-3.5 shadow-ticket"
          style={hoverCardStyle}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
              {t("Route preview")}
            </p>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: hoveredRoute.color }}
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-[19px] font-semibold tracking-[-0.01em] text-ink">
              {hoveredRoute.origin.iata}
            </span>
            <span className="font-mono text-[10px] text-secondary">→</span>
            <span className="font-display text-[19px] font-semibold tracking-[-0.01em] text-ink">
              {hoveredRoute.destination.iata}
            </span>
          </div>
          <p className="mt-1 truncate font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
            {airportCity(hoveredRoute.origin, language)} →{" "}
            {airportCity(hoveredRoute.destination, language)}
          </p>
          <div className="mt-3 border-t border-ink/10 pt-3">
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
              {hoveredFreshness === "current" || hoveredFreshness === "awaiting"
                ? t("CURRENT OBSERVED")
                : t("LAST OBSERVED")}
            </p>
            <p className="mt-1.5 font-mono text-[19px] leading-none text-ink">
              {hoveredRoute.waiting
                ? t("Awaiting fare")
                : formatMoney(hoveredRoute.view.currentPrice, hoveredRoute.view.currency)}
            </p>
            {!hoveredRoute.waiting &&
            hoveredRoute.view.analytics?.changeAmount !== null &&
            hoveredRoute.view.analytics?.changeAmount !== undefined ? (
              <p
                className={`mt-2 flex items-center gap-1 font-mono text-[9px] ${
                  hoveredRoute.view.analytics.changeAmount < 0
                    ? "text-down"
                    : hoveredRoute.view.analytics.changeAmount > 0
                      ? "text-up"
                      : "text-secondary"
                }`}
              >
                {hoveredRoute.view.analytics.changeAmount < 0 ? (
                  <ArrowDownRight className="h-3 w-3" strokeWidth={1.7} />
                ) : hoveredRoute.view.analytics.changeAmount > 0 ? (
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.7} />
                ) : (
                  <Minus className="h-3 w-3" strokeWidth={1.7} />
                )}
                {formatSignedMoney(
                  hoveredRoute.view.analytics.changeAmount,
                  hoveredRoute.view.currency,
                )}
                <span className="text-secondary">
                  {formatPercent(hoveredRoute.view.analytics.changePercent)}
                </span>
              </p>
            ) : null}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-2.5 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
            <span>
              {formatTerminalDate(hoveredRoute.view.departureDate)}
            </span>
            <span>
              {hoveredFreshness === "paused"
                ? t("PAUSED")
                : hoveredFreshness === "failed"
                  ? t("LATEST SCAN FAILED")
                  : hoveredFreshness === "awaiting"
                    ? t("AWAITING FIRST SCAN")
                    : t("MONITORING")}
            </span>
          </div>
        </div>
      ) : null}

      {/* Bottom legend, disclaimers and compass. */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-30 flex items-end justify-between gap-3 sm:inset-x-7 sm:bottom-6">
        <div className="min-w-0">
          {hasRoutes ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/70">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-5 rounded-full bg-coral" />
                {t("Selected route")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-5 rounded-full bg-teal" />
                {t("Monitored route")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-5 border-t border-dashed border-secondary" />
                {t("Paused route")}
              </span>
              {hasFailedRoute ? (
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3 w-3 text-up" strokeWidth={1.6} />
                  {t("LATEST SCAN FAILED")}
                </span>
              ) : null}
            </div>
          ) : null}
          {loadingRoutes ? (
            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary">
              {t("PLOTTING ROUTES")}
            </p>
          ) : null}
          {!loadingRoutes && unmappedCount > 0 ? (
            <p className="mt-2 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-coral">
              <AlertTriangle className="h-3 w-3" strokeWidth={1.6} />
              {t("{count} route(s) not plotted — airport coordinates unavailable.", {
                count: unmappedCount,
              })}
            </p>
          ) : null}
          {!loadingRoutes && unmappedCount === 0 && failed ? (
            <p className="mt-2 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-coral">
              <AlertTriangle className="h-3 w-3" strokeWidth={1.6} />
              {t("Airport coordinate data unavailable. Routes remain listed below.")}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-end gap-4">
          <div className="hidden text-right font-mono text-[7px] uppercase tracking-[0.14em] text-secondary sm:block">
            <p>{t("Base map")}</p>
            <p className="mt-1">Natural Earth</p>
          </div>
          <svg
            viewBox="0 0 48 48"
            className="h-10 w-10 text-ink"
            aria-hidden="true"
            fill="none"
          >
            <circle cx="24" cy="24" r="21" stroke="currentColor" strokeOpacity="0.16" />
              <path d="M24 9 L28 25 L24 22 L20 25 Z" fill="#E23A4E" />
            <path d="M24 39 L20 23 L24 26 L28 23 Z" fill="currentColor" fillOpacity="0.22" />
            <text
              x="24"
              y="7.5"
              textAnchor="middle"
              fontSize="5"
              fontFamily="IBM Plex Mono, monospace"
              fill="currentColor"
              fillOpacity="0.65"
            >
              N
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
