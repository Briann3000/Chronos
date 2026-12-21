import { useState } from 'react';
import { Html, Line } from '@react-three/drei';
import type { RegionalClusterNode } from '../spatial/coordinates';

interface RegionalClusterLayerProps {
  clusters: readonly RegionalClusterNode[];
  onClusterClick: (cluster: RegionalClusterNode) => void;
}

/**
 * Renders clean regional Kenyan landmarks at continental zoom with compact dark basalt
 * count badges. Clicking any cluster zooms smoothly into Kenya's borders on the full map.
 */
export function RegionalClusterLayer({
  clusters,
  onClusterClick,
}: RegionalClusterLayerProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (clusters.length === 0) return null;

  return (
    <group name="chronos-regional-clusters">
      {clusters.map((cluster) => {
        const isHovered = hoveredId === cluster.id;
        const accentColor =
          cluster.hasCompareEvents && !cluster.hasActiveEvents
            ? '#C86D4B'
            : '#C5A059';

        return (
          <group key={cluster.id}>
            <Line
              points={[cluster.groundPosition, cluster.position]}
              color={accentColor}
              lineWidth={1.3}
              transparent
              opacity={0.75}
            />

            {/* Concentric brass/terracotta ground rings */}
            <group
              position={[
                cluster.groundPosition[0],
                cluster.groundPosition[1] + 0.08,
                cluster.groundPosition[2],
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <mesh>
                <ringGeometry args={[0.55, 0.72, 28]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={isHovered ? 0.85 : 0.55}
                  side={2}
                />
              </mesh>
              <mesh>
                <ringGeometry args={[1.05, 1.18, 32]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={isHovered ? 0.55 : 0.28}
                  side={2}
                />
              </mesh>
            </group>

            {/* Sculpted brass & basalt regional medallion */}
            <group
              position={cluster.position}
              scale={isHovered ? 1.18 : 1}
              onClick={(e) => {
                e.stopPropagation();
                onClusterClick(cluster);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
                setHoveredId(cluster.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'auto';
                setHoveredId(null);
              }}
            >
              <mesh castShadow>
                <cylinderGeometry args={[0.45, 0.58, 0.3, 8]} />
                <meshStandardMaterial
                  color="#2A251F"
                  roughness={0.55}
                  metalness={0.4}
                />
              </mesh>
              <mesh position={[0, 0.26, 0]} castShadow>
                <octahedronGeometry args={[0.34, 0]} />
                <meshStandardMaterial
                  color={accentColor}
                  roughness={0.35}
                  metalness={0.58}
                />
              </mesh>
            </group>

            <Html
              position={[
                cluster.position[0],
                cluster.position[1] + 0.95,
                cluster.position[2],
              ]}
              center
              zIndexRange={[14, 5]}
            >
              <button
                type="button"
                onClick={() => onClusterClick(cluster)}
                className="pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded border border-[#4A4031] bg-[#1F1C18]/92 px-2 py-0.5 text-[10px] font-medium text-[#F2EAD9] shadow-md transition hover:border-[#C5A059]"
                title={`${cluster.label} (${cluster.subtitle}) — click to zoom into Kenya`}
              >
                <span>{cluster.label}</span>
                <span className="rounded bg-[#C5A059]/20 px-1 font-mono-tech text-[9px] text-[#E8CF8E]">
                  {cluster.count}
                </span>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
