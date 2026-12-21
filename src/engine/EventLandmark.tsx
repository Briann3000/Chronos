import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import type { Group } from 'three';
import { CATEGORY_META, type LandmarkFormKind } from '../domain/constants';
import type { HistoricalEvent } from '../domain/types';
import type { SpatialEventNode, Vec3 } from '../spatial/types';

interface EventLandmarkProps {
  node: SpatialEventNode;
  isSelected: boolean;
  isHovered: boolean;
  isRelated: boolean;
  dimmed: boolean;
  onSelect: (eventId: string, position: Vec3) => void;
  onHover: (eventId: string | null) => void;
}

/**
 * Produces a crisp 1-2 word cartographic place/subject label for default map pills
 * (e.g. "Carthage", "Timbuktu", "Great Zimbabwe", "Koobi Fora", "Mombasa")
 * so labels never sprawl across the relief map.
 */
function getShortMapLabel(event: HistoricalEvent): string {
  const rawLoc = event.location.name.split(/[,(&/–-]/)[0].trim();
  if (rawLoc.length >= 3 && rawLoc.length <= 18 && !/continental|pan-african|47 counties/i.test(rawLoc)) {
    return rawLoc;
  }
  const cleanTitle = event.title
    .replace(/^(Founding|Rise|Battle|Construction|Independence|Launch|Promulgation|Establishment|Emergence|Destruction|Reign|Capture)\s+of\s+(the\s+)?/i, '')
    .trim();
  return cleanTitle.length > 18 ? `${cleanTitle.slice(0, 17)}…` : cleanTitle;
}

/**
 * Sculpted museum lathe-style terracotta & antique brass pins.
 */
function SculpturalForm({
  form,
  color,
  emissive,
  emissiveIntensity,
  opacity,
  transparent,
}: {
  form: LandmarkFormKind;
  color: string;
  emissive: string;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
}) {
  const matProps = {
    color,
    emissive,
    emissiveIntensity,
    roughness: 0.38,
    metalness: 0.52,
    transparent,
    opacity,
  };

  switch (form) {
    case 'obelisk':
      return (
        <group>
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.28, 0.78, 6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.58, 0]} castShadow>
            <coneGeometry args={[0.13, 0.22, 6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
    case 'cairn':
      return (
        <mesh castShadow>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
      );
    case 'arch':
      return (
        <group>
          <mesh position={[-0.16, 0.04, 0]} castShadow>
            <boxGeometry args={[0.12, 0.62, 0.14]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0.16, 0.04, 0]} castShadow>
            <boxGeometry args={[0.12, 0.62, 0.14]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[0.5, 0.13, 0.18]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
    case 'strata':
      return (
        <group>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.38, 0.16, 8]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.23, 0.3, 0.16, 8]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.23, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.21, 0.16, 8]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
    case 'bastion':
      return (
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.36, 0.72, 5]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
      );
    case 'sanctuary':
      return (
        <group>
          <mesh position={[0, -0.06, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 0.32, 16]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.1, 0]} castShadow>
            <sphereGeometry args={[0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
    case 'seal':
      return (
        <mesh castShadow>
          <dodecahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
      );
    case 'column':
      return (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.24, 0.64, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.46, 0.1, 0.46]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
  }
}

export function EventLandmark({
  node,
  isSelected,
  isHovered,
  isRelated,
  dimmed,
  onSelect,
  onHover,
}: EventLandmarkProps) {
  const markerRef = useRef<Group>(null);
  const meta = CATEGORY_META[node.event.category];

  const isTrace = node.temporalState === 'trace';
  const isCompare = node.temporalState === 'compare';

  const baseColor = isTrace
    ? '#5C564C'
    : isCompare
      ? '#C86D4B'
      : isSelected
        ? '#E8CF8E'
        : meta.color;

  const baseEmissive = isTrace
    ? '#1A1815'
    : isCompare
      ? '#7D3B23'
      : meta.accent;

  const targetScale = isSelected
    ? 1.35
    : isHovered
      ? 1.2
      : isRelated
        ? 1.1
        : isTrace
          ? 0.68
          : 1;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (markerRef.current) {
      const s = markerRef.current.scale.x;
      const next = s + (targetScale - s) * Math.min(1, dt * 10);
      markerRef.current.scale.setScalar(next);
      if (isSelected || isHovered) {
        markerRef.current.rotation.y += dt * 0.45;
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(node.event.id, node.position);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(node.event.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  const opacity = isTrace ? 0.25 : dimmed ? 0.22 : 0.98;
  const transparent = isTrace || dimmed;
  const emissiveIntensity = isSelected
    ? 0.42
    : isHovered
      ? 0.26
      : isRelated
        ? 0.18
        : 0.08;

  const showLabel =
    isSelected ||
    isHovered ||
    isRelated ||
    (node.showDefaultLabel && !dimmed && !isTrace);

  const labelText =
    isSelected || isHovered
      ? node.event.title.length > 34
        ? `${node.event.title.slice(0, 32)}…`
        : node.event.title
      : getShortMapLabel(node.event);

  return (
    <group name={`landmark-${node.event.id}`}>
      {/* Fine brass survey pin to terrain */}
      <Line
        points={[node.groundPosition, node.position]}
        color={isSelected ? '#C5A059' : isCompare ? '#C86D4B' : '#B8A17B'}
        lineWidth={isSelected ? 1.5 : 0.9}
        transparent
        opacity={isTrace ? 0.12 : dimmed ? 0.12 : 0.55}
      />

      {/* Concentric antique-brass ground rings */}
      <group
        position={[
          node.groundPosition[0],
          node.groundPosition[1] + 0.06,
          node.groundPosition[2],
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <mesh>
          <ringGeometry args={[0.24, 0.36, 24]} />
          <meshBasicMaterial
            color={isSelected ? '#E8CF8E' : isCompare ? '#C86D4B' : '#C5A059'}
            transparent
            opacity={isTrace ? 0.12 : dimmed ? 0.12 : 0.65}
            side={2}
          />
        </mesh>
        {(node.isApproximateLocation || isSelected || isHovered) && (
          <mesh>
            <ringGeometry args={[0.62, 0.72, 28]} />
            <meshBasicMaterial
              color={isSelected ? '#E8CF8E' : '#C5A059'}
              transparent
              opacity={isTrace ? 0.08 : dimmed ? 0.08 : 0.42}
              side={2}
            />
          </mesh>
        )}
      </group>

      {/* Sculpted low-profile marker */}
      <group
        position={node.position}
        ref={markerRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <SculpturalForm
          form={meta.landmarkForm}
          color={baseColor}
          emissive={baseEmissive}
          emissiveIntensity={emissiveIntensity}
          opacity={opacity}
          transparent={transparent}
        />
      </group>

      {/* Compact screen-space Dark Basalt Pill Label */}
      {showLabel && (
        <Html
          position={[
            node.position[0],
            node.position[1] + (isSelected ? 1.0 : 0.8),
            node.position[2],
          ]}
          center
          zIndexRange={isSelected || isHovered ? [20, 10] : [10, 0]}
        >
          <div
            className={`pointer-events-none select-none whitespace-nowrap rounded border px-2 py-0.5 shadow-md ${
              isSelected
                ? 'border-[#C5A059] bg-[#1F1C18]/95 text-[#F2EAD9]'
                : isHovered
                  ? 'border-[#B8A17B] bg-[#1F1C18]/92 text-[#F2EAD9]'
                  : 'border-[#4A4031] bg-[#1F1C18]/88 text-[#E8DFCE]'
            }`}
          >
            <div className="text-[10px] font-medium leading-tight">
              {labelText}
            </div>
            {(isSelected || isHovered) && (
              <div className="font-mono-tech text-[9px] text-[#C5A059]">
                {node.event.dateDisplay}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
