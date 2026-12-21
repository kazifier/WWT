"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Html } from "@react-three/drei";
import { parts, plot, plotArea_m2, zoneColor, makeBuyColor, type PlantPart, type Zone } from "@/lib/plantLayout";
import { DimContext, GroundRect, DimLabel } from "@/components/Dim3";
import { CanvasBoundary } from "@/components/CanvasBoundary";
import {
  Tank,
  Basin,
  Clarifier,
  Rack,
  RackFrame,
  Building,
  Pump,
  Mixer,
  HeatExchanger,
  ElectricalPanel,
  CableTray,
  LightningTower,
  ControlPanel,
  LocalControlPanel,
  InstrumentPanel,
  PipeRack,
  PipeFrame,
  Insulation,
  Painting,
  PipeRun,
  Valve,
  Instrument,
  Motor,
} from "@/components/EquipmentViewer";

/** Bulk markers that do not get a text tag in the overall view. */
const BULK_KINDS = new Set(["pipe", "valve", "instrument", "motor", "insulation"]);

/** One modelled item, with hover and click handlers. Memoised so a hover
 *  change re-renders only the card and the highlight box, not the 220 items. */
/** Flat green (Ramsis manufacture) or violet (vendor purchase) base marker. */
function MakeBuyMark({ p }: { p: PlantPart }) {
  if (!p.makeBuy) return null;
  const color = makeBuyColor[p.makeBuy];
  const round = p.kind === "tank" || p.kind === "clarifier";
  const wide = p.kind === "pump" || p.kind === "mixer";
  const linear = p.kind === "pipe" || p.kind === "insulation";
  const y = (p.y0 ?? 0) + (wide ? 0.14 : 0.04);
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {round ? (
        <circleGeometry args={[Math.max(p.w, p.d) / 2 + 0.9, 48]} />
      ) : (
        <planeGeometry
          args={[
            wide ? p.w * 2.8 : p.w + 1.2,
            wide ? p.d * 2.8 : linear ? p.d + 0.6 : p.d + 1.2,
          ]}
        />
      )}
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.65}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  );
}

/** One modelled item, with hover and click handlers. Memoised so a hover
 *  change re-renders only the card and the highlight box, not the 220 items. */
const PlantItem = memo(function PlantItem({
  p,
  showMakeBuy,
  onHover,
  onSelect,
}: {
  p: PlantPart;
  showMakeBuy: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <group
      position={[p.x, p.y0 ?? 0, p.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(p.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(p.id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
    >
      {p.kind === "tank" && <Tank p={p} />}
      {p.kind === "basin" && <Basin p={p} />}
      {p.kind === "clarifier" && <Clarifier p={p} />}
      {p.kind === "rack" && <Rack p={p} />}
      {p.kind === "rack-frame" && <RackFrame p={p} />}
      {p.kind === "building" && <Building p={p} />}
      {p.kind === "pump" && <Pump p={p} />}
      {p.kind === "mixer" && <Mixer p={p} />}
      {p.kind === "heat-exchanger" && <HeatExchanger p={p} />}
      {p.kind === "electrical" && <ElectricalPanel p={p} />}
      {p.kind === "cable-tray" && <CableTray p={p} />}
      {p.kind === "lightning" && <LightningTower p={p} />}
      {p.kind === "control-panel" && <ControlPanel p={p} />}
      {p.kind === "local-control-panel" && <LocalControlPanel p={p} />}
      {p.kind === "instrument-panel" && <InstrumentPanel p={p} />}
      {p.kind === "pipe-rack" && <PipeRack p={p} />}
      {p.kind === "pipe-frame" && <PipeFrame p={p} />}
      {p.kind === "insulation" && <Insulation p={p} />}
      {p.kind === "painting" && <Painting p={p} />}
      {p.kind === "pipe" && <PipeRun p={p} />}
      {p.kind === "valve" && <Valve p={p} />}
      {p.kind === "instrument" && <Instrument p={p} />}
      {p.kind === "motor" && <Motor p={p} />}
      {showMakeBuy && <MakeBuyMark p={p} />}
    </group>
  );
});

/** Tag label above an item: tag, description and design code. */
function TagLabel({ p }: { p: PlantPart }) {
  return (
    <Html
      position={[p.x, (p.y0 ?? 0) + p.h + 1.6, p.z]}
      center
      zIndexRange={[20, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div className="whitespace-nowrap rounded border border-line bg-ink-950/90 px-1.5 py-0.5 text-[9.5px] leading-tight">
        {p.makeBuy && (
          <span
            className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle"
            style={{ background: makeBuyColor[p.makeBuy] }}
          />
        )}
        <span className="font-mono text-teal-300">{p.id}</span>
        <span className="text-mist-300"> · {p.label}</span>
        <span className="block font-mono text-[9px] text-amber-l">{p.designCode ?? "—"}</span>
      </div>
    </Html>
  );
}

/** Amber wireframe box on the hovered or selected item. */
function SelectionBox({ p }: { p: PlantPart }) {
  return (
    <mesh position={[p.x, (p.y0 ?? 0) + p.h / 2, p.z]}>
      <boxGeometry args={[p.w + 0.4, p.h + 0.4, p.d + 0.4]} />
      <meshBasicMaterial color="#e0a94a" wireframe depthTest={false} />
    </mesh>
  );
}

function InfoRow({ k, v, mono, color }: { k: string; v: string; mono?: boolean; color?: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-mist-400">{k}</span>
      <span className={`text-right text-mist-200 ${mono ? "font-mono" : ""}`} style={color ? { color } : undefined}>
        {v}
      </span>
    </div>
  );
}

/** Data strip for the hovered or selected item, in DOM above the canvas. */
function InfoCard({ p }: { p: PlantPart }) {
  return (
    <div className="pointer-events-none absolute bottom-10 left-3 w-[290px] rounded-lg border border-line bg-ink-950/90 p-3 text-[10.5px]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-teal-300">{p.id}</span>
        <span
          className="rounded border px-1.5 py-0.5 text-[9.5px]"
          style={{ borderColor: zoneColor[p.zone], color: zoneColor[p.zone] }}
        >
          {p.zone}
        </span>
      </div>
      <div className="mt-0.5 text-mist-200">{p.label}</div>
      <div className="mt-2 space-y-1">
        <InfoRow k="Design code" v={p.designCode ?? "—"} mono />
        <InfoRow
          k="Make / buy"
          v={p.makeBuy === "make" ? "Ramsis manufacture" : p.makeBuy === "buy" ? "Vendor purchase" : "—"}
          color={p.makeBuy ? makeBuyColor[p.makeBuy] : undefined}
        />
        <InfoRow k="Size L × W × H" v={`${p.w.toFixed(1)} × ${p.d.toFixed(1)} × ${p.h.toFixed(1)} m`} />
        <InfoRow k="Area" v={p.area} />
      </div>
    </div>
  );
}

export default function PlantModel() {
  const [showZones, setShowZones] = useState(true);
  const [showMakeBuy, setShowMakeBuy] = useState(true);
  const [showTags, setShowTags] = useState(false);
  const [dims, setDims] = useState(false);
  const [option3, setOption3] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const byId = useMemo(() => new Map(parts.map((p) => [p.id, p] as const)), []);
  const activeId = hovered ?? selected;
  const active = activeId ? byId.get(activeId) ?? null : null;
  const onHover = useCallback((id: string | null) => setHovered(id), []);
  const onSelect = useCallback((id: string) => setSelected(id), []);

  // Every modelled item is drawn. The Option 3 toggle only controls whether the
  // ZLD block of area 95 is included, so the header count always matches the
  // register instead of silently dropping piping and instrument items.
  const visible = useMemo(
    () => (option3 ? parts : parts.filter((p) => p.area !== "95")),
    [option3],
  );

  const dimValue = useMemo(() => ({ lines: dims, text: dims }), [dims]);

  // Tag labels are for the equipment and structures, not for the bulk piping,
  // valve, instrument, motor and insulation markers.
  const tags = useMemo(() => visible.filter((p) => !BULK_KINDS.has(p.kind)), [visible]);

  return (
    <CanvasBoundary label="Overall 3D model" height="70vh">
    <div className="relative h-[70vh] min-h-[520px] w-full overflow-hidden rounded-xl border border-line bg-ink-900">
      <Canvas
        camera={{ position: [150, 110, 160], fov: 38 }}
        shadows
        dpr={[1, 2]}
        onPointerMissed={() => setSelected(null)}
      >
        <color attach="background" args={["#070d10"]} />
        <fog attach="fog" args={["#070d10", 260, 520]} />

        <hemisphereLight args={["#8fb9c9", "#0a1114", 0.85]} />
        <directionalLight
          position={[120, 180, 90]}
          intensity={1.35}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-140}
          shadow-camera-right={140}
          shadow-camera-top={140}
          shadow-camera-bottom={-140}
        />
        <directionalLight position={[-90, 60, -80]} intensity={0.35} color="#5d8ea3" />

        {/* ground plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
          <planeGeometry args={[900, 900]} />
          <meshStandardMaterial color="#0a1317" />
        </mesh>
        <Grid
          args={[400, 400]}
          cellSize={5}
          cellThickness={0.4}
          cellColor="#15252c"
          sectionSize={25}
          sectionThickness={0.9}
          sectionColor="#1e3a44"
          fadeDistance={460}
          position={[0, 0, 0]}
        />

        {/* plot boundary, always on */}
        <GroundRect x={0} z={0} w={plot.w} d={plot.d} />

        {dims && (
          <>
            <DimLabel position={[0, 0.05, plot.zMin - 7]}>{`${plot.w.toFixed(1)} m overall`}</DimLabel>
            <DimLabel position={[plot.xMax + 9, 0.05, 0]}>{`${plot.d.toFixed(1)} m overall`}</DimLabel>
          </>
        )}

        <DimContext.Provider value={dimValue}>
          {visible.map((p) => (
            <PlantItem key={p.id} p={p} showMakeBuy={showMakeBuy} onHover={onHover} onSelect={onSelect} />
          ))}
        </DimContext.Provider>

        {showTags && tags.map((p) => <TagLabel key={`tag-${p.id}`} p={p} />)}
        {active && <SelectionBox p={active} />}

        <OrbitControls
          maxPolarAngle={Math.PI / 2.05}
          minDistance={30}
          maxDistance={420}
          target={[0, 6, 0]}
          enableDamping
        />
      </Canvas>

      {/* DOM overlays live outside <Canvas>: the R3F reconciler cannot host
          divs, and doing so previously crashed the whole page. */}
      {(showZones || showMakeBuy) && (
        <div className="pointer-events-none absolute left-3 top-3 space-y-1.5">
          {showZones && (
            <div className="space-y-1.5 rounded-lg border border-line bg-ink-950/85 p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.14em] text-mist-400">Zones</div>
              {(
                [
                  ["Zone 0", "Zone 0 — hazardous"],
                  ["Zone 1", "Zone 1 — hazardous"],
                  ["Zone 2", "Zone 2 — hazardous"],
                  ["Unclassified", "Unclassified / utilities"],
                ] as [Zone, string][]
              ).map(([z, name]) => (
                <div key={z} className="flex items-center gap-2">
                  <span className="inline-block h-2 w-4 rounded-sm" style={{ background: zoneColor[z] }} />
                  <span className="text-mist-300">{name}</span>
                </div>
              ))}
            </div>
          )}
          {showMakeBuy && (
            <div className="space-y-1.5 rounded-lg border border-line bg-ink-950/85 p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.14em] text-mist-400">Make / buy</div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-4 rounded-sm" style={{ background: makeBuyColor.make }} />
                <span className="text-mist-300">Ramsis manufacture</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-4 rounded-sm" style={{ background: makeBuyColor.buy }} />
                <span className="text-mist-300">Purchased from approved vendor</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="absolute right-3 top-3 flex flex-wrap justify-end gap-1.5">
        <button
          onClick={() => setShowZones((v) => !v)}
          className={`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${showZones ? "border-teal-500 bg-teal-500/15 text-teal-300" : "border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`}
        >
          Zone overlay
        </button>
        <button
          onClick={() => setShowMakeBuy((v) => !v)}
          className={`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${showMakeBuy ? "border-emerald-400 bg-emerald-400/15 text-emerald-300" : "border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`}
        >
          Make / buy
        </button>
        <button
          onClick={() => setShowTags((v) => !v)}
          className={`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${showTags ? "border-teal-500 bg-teal-500/15 text-teal-300" : "border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`}
        >
          Tags
        </button>
        <button
          onClick={() => setDims((v) => !v)}
          className={`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${dims ? "border-amber-l bg-amber-l/15 text-amber-l" : "border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`}
        >
          Dimensions
        </button>
        <button
          onClick={() => setOption3((v) => !v)}
          className={`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${option3 ? "border-rust bg-rust/15 text-rust" : "border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`}
        >
          Option 3 ZLD
        </button>
      </div>

      {active && <InfoCard p={active} />}

      <div className="pointer-events-none absolute bottom-3 left-3 right-[230px] text-[10px] text-mist-400">
        Drag to orbit · scroll to zoom · click an item · green base = make · violet base = buy · grid = 5 m, heavy grid = 25 m
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 text-[10px] text-mist-400">
        Plot {plot.w.toFixed(0)} × {plot.d.toFixed(0)} m ({plotArea_m2.toLocaleString("en-US")} m²) ·{" "}
        {visible.length} items
      </div>
    </div>
    </CanvasBoundary>
  );
}
