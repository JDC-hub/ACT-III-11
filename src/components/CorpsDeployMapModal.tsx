import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Check,
  Compass,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  RotateCcw,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ArmyCorpsRole,
  ArmyCorpsState,
  CorpsDeployPlacement,
  GameState,
  SettlementDef,
  SettlementRank,
} from '../types/game';
import {
  SETTLEMENT_RANK_META,
  getProtectingCityForSettlement,
  getSettlementRank,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  isDefendableSettlementRank,
  isHubConquered,
  isUpgradeableHubTier,
} from '../data/gameData';
import { CONTINENTS } from '../data/worldMapData';
import {
  ARMY_CORPS_ROLE_META,
  getCorpsGarrisonedAt,
  getCorpsTroopCount,
} from '../data/troopData';
import {
  DEPLOY_MAP_BOUNDS,
  ResourceRichnessZone,
  SCAVENGE_RESOURCE_META,
  getPlacementLocationLabel,
  getResourceZoneAt,
  getResourceZoneById,
  getZoneScavengeMultipliers,
  getZonesForContinent,
  isPointInContinentLand,
} from '../data/troopResourceZones';
import { getTerrainHeight } from '../three/terrainMath';
import { buildContinentLandmark, getTerrainColor } from '../three/worldTerrain';
import { ResourceSprite } from './ResourceArt';
import { ArmyCorpsLogo, ArmyCorpsRoleLogo, SettlementRankLogo } from './TroopArt';

export type DeployableContinentId = 'water' | 'earth' | 'air';

export interface CorpsDeployMapModalProps {
  state: GameState;
  corps: ArmyCorpsState;
  corpsList: ArmyCorpsState[];
  initialRole: Exclude<ArmyCorpsRole, 'idle'>;
  onConfirm: (
    role: Exclude<ArmyCorpsRole, 'idle'>,
    continentId: DeployableContinentId,
    targetSettlementId: string | null,
    placement: CorpsDeployPlacement
  ) => void;
  onClose: () => void;
}

interface ContinentViewSpec {
  centerX: number;
  centerZ: number;
  spanX: number;
  spanZ: number;
  camOffset: [number, number, number];
  minDist: number;
  maxDist: number;
  fogHex: number;
  bgHex: number;
  skyTop: number;
  groundBounce: number;
  oceanBase: string;
  oceanWave: string;
  oceanDark: string;
  label: string;
  subtitle: string;
  skyPlaneY: number;
}

const CONTINENT_SPECS: Record<DeployableContinentId, ContinentViewSpec> = {
  water: {
    centerX: -19,
    centerZ: 11,
    spanX: 300,
    spanZ: 225,
    camOffset: [-12, 138, 152],
    minDist: 45,
    maxDist: 320,
    fogHex: 0x0b1628,
    bgHex: 0x0b1628,
    skyTop: 0x90bbff,
    groundBounce: 0x1a2840,
    oceanBase: '#0e3c68',
    oceanWave: '#2471a3',
    oceanDark: '#0a2948',
    label: 'Pelagos',
    subtitle: 'Act I · Archipelago Realm',
    skyPlaneY: 0,
  },
  earth: {
    centerX: 329,
    centerZ: 143,
    spanX: 440,
    spanZ: 340,
    camOffset: [-18, 210, 228],
    minDist: 65,
    maxDist: 460,
    fogHex: 0x141722,
    bgHex: 0x141722,
    skyTop: 0xffe2ba,
    groundBounce: 0x2e2318,
    oceanBase: '#0c3357',
    oceanWave: '#1d5d8c',
    oceanDark: '#08223b',
    label: 'Terravora',
    subtitle: 'Act II · Sun-Stone Continent',
    skyPlaneY: 0,
  },
  air: {
    centerX: 392,
    centerZ: -324,
    spanX: 550,
    spanZ: 450,
    camOffset: [-22, 245, 290],
    minDist: 80,
    maxDist: 560,
    fogHex: 0x0d1f36,
    bgHex: 0x0d1f36,
    skyTop: 0xbce6ff,
    groundBounce: 0x1a3654,
    oceanBase: '#0e4575',
    oceanWave: '#38bdf8',
    oceanDark: '#0a2e52',
    label: 'Aetheris',
    subtitle: 'Act III · Sky & Sea Archipelago',
    skyPlaneY: 1.5,
  },
};

const ALL_RANKS: SettlementRank[] = ['hamlet', 'village', 'town', 'city', 'capital'];

function createPixelOceanTexture(
  baseHex: string,
  waveHex: string,
  darkHex: string
): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    // Crisp pixelated checkerboard & wave bands
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const h = ((x * 73856093) ^ (y * 19349663)) & 255;
        if (h < 28) {
          ctx.fillStyle = darkHex;
          ctx.fillRect(x, y, 2, 2);
        } else if (h > 232 && (y % 8 === 0 || y % 8 === 2)) {
          ctx.fillStyle = waveHex;
          ctx.fillRect(x, y, 6, 2);
        }
      }
    }
    // Diagonal crisp glint bars
    ctx.fillStyle = waveHex;
    ctx.fillRect(8, 14, 10, 2);
    ctx.fillRect(36, 40, 12, 2);
    ctx.fillRect(20, 56, 8, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  return tex;
}

function createPixelZoneTexture(colorHex: string, richness: 'rich' | 'abundant' | 'lean'): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const c = size / 2;
    const fillAlpha = richness === 'rich' ? 0.34 : richness === 'abundant' ? 0.24 : 0.16;
    const borderAlpha = richness === 'rich' ? 0.92 : richness === 'abundant' ? 0.72 : 0.45;
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const dx = (x + 1 - c) / c;
        const dy = (y + 1 - c) / c;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 0.97) continue;
        if (r >= 0.86) {
          // Crisp dashed pixel rim
          if (((x + y) / 2) % 3 !== 0 || richness === 'rich') {
            ctx.globalAlpha = borderAlpha;
            ctx.fillStyle = colorHex;
            ctx.fillRect(x, y, 2, 2);
          }
        } else {
          // Dithered pixel interior fill
          const hatch = ((x + y) / 2) % 4 === 0;
          if (hatch || (richness === 'rich' && ((x / 2) % 2 === 0 && (y / 2) % 2 === 0))) {
            ctx.globalAlpha = Math.min(0.6, fillAlpha + 0.18);
          } else {
            ctx.globalAlpha = fillAlpha * 0.65;
          }
          ctx.fillStyle = colorHex;
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

function disposeObject3D(obj: THREE.Object3D): void {
  const seenMats = new Set<THREE.Material>();
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenTex = new Set<THREE.Texture>();

  obj.traverse((child) => {
    const anyChild = child as THREE.Mesh;
    if (anyChild.geometry && !seenGeos.has(anyChild.geometry)) {
      seenGeos.add(anyChild.geometry);
      anyChild.geometry.dispose();
    }
    if (anyChild.material) {
      const mats = Array.isArray(anyChild.material)
        ? anyChild.material
        : [anyChild.material];
      for (const m of mats) {
        if (seenMats.has(m)) continue;
        seenMats.add(m);
        const rec = m as unknown as Record<string, unknown>;
        for (const k of ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'roughnessMap']) {
          const val = rec[k];
          if (val && (val as THREE.Texture).isTexture && !seenTex.has(val as THREE.Texture)) {
            seenTex.add(val as THREE.Texture);
            (val as THREE.Texture).dispose();
          }
        }
        m.dispose();
      }
    }
  });
}

function getSettlementAnchorY(
  s: SettlementDef,
  continentId: DeployableContinentId,
  chaosUnlocked: boolean
): number {
  if (continentId === 'air') {
    return typeof s.elevationY === 'number' ? s.elevationY + 2.5 : 18;
  }
  return Math.max(1.2, getTerrainHeight(s.position[0], s.position[1], chaosUnlocked) + 1.8);
}

export const CorpsDeployMapModal: React.FC<CorpsDeployMapModalProps> = ({
  state,
  corps,
  corpsList,
  initialRole,
  onConfirm,
  onClose,
}) => {
  const terraUnlocked = hasTerravoraUnlocked(state);
  const airUnlocked = hasAetherisUnlocked(state);

  const initialContinent: DeployableContinentId =
    corps.continentId === 'air' && airUnlocked
      ? 'air'
      : corps.continentId === 'earth' && terraUnlocked
      ? 'earth'
      : 'water';

  const [role, setRole] = useState<Exclude<ArmyCorpsRole, 'idle'>>(initialRole);
  const [continentId, setContinentId] = useState<DeployableContinentId>(initialContinent);
  const [showZones, setShowZones] = useState<boolean>(initialRole !== 'garrison');
  const [selectedSettlementId, setSelectedSettlementId] = useState<string | null>(
    initialRole === 'garrison' ? corps.targetSettlementId ?? null : null
  );
  const [selectedPin, setSelectedPin] = useState<{ x: number; z: number; y: number } | null>(() => {
    if (
      typeof corps.targetMapX === 'number' &&
      typeof corps.targetMapZ === 'number' &&
      initialRole !== 'garrison' &&
      corps.continentId === initialContinent
    ) {
      const y =
        initialContinent === 'air'
          ? 20
          : Math.max(0.8, getTerrainHeight(corps.targetMapX, corps.targetMapZ, terraUnlocked));
      return { x: corps.targetMapX, z: corps.targetMapZ, y };
    }
    return null;
  });
  const [hoveredSettlementId, setHoveredSettlementId] = useState<string | null>(null);
  const [hoveredZone, setHoveredZone] = useState<ResourceRichnessZone | null>(null);
  const [invalidHint, setInvalidHint] = useState<string | null>(null);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const overlayRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pinLabelRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<MapControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const pinGroupRef = useRef<THREE.Group | null>(null);
  const zoneOverlayGroupRef = useRef<THREE.Group | null>(null);
  const ringMeshesRef = useRef<Array<{ id: string; mat: THREE.MeshBasicMaterial; mesh: THREE.Mesh }>>([]);

  // Keep live interaction state in refs so Three.js event handlers never stale-close
  const roleRef = useRef(role);
  const selectedSettlementRef = useRef(selectedSettlementId);
  const hoveredSettlementRef = useRef(hoveredSettlementId);
  const selectedPinRef = useRef(selectedPin);
  const showZonesRef = useRef(showZones);
  roleRef.current = role;
  selectedSettlementRef.current = selectedSettlementId;
  hoveredSettlementRef.current = hoveredSettlementId;
  selectedPinRef.current = selectedPin;
  showZonesRef.current = showZones;

  const continentDef = useMemo(
    () => CONTINENTS.find((c) => c.id === continentId) ?? CONTINENTS[0],
    [continentId]
  );

  const settlements = useMemo(() => {
    const raw = continentDef.settlements ?? [];
    return raw.filter((s) => s.tier !== 'lore');
  }, [continentDef]);

  const hubSettlements = useMemo(
    () => settlements.filter((s) => isUpgradeableHubTier(s.tier)),
    [settlements]
  );

  const zones = useMemo(() => getZonesForContinent(continentId), [continentId]);

  const conqueredSet = useMemo(() => {
    const set = new Set<string>();
    for (const s of hubSettlements) {
      if (isHubConquered(s.id, s.tier, state)) {
        set.add(s.id);
      }
    }
    return set;
  }, [hubSettlements, state]);

  const protectorMap = useMemo(() => {
    const map = new Map<string, { id: string; name: string; rank: SettlementRank } | null>();
    for (const s of hubSettlements) {
      map.set(s.id, getProtectingCityForSettlement(s.id, hubSettlements));
    }
    return map;
  }, [hubSettlements]);

  const conqueredSetRef = useRef(conqueredSet);
  const hubSettlementsRef = useRef(hubSettlements);
  const protectorMapRef = useRef(protectorMap);
  const settlementsRef = useRef(settlements);
  conqueredSetRef.current = conqueredSet;
  hubSettlementsRef.current = hubSettlements;
  protectorMapRef.current = protectorMap;
  settlementsRef.current = settlements;

  // Derived selection info for footer
  const selectedSettlement = useMemo(
    () =>
      selectedSettlementId
        ? settlements.find((s) => s.id === selectedSettlementId) ?? null
        : null,
    [selectedSettlementId, settlements]
  );

  const activeZone = useMemo(() => {
    if (!selectedPin) return null;
    return getResourceZoneAt(continentId, selectedPin.x, selectedPin.z);
  }, [continentId, selectedPin]);

  const activeMultipliers = useMemo(
    () => getZoneScavengeMultipliers(activeZone),
    [activeZone]
  );

  const nearestSettlementForPin = useMemo(() => {
    if (!selectedPin) return null;
    let best: { s: SettlementDef; d2: number } | null = null;
    for (const s of settlements) {
      const dx = s.position[0] - selectedPin.x;
      const dz = s.position[1] - selectedPin.z;
      const d2 = dx * dx + dz * dz;
      if (!best || d2 < best.d2) best = { s, d2 };
    }
    return best && best.d2 < 34 * 34 ? best.s : null;
  }, [selectedPin, settlements]);

  const activeLocationLabel = useMemo(() => {
    if (role === 'garrison' && selectedSettlement) return selectedSettlement.name;
    if (selectedPin) {
      return getPlacementLocationLabel(
        continentId,
        selectedPin.x,
        selectedPin.z,
        activeZone,
        nearestSettlementForPin?.name ?? null
      );
    }
    return null;
  }, [role, selectedSettlement, selectedPin, continentId, activeZone, nearestSettlementForPin]);

  const hoveredSettlement = useMemo(
    () =>
      hoveredSettlementId
        ? settlements.find((s) => s.id === hoveredSettlementId) ?? null
        : null,
    [hoveredSettlementId, settlements]
  );

  const showHint = (msg: string) => {
    setInvalidHint(msg);
  };

  useEffect(() => {
    if (!invalidHint) return;
    const t = window.setTimeout(() => setInvalidHint(null), 2600);
    return () => window.clearTimeout(t);
  }, [invalidHint]);

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const spec = CONTINENT_SPECS[continentId];
    ctrl.target.set(spec.centerX, continentId === 'air' ? 12 : 0, spec.centerZ);
    cam.position.set(
      spec.centerX + spec.camOffset[0],
      spec.camOffset[1],
      spec.centerZ + spec.camOffset[2]
    );
    ctrl.update();
    requestRenderRef.current();
  };

  // Switch role handler
  const handleSelectRole = (nextRole: Exclude<ArmyCorpsRole, 'idle'>) => {
    setRole(nextRole);
    setInvalidHint(null);
    if (nextRole === 'scavenge') {
      setShowZones(true);
    }
    if (nextRole === 'garrison') {
      setShowZones(false);
      // Only keep selected settlement if conquered & defendable (City or Capital)
      if (
        selectedSettlementId &&
        (!conqueredSet.has(selectedSettlementId) ||
          !isDefendableSettlementRank(
            getSettlementRank(
              selectedSettlementId,
              hubSettlements.find((s) => s.id === selectedSettlementId)?.tier
            )
          ))
      ) {
        setSelectedSettlementId(null);
      }
    }
  };

  // Switch continent handler
  const handleSelectContinent = (nextCont: DeployableContinentId) => {
    if (nextCont === 'earth' && !terraUnlocked) {
      showHint('Complete Act I to unlock Terravora.');
      return;
    }
    if (nextCont === 'air' && !airUnlocked) {
      showHint('Complete Act II to unlock Aetheris.');
      return;
    }
    if (nextCont === continentId) return;
    setContinentId(nextCont);
    setHoveredSettlementId(null);
    setHoveredZone(null);
    setInvalidHint(null);
    if (corps.continentId === nextCont && corps.targetSettlementId && role === 'garrison') {
      setSelectedSettlementId(corps.targetSettlementId);
    } else {
      setSelectedSettlementId(null);
    }
    if (
      corps.continentId === nextCont &&
      typeof corps.targetMapX === 'number' &&
      typeof corps.targetMapZ === 'number' &&
      role !== 'garrison'
    ) {
      const y =
        nextCont === 'air'
          ? 20
          : Math.max(0.8, getTerrainHeight(corps.targetMapX, corps.targetMapZ, terraUnlocked));
      setSelectedPin({ x: corps.targetMapX, z: corps.targetMapZ, y });
    } else {
      setSelectedPin(null);
    }
  };

  // Update pin & ring visuals without rebuilding the entire 3D scene
  useEffect(() => {
    if (zoneOverlayGroupRef.current) {
      zoneOverlayGroupRef.current.visible = showZones;
    }
    if (pinGroupRef.current) {
      const shouldShowPin = Boolean(selectedPin && role !== 'garrison');
      pinGroupRef.current.visible = shouldShowPin;
      if (selectedPin) {
        pinGroupRef.current.position.set(selectedPin.x, selectedPin.y, selectedPin.z);
        const flagMesh = pinGroupRef.current.getObjectByName('pinFlag') as THREE.Mesh | undefined;
        const baseRing = pinGroupRef.current.getObjectByName('pinRing') as THREE.Mesh | undefined;
        const accent = role === 'patrol' ? 0x34d399 : 0x38bdf8;
        if (flagMesh) {
          (flagMesh.material as THREE.MeshBasicMaterial).color.setHex(accent);
        }
        if (baseRing) {
          (baseRing.material as THREE.MeshBasicMaterial).color.setHex(accent);
        }
      }
    }
    for (const entry of ringMeshesRef.current) {
      const sDef = hubSettlements.find((s) => s.id === entry.id);
      if (!sDef) continue;
      const rank = getSettlementRank(sDef.id, sDef.tier);
      const isConq = conqueredSet.has(sDef.id);
      const canDef = isDefendableSettlementRank(rank);
      const isSel = selectedSettlementId === sDef.id;
      const isHov = hoveredSettlementId === sDef.id;
      const hasDef = Boolean(getCorpsGarrisonedAt(corpsList, sDef.id));

      if (isSel) {
        entry.mat.color.setHex(0xfde047);
        entry.mat.opacity = 0.96;
        entry.mesh.scale.setScalar(1.25);
      } else if (isHov) {
        entry.mat.color.setHex(role === 'garrison' && (!isConq || !canDef) ? 0xf87171 : 0x7dd3fc);
        entry.mat.opacity = 0.9;
        entry.mesh.scale.setScalar(1.15);
      } else if (role === 'garrison') {
        if (isConq && canDef) {
          entry.mat.color.setHex(hasDef ? 0x34d399 : 0xfbbf24);
          entry.mat.opacity = 0.85;
          entry.mesh.scale.setScalar(1.0);
        } else {
          entry.mat.color.setHex(0x475569);
          entry.mat.opacity = 0.35;
          entry.mesh.scale.setScalar(0.8);
        }
      } else {
        entry.mat.color.setHex(canDef ? 0xfbbf24 : 0x94a3b8);
        entry.mat.opacity = isConq ? 0.52 : 0.25;
        entry.mesh.scale.setScalar(0.95);
      }
    }
    requestRenderRef.current();
  }, [
    role,
    showZones,
    selectedPin,
    selectedSettlementId,
    hoveredSettlementId,
    hubSettlements,
    conqueredSet,
    corpsList,
  ]);

  // Main Three.js per-continent scene mount (rebuilds ONLY when switching continents)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const spec = CONTINENT_SPECS[continentId];
    const bounds = DEPLOY_MAP_BOUNDS[continentId];
    const chaosUnlocked = terraUnlocked;
    const isReclaimed = state.reclaimedContinents.includes(continentId);

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const computePixelDims = (cw: number, ch: number) => {
      // Deliberately pixelated resolution for authentic 16-bit 3D voxel look & snappy pop-up FPS
      const scale = isSoftwareGl ? 0.44 : 0.56;
      return {
        pw: Math.min(640, Math.max(280, Math.round(cw * scale))),
        ph: Math.min(420, Math.max(200, Math.round(ch * scale))),
      };
    };

    const cw = Math.max(300, container.clientWidth);
    const ch = Math.max(240, container.clientHeight);
    const { pw, ph } = computePixelDims(cw, ch);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(spec.bgHex);
    scene.fog = new THREE.FogExp2(spec.fogHex, continentId === 'air' ? 0.00055 : 0.00068);

    const camera = new THREE.PerspectiveCamera(42, cw / ch, 2, 1800);
    camera.position.set(
      spec.centerX + spec.camOffset[0],
      spec.camOffset[1],
      spec.centerZ + spec.camOffset[2]
    );
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(pw, ph, false);
    renderer.domElement.className = 'w-full h-full block cursor-crosshair';
    renderer.domElement.style.imageRendering = 'pixelated';
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Environment reflections per Three.js skill guidance
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Warm key + cool sky/ground fill
    const hemi = new THREE.HemisphereLight(spec.skyTop, spec.groundBounce, 1.15);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffe6ba, 1.75);
    keyLight.position.set(spec.centerX - 110, 180, spec.centerZ + 120);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(continentId === 'air' ? 0x38bdf8 : 0x60a5fa, 0.55);
    rimLight.position.set(spec.centerX + 130, 80, spec.centerZ - 120);
    scene.add(rimLight);

    // Controls tuned for crisp single-continent tactical inspection
    const controls = new MapControls(camera, renderer.domElement);
    controls.target.set(spec.centerX, continentId === 'air' ? 12 : 0, spec.centerZ);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.09;
    controls.screenSpacePanning = false;
    controls.minDistance = spec.minDist;
    controls.maxDistance = spec.maxDist;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = 1.18;
    controls.panSpeed = 1.1;
    controls.zoomSpeed = 1.2;
    controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    controls.update();
    controlsRef.current = controls;

    // 1. Pixelated ocean backdrop strictly clipped around the active continent
    const oceanTex = createPixelOceanTexture(spec.oceanBase, spec.oceanWave, spec.oceanDark);
    const oceanGeo = new THREE.PlaneGeometry(spec.spanX * 1.45, spec.spanZ * 1.45);
    const oceanMat = new THREE.MeshStandardMaterial({
      map: oceanTex,
      roughness: 0.72,
      metalness: 0.14,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(spec.centerX, 0.04, spec.centerZ);
    scene.add(oceanMesh);

    // 2. Per-continent terrain patch sampled directly from the real worldTerrain math
    const segX = continentId === 'air' ? 28 : 74;
    const segZ = continentId === 'air' ? 22 : 58;
    const terrainGeo = new THREE.PlaneGeometry(spec.spanX, spec.spanZ, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);
    terrainGeo.translate(spec.centerX, 0, spec.centerZ);
    const pos = terrainGeo.attributes.position;
    const heights = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const h = getTerrainHeight(vx, vz, chaosUnlocked);
      heights[i] = h;
      pos.setY(i, h);
    }
    terrainGeo.computeVertexNormals();
    const normals = terrainGeo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const tmpCol = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const slope = 1 - Math.max(0, normals.getY(i));
      getTerrainColor(vx, vz, heights[i], slope, state.reclaimedContinents, tmpCol);
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // 3. Real 3D Continent Landmark & Settlements (identical to the main World Map!)
    const builtLandmark = buildContinentLandmark(continentDef, isReclaimed, chaosUnlocked);
    scene.add(builtLandmark.group);

    // Invisible picking plane for Aetheris sky-island free placement
    const skyPickGeo = new THREE.PlaneGeometry(spec.spanX, spec.spanZ);
    const skyPickMat = new THREE.MeshBasicMaterial({ visible: false });
    const skyPickPlane = new THREE.Mesh(skyPickGeo, skyPickMat);
    skyPickPlane.rotation.x = -Math.PI / 2;
    skyPickPlane.position.set(spec.centerX, continentId === 'air' ? 16 : 0.2, spec.centerZ);
    scene.add(skyPickPlane);

    // 4. Pop-up ONLY Resource Richness Zone Decals (pixelated elliptic pads with dashed borders)
    const zoneOverlayGroup = new THREE.Group();
    zoneOverlayGroup.visible = showZonesRef.current;
    const continentZones = getZonesForContinent(continentId);
    for (const z of continentZones) {
      const zTex = createPixelZoneTexture(z.color, z.richness);
      const zGeo = new THREE.PlaneGeometry(z.rx * 2, z.rz * 2);
      const zMat = new THREE.MeshBasicMaterial({
        map: zTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const zMesh = new THREE.Mesh(zGeo, zMat);
      zMesh.rotation.x = -Math.PI / 2;
      zMesh.rotation.z = -((z.rotationDeg ?? 0) * Math.PI) / 180;
      const sampleH =
        continentId === 'air'
          ? z.id === 'air_gold_south' || z.id === 'air_stone_southeast'
            ? 3.8
            : 18.5
          : Math.max(0.7, getTerrainHeight(z.cx, z.cz, chaosUnlocked) + 1.15);
      zMesh.position.set(z.cx, sampleH, z.cz);
      zMesh.renderOrder = 3;
      zoneOverlayGroup.add(zMesh);
    }
    scene.add(zoneOverlayGroup);
    zoneOverlayGroupRef.current = zoneOverlayGroup;

    // 5. Settlement tactical rings + raycast hitbox cylinders
    const markerGroup = new THREE.Group();
    const hitMeshes: THREE.Mesh[] = [];
    const rings: Array<{ id: string; mat: THREE.MeshBasicMaterial; mesh: THREE.Mesh }> = [];
    const ringGeoCache = {
      capital: new THREE.RingGeometry(8.2, 11.4, 8),
      city: new THREE.RingGeometry(6.4, 8.9, 8),
      other: new THREE.RingGeometry(4.2, 6.0, 8),
    };
    const hitGeoBig = new THREE.CylinderGeometry(11, 11, 14, 8);
    const hitGeoMed = new THREE.CylinderGeometry(8.2, 8.2, 12, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (const s of hubSettlementsRef.current) {
      const rank = getSettlementRank(s.id, s.tier);
      const y = getSettlementAnchorY(s, continentId, chaosUnlocked);
      const rGeo =
        rank === 'capital'
          ? ringGeoCache.capital
          : rank === 'city'
          ? ringGeoCache.city
          : ringGeoCache.other;
      const rMat = new THREE.MeshBasicMaterial({
        color: rank === 'capital' || rank === 'city' ? 0xfbbf24 : 0x94a3b8,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(s.position[0], y - 0.5, s.position[1]);
      rMesh.renderOrder = 5;
      markerGroup.add(rMesh);
      rings.push({ id: s.id, mat: rMat, mesh: rMesh });

      const hit = new THREE.Mesh(
        rank === 'capital' || rank === 'city' ? hitGeoBig : hitGeoMed,
        hitMat
      );
      hit.position.set(s.position[0], y + 3, s.position[1]);
      hit.userData = { settlementId: s.id };
      markerGroup.add(hit);
      hitMeshes.push(hit);
    }
    scene.add(markerGroup);
    ringMeshesRef.current = rings;

    // 6. Voxel 3D Deployment Pin (for Patrol & Scavenge free placement)
    const pinGroup = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.4 });
    const pole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 14, 1.1), poleMat);
    pole.position.y = 7;
    const flagMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const flag = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 0.9), flagMat);
    flag.name = 'pinFlag';
    flag.position.set(3.8, 11.4, 0);
    const finial = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.1, 2.1),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    finial.position.y = 14.5;
    const pinRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pinRing = new THREE.Mesh(new THREE.RingGeometry(4.2, 6.2, 4), pinRingMat);
    pinRing.name = 'pinRing';
    pinRing.rotation.x = -Math.PI / 2;
    pinRing.rotation.z = Math.PI / 4;
    pinRing.position.y = 0.8;
    pinGroup.add(pole, flag, finial, pinRing);
    pinGroup.visible = Boolean(selectedPinRef.current && roleRef.current !== 'garrison');
    if (selectedPinRef.current) {
      pinGroup.position.set(
        selectedPinRef.current.x,
        selectedPinRef.current.y,
        selectedPinRef.current.z
      );
    }
    scene.add(pinGroup);
    pinGroupRef.current = pinGroup;

    // Pre-allocated scratch math for zero-allocation projection & raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const projVec = new THREE.Vector3();

    const updateProjectedOverlays = () => {
      const rect = renderer.domElement.getBoundingClientRect();
      const w = rect.width || cw;
      const h = rect.height || ch;

      for (const s of settlementsRef.current) {
        const el = overlayRefs.current[s.id];
        if (!el) continue;
        const ay = getSettlementAnchorY(s, continentId, chaosUnlocked) + 5.5;
        projVec.set(s.position[0], ay, s.position[1]).project(camera);
        if (projVec.z < -1 || projVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const inView = sx > -40 && sx < w + 40 && sy > -30 && sy < h + 30;
        if (!inView) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
      }

      if (pinLabelRef.current) {
        const p = selectedPinRef.current;
        if (!p || roleRef.current === 'garrison') {
          pinLabelRef.current.style.opacity = '0';
        } else {
          projVec.set(p.x, p.y + 18, p.z).project(camera);
          if (projVec.z < -1 || projVec.z > 1) {
            pinLabelRef.current.style.opacity = '0';
          } else {
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            pinLabelRef.current.style.opacity = '1';
            pinLabelRef.current.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
          }
        }
      }
    };

    // Coalesced on-demand renderer (0 CPU/GPU when idle inside pop-up)
    let rafId = 0;
    let renderQueued = false;
    let disposed = false;

    const renderNow = () => {
      if (disposed) return;
      renderQueued = false;
      // Keep camera target inside generous continent bounds
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, bounds.minX - 60, bounds.maxX + 60);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, bounds.minZ - 60, bounds.maxZ + 60);
      controls.target.y = continentId === 'air' ? 12 : 0;
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      updateProjectedOverlays();
    };

    const requestRender = () => {
      if (disposed || renderQueued) return;
      renderQueued = true;
      if (isSoftwareGl) {
        rafId = window.requestAnimationFrame(() => {
          window.setTimeout(renderNow, 16);
        });
      } else {
        rafId = window.requestAnimationFrame(renderNow);
      }
    };
    requestRenderRef.current = requestRender;

    const onControlsChange = () => requestRender();
    controls.addEventListener('change', onControlsChange);

    // Sync ring state immediately for newly mounted continent
    for (const entry of rings) {
      const sDef = hubSettlementsRef.current.find((s) => s.id === entry.id);
      if (!sDef) continue;
      const rank = getSettlementRank(sDef.id, sDef.tier);
      const isConq = conqueredSetRef.current.has(sDef.id);
      const canDef = isDefendableSettlementRank(rank);
      const isSel = selectedSettlementRef.current === sDef.id;
      if (isSel) {
        entry.mat.color.setHex(0xfde047);
        entry.mat.opacity = 0.96;
        entry.mesh.scale.setScalar(1.25);
      } else if (roleRef.current === 'garrison') {
        entry.mat.color.setHex(isConq && canDef ? 0xfbbf24 : 0x475569);
        entry.mat.opacity = isConq && canDef ? 0.85 : 0.35;
      } else {
        entry.mat.color.setHex(canDef ? 0xfbbf24 : 0x94a3b8);
        entry.mat.opacity = isConq ? 0.52 : 0.25;
      }
    }

    // Pointer picking (distinguish click from drag)
    let downX = 0;
    let downY = 0;
    let lastHoverTs = 0;

    const updateNdc = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 60) return;
      lastHoverTs = now;
      updateNdc(ev);
      raycaster.setFromCamera(pointerNdc, camera);
      const sHits = raycaster.intersectObjects(hitMeshes, false);
      if (sHits.length > 0) {
        const sid = sHits[0].object.userData.settlementId as string;
        if (sid !== hoveredSettlementRef.current) {
          setHoveredSettlementId(sid);
          setHoveredZone(null);
        }
        return;
      }
      if (hoveredSettlementRef.current) setHoveredSettlementId(null);
      if (showZonesRef.current) {
        const tHits = raycaster.intersectObject(
          continentId === 'air' ? skyPickPlane : terrainMesh,
          false
        );
        if (tHits.length > 0) {
          const pt = tHits[0].point;
          const z = getResourceZoneAt(continentId, pt.x, pt.z);
          setHoveredZone(z);
        } else {
          setHoveredZone(null);
        }
      } else {
        setHoveredZone(null);
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      const dist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (dist > 6) return; // Was a drag/pan, not a click

      updateNdc(ev);
      raycaster.setFromCamera(pointerNdc, camera);
      const activeRole = roleRef.current;

      // 1. Check settlement hitboxes first
      const sHits = raycaster.intersectObjects(hitMeshes, false);
      if (sHits.length > 0) {
        const sid = sHits[0].object.userData.settlementId as string;
        const sDef = hubSettlementsRef.current.find((s) => s.id === sid);
        if (sDef) {
          if (activeRole === 'garrison') {
            const rank = getSettlementRank(sDef.id, sDef.tier);
            if (!isDefendableSettlementRank(rank)) {
              const prot = protectorMapRef.current.get(sDef.id);
              setInvalidHint(
                prot
                  ? `${sDef.name} is a ${SETTLEMENT_RANK_META[rank].label} — protected by ${prot.name}. Garrison Cities or Capitals only.`
                  : `${sDef.name} cannot be garrisoned. Only Cities and Capitals can be defended.`
              );
              return;
            }
            if (!conqueredSetRef.current.has(sDef.id)) {
              setInvalidHint(`${sDef.name} is not liberated yet.`);
              return;
            }
            setSelectedSettlementId(sDef.id);
            setInvalidHint(null);
            return;
          } else {
            // In Patrol/Scavenge mode, clicking a settlement pins directly beside it
            const py = getSettlementAnchorY(sDef, continentId, chaosUnlocked);
            setSelectedPin({ x: sDef.position[0], z: sDef.position[1], y: py });
            setInvalidHint(null);
            return;
          }
        }
      }

      // 2. Free-click land / sky placement (Patrol & Scavenge)
      if (activeRole === 'garrison') {
        setInvalidHint('Click a liberated City or Capital to assign a Garrison.');
        return;
      }

      const pickTarget = continentId === 'air' ? skyPickPlane : terrainMesh;
      const gHits = raycaster.intersectObject(pickTarget, false);
      if (gHits.length === 0) return;
      const pt = gHits[0].point;

      const validLand =
        continentId === 'air'
          ? pt.x >= bounds.minX - 10 &&
            pt.x <= bounds.maxX + 10 &&
            pt.z >= bounds.minZ - 10 &&
            pt.z <= bounds.maxZ + 10
          : isPointInContinentLand(continentId, pt.x, pt.z) ||
            getTerrainHeight(pt.x, pt.z, chaosUnlocked) > 0.35;

      if (!validLand) {
        setInvalidHint(
          continentId === 'air'
            ? 'Click inside the Aetheris sky-archipelago to drop a corps pin.'
            : 'Click on land inside the continent to drop a corps pin.'
        );
        return;
      }

      const pinY =
        continentId === 'air'
          ? Math.max(4, pt.y)
          : Math.max(0.8, getTerrainHeight(pt.x, pt.z, chaosUnlocked));
      setSelectedPin({ x: pt.x, z: pt.z, y: pinY });
      setInvalidHint(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const onResize = () => {
      if (!container || disposed) return;
      const nw = Math.max(300, container.clientWidth);
      const nh = Math.max(240, container.clientHeight);
      const dims = computePixelDims(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(dims.pw, dims.ph, false);
      requestRender();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Initial frame draw
    renderNow();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      disposeObject3D(builtLandmark.group);
      disposeObject3D(zoneOverlayGroup);
      disposeObject3D(markerGroup);
      disposeObject3D(pinGroup);
      oceanGeo.dispose();
      oceanMat.dispose();
      oceanTex.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      skyPickGeo.dispose();
      skyPickMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      pinGroupRef.current = null;
      zoneOverlayGroupRef.current = null;
      ringMeshesRef.current = [];
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [continentId, continentDef, terraUnlocked, state.reclaimedContinents]);

  const canConfirm =
    role === 'garrison'
      ? Boolean(
          selectedSettlement &&
            conqueredSet.has(selectedSettlement.id) &&
            isDefendableSettlementRank(getSettlementRank(selectedSettlement.id, selectedSettlement.tier))
        )
      : Boolean(selectedPin);

  const handleConfirm = () => {
    if (!canConfirm) return;
    if (role === 'garrison' && selectedSettlement) {
      onConfirm('garrison', continentId, selectedSettlement.id, {
        mapX: selectedSettlement.position[0],
        mapZ: selectedSettlement.position[1],
        locationLabel: selectedSettlement.name,
        scavengeZoneId: null,
      });
    } else if (selectedPin) {
      onConfirm(role, continentId, null, {
        mapX: Number(selectedPin.x.toFixed(1)),
        mapZ: Number(selectedPin.z.toFixed(1)),
        locationLabel:
          activeLocationLabel ?? `${CONTINENT_SPECS[continentId].label} Sector`,
        scavengeZoneId: role === 'scavenge' ? activeZone?.id ?? null : null,
      });
    }
    onClose();
  };

  const roleMeta = ARMY_CORPS_ROLE_META[role];
  const hoveredDef = hoveredSettlement
    ? getSettlementRank(hoveredSettlement.id, hoveredSettlement.tier)
    : null;
  const hoveredProtector = hoveredSettlement
    ? protectorMap.get(hoveredSettlement.id) ?? null
    : null;
  const hoveredZoneObj = hoveredZone ? getResourceZoneById(hoveredZone.id) : null;

  return (
    <div
      className="fixed inset-0 z-[180] bg-black/80 flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1160px] h-[90vh] max-h-[820px] rounded-2xl bg-[#0D1320] border-2 border-amber-500/70 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-3.5 py-2.5 bg-[#121A2B] border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ArmyCorpsLogo
              emblemColor={corps.emblemColor}
              emblemShape={corps.emblemShape}
              tier={corps.tier}
              role={role}
              size={34}
              showTier
            />
            <div className="min-w-0 leading-tight">
              <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate">
                {corps.name}
              </div>
              <div className="text-[10px] font-bold text-slate-400">
                {getCorpsTroopCount(corps)} Troops · 3D Tactical Continent Map
              </div>
            </div>
          </div>

          {/* Role Mode Switcher */}
          <div className="flex items-center gap-1 flex-wrap">
            {(['garrison', 'patrol', 'scavenge'] as const).map((rk) => {
              const rm = ARMY_CORPS_ROLE_META[rk];
              const active = role === rk;
              return (
                <button
                  key={rk}
                  type="button"
                  onClick={() => handleSelectRole(rk)}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1.5 transition ${
                    active
                      ? 'text-[#0B0E14] border-[#0B0E14]'
                      : 'bg-[#172133] border-slate-700 text-slate-300 hover:text-white'
                  }`}
                  style={active ? { backgroundColor: rm.accent } : undefined}
                >
                  <ArmyCorpsRoleLogo
                    role={rk}
                    size={12}
                    color={active ? '#0B0E14' : rm.accent}
                  />
                  <span>{rm.label}</span>
                </button>
              );
            })}
          </div>

          {/* Continent Tabs (1 Continent Loaded at a Time) */}
          <div className="flex items-center gap-1">
            {(['water', 'earth', 'air'] as DeployableContinentId[]).map((cid) => {
              const locked =
                (cid === 'earth' && !terraUnlocked) || (cid === 'air' && !airUnlocked);
              const active = continentId === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => handleSelectContinent(cid)}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1 transition ${
                    active
                      ? 'bg-sky-400 border-[#0B0E14] text-[#0B0E14]'
                      : locked
                      ? 'bg-[#101622] border-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-[#172133] border-slate-700 text-slate-200 hover:border-sky-400/70'
                  }`}
                  title={
                    locked
                      ? `${CONTINENT_SPECS[cid].label} locked`
                      : CONTINENT_SPECS[cid].subtitle
                  }
                >
                  {locked && <Lock className="w-2.5 h-2.5" />}
                  <span>{CONTINENT_SPECS[cid].label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={resetCamera}
              className="p-1.5 rounded-lg bg-[#172133] border border-slate-700 text-slate-300 hover:text-white"
              title="Reset 3D camera view"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#1E2638] border border-slate-700 text-slate-300 hover:text-white"
              aria-label="Close deployment map"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-bar: Classification Legend & Survey Toggle */}
        <div className="px-3.5 py-1.5 bg-[#0A101B] border-b border-slate-800/90 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            {ALL_RANKS.map((rk) => {
              const defendable = isDefendableSettlementRank(rk);
              return (
                <span
                  key={rk}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                    defendable
                      ? 'bg-[#171E2C] border-amber-500/50 text-amber-100'
                      : 'bg-[#101622] border-slate-800 text-slate-400'
                  }`}
                  title={
                    defendable
                      ? `${SETTLEMENT_RANK_META[rk].label}: Can be directly garrisoned`
                      : `${SETTLEMENT_RANK_META[rk].label}: Protected by nearest City/Capital`
                  }
                >
                  <SettlementRankLogo rank={rk} size={13} />
                  <span>{SETTLEMENT_RANK_META[rk].label}</span>
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowZones((v) => !v)}
              className={`px-2.5 py-0.5 rounded border text-[10px] font-extrabold inline-flex items-center gap-1 transition ${
                showZones
                  ? 'bg-emerald-950 border-emerald-400/80 text-emerald-200'
                  : 'bg-[#141C2B] border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle resource richness zones (only shown inside this pop-up map)"
            >
              {showZones ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>Survey Zones</span>
            </button>
            <span className="hidden md:inline text-[9px] text-slate-400 font-semibold">
              Click: Place · Drag: Pan · Right-Drag: Rotate · Scroll: Zoom
            </span>
          </div>
        </div>

        {/* 3D Viewport Area (Dedicated Canvas Container — Zero backdrop-filter over WebGL) */}
        <div className="relative flex-1 min-h-[260px] overflow-hidden bg-[#0B1628]">
          <div ref={mountRef} className="w-full h-full" />

          {/* Projected Pixelated Settlement Classification Markers */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {settlements.map((s) => {
              const rank = getSettlementRank(s.id, s.tier);
              const isHub = isUpgradeableHubTier(s.tier);
              const isConq = isHub && conqueredSet.has(s.id);
              const canDef = isHub && isDefendableSettlementRank(rank);
              const defender = isHub ? getCorpsGarrisonedAt(corpsList, s.id) : null;
              const isSel = selectedSettlementId === s.id;
              const isHov = hoveredSettlementId === s.id;
              const protector = isHub ? protectorMap.get(s.id) ?? null : null;
              const threat = state.townThreats?.[s.id];
              const isCaptured = threat?.status === 'captured';
              const isUnderRaid = threat?.status === 'raid';

              if (!isHub && !isHov) return null;

              const dimForGarrison = role === 'garrison' && (!isConq || !canDef);

              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    overlayRefs.current[s.id] = el;
                  }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (role === 'garrison') {
                      if (!canDef) {
                        showHint(
                          protector
                            ? `${s.name} is a ${SETTLEMENT_RANK_META[rank].label} — protected by ${protector.name}.`
                            : `${s.name} cannot be garrisoned. Choose a City or Capital.`
                        );
                        return;
                      }
                      if (!isConq) {
                        showHint(`${s.name} is not liberated yet.`);
                        return;
                      }
                      setSelectedSettlementId(s.id);
                      setInvalidHint(null);
                    } else {
                      const py = getSettlementAnchorY(s, continentId, terraUnlocked);
                      setSelectedPin({ x: s.position[0], z: s.position[1], y: py });
                      setInvalidHint(null);
                    }
                  }}
                  onMouseEnter={() => {
                    setHoveredSettlementId(s.id);
                    setHoveredZone(null);
                  }}
                  onMouseLeave={() => {
                    if (hoveredSettlementId === s.id) setHoveredSettlementId(null);
                  }}
                  className={`absolute top-0 left-0 flex flex-col items-center gap-0.5 transition-opacity ${
                    dimForGarrison ? 'opacity-65' : ''
                  }`}
                  style={{ willChange: 'transform' }}
                >
                  <div
                    className={`px-1 py-0.5 rounded border inline-flex items-center gap-1 shadow-md ${
                      isSel
                        ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                        : isCaptured
                        ? 'bg-rose-950 border-rose-400 text-rose-100'
                        : isUnderRaid
                        ? 'bg-amber-950 border-amber-400 text-amber-100'
                        : canDef && isConq
                        ? 'bg-[#0B1220] border-amber-400/80 text-white'
                        : 'bg-[#0B101B] border-slate-700 text-slate-300'
                    }`}
                  >
                    <SettlementRankLogo rank={rank} size={canDef ? 15 : 12} />
                    {(canDef || isSel || isHov) && (
                      <span className="text-[9px] font-extrabold whitespace-nowrap leading-none max-w-[110px] truncate">
                        {s.name}
                      </span>
                    )}
                    {isCaptured && <span className="text-[8px] font-extrabold text-rose-300">!</span>}
                    {defender && !isSel && (
                      <span
                        className="px-1 rounded bg-emerald-900 border border-emerald-400/70 text-[8px] font-extrabold text-emerald-200 leading-tight"
                        title={`Garrisoned by ${defender.name}`}
                      >
                        {defender.shortLabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Projected Active Corps Pin Tag */}
            <div
              ref={pinLabelRef}
              className="absolute top-0 left-0 px-2 py-0.5 rounded border-2 bg-[#0B1220] text-[9px] font-extrabold text-white whitespace-nowrap shadow-md pointer-events-none"
              style={{
                borderColor: role === 'patrol' ? '#34D399' : '#38BDF8',
                opacity: 0,
                willChange: 'transform',
              }}
            >
              {corps.shortLabel} · {roleMeta.label}
            </div>
          </div>

          {/* Solid Corner Readout for Hover / Survey Info (No backdrop-filter!) */}
          {(hoveredSettlement || hoveredZoneObj || invalidHint) && (
            <div className="absolute top-3 left-3 max-w-[290px] rounded-xl bg-[#0C1322] border border-slate-700 p-2.5 shadow-xl pointer-events-none space-y-1">
              {invalidHint && (
                <div className="text-[10px] font-extrabold text-rose-300 leading-snug">
                  {invalidHint}
                </div>
              )}
              {!invalidHint && hoveredSettlement && hoveredDef && (
                <>
                  <div className="flex items-center gap-1.5">
                    <SettlementRankLogo rank={hoveredDef} size={18} withFrame />
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] font-extrabold text-white truncate">
                        {hoveredSettlement.name}
                      </div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase">
                        {SETTLEMENT_RANK_META[hoveredDef].label}
                        {conqueredSet.has(hoveredSettlement.id) ? ' · Liberated' : ' · Unconquered'}
                      </div>
                    </div>
                  </div>
                  {isDefendableSettlementRank(hoveredDef) ? (
                    <div className="text-[9px] font-bold text-amber-300 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      <span>Defendable stronghold — can be garrisoned.</span>
                    </div>
                  ) : (
                    <div className="text-[9px] font-bold text-slate-300">
                      {hoveredProtector
                        ? state.townThreats?.[hoveredProtector.id]?.status === 'captured'
                          ? `EXPOSED — ${hoveredProtector.name} has fallen!`
                          : `Shielded by ${hoveredProtector.name}. Only attacked if it falls.`
                        : 'Cannot be directly garrisoned.'}
                    </div>
                  )}
                </>
              )}
              {!invalidHint && !hoveredSettlement && hoveredZoneObj && (
                <>
                  <div className="flex items-center gap-1.5">
                    <ResourceSprite
                      kind={SCAVENGE_RESOURCE_META[hoveredZoneObj.resource].sprite}
                      size={16}
                      interactive={false}
                    />
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] font-extrabold text-white truncate">
                        {hoveredZoneObj.name}
                      </div>
                      <div className="text-[9px] font-bold uppercase" style={{ color: hoveredZoneObj.color }}>
                        {hoveredZoneObj.richness} {SCAVENGE_RESOURCE_META[hoveredZoneObj.resource].label}
                      </div>
                    </div>
                  </div>
                  <div className="text-[9px] text-slate-300 leading-snug">
                    {hoveredZoneObj.description}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Compact Resource Zone Strip when Survey is ON */}
          {showZones && zones.length > 0 && (
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center gap-1.5 flex-wrap pointer-events-none">
              {zones.map((z) => {
                const rm = SCAVENGE_RESOURCE_META[z.resource];
                return (
                  <span
                    key={z.id}
                    className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold inline-flex items-center gap-1 ${z.badgeCls}`}
                  >
                    <ResourceSprite kind={rm.sprite} size={10} interactive={false} />
                    <span>
                      {z.richness === 'rich' ? 'Rich' : z.richness === 'abundant' ? '+' : 'Lean'}{' '}
                      {rm.shortLabel}
                    </span>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Confirm Bar */}
        <div className="px-3.5 py-2.5 bg-[#121A2B] border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
            {role === 'garrison' ? (
              selectedSettlement ? (
                <div className="flex items-center gap-2 min-w-0">
                  <SettlementRankLogo
                    rank={getSettlementRank(selectedSettlement.id, selectedSettlement.tier)}
                    size={22}
                    withFrame
                  />
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-extrabold text-white truncate">
                      {selectedSettlement.name}
                    </div>
                    <div className="text-[10px] text-amber-300 font-bold">
                      {
                        SETTLEMENT_RANK_META[
                          getSettlementRank(selectedSettlement.id, selectedSettlement.tier)
                        ].label
                      }{' '}
                      · Garrison Ready
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-slate-300 font-bold inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Select a liberated City or Capital on the 3D map to garrison.</span>
                </div>
              )
            ) : selectedPin ? (
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-white">
                  <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: roleMeta.accent }} />
                  <span className="truncate max-w-[240px]">
                    {activeLocationLabel ?? `${CONTINENT_SPECS[continentId].label} Pin`}
                  </span>
                </span>
                {role === 'scavenge' && activeMultipliers.summaryChips.length > 0 ? (
                  <div className="flex items-center gap-1 flex-wrap">
                    {activeMultipliers.summaryChips.map((chip, idx) => (
                      <span
                        key={`${chip.resource}_${idx}`}
                        className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold inline-flex items-center gap-1 ${
                          chip.positive
                            ? 'bg-emerald-950 border-emerald-400/70 text-emerald-200'
                            : 'bg-slate-900 border-slate-600 text-slate-400'
                        }`}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        {chip.label}
                      </span>
                    ))}
                  </div>
                ) : role === 'scavenge' ? (
                  <span className="text-[10px] font-bold text-slate-400">
                    Standard terrain yields (toggle Survey Zones for rich spots)
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-emerald-300 inline-flex items-center gap-1">
                    <Compass className="w-3 h-3" />
                    Patrol slows mercenaries &amp; gathers spoils
                  </span>
                )}
              </div>
            ) : (
              <div className="text-[11px] text-slate-300 font-bold inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: roleMeta.accent }} />
                <span>
                  Click anywhere on the {CONTINENT_SPECS[continentId].label} 3D map to drop your{' '}
                  {roleMeta.label.toLowerCase()} flag.
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-[#1A2438] border border-slate-700 text-xs font-extrabold text-slate-200 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="px-4 py-1.5 rounded-lg border border-[#0B0E14] text-xs font-extrabold inline-flex items-center gap-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: canConfirm ? roleMeta.accent : '#334155',
                color: canConfirm ? '#0B0E14' : '#94A3B8',
              }}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Deploy {roleMeta.label}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
