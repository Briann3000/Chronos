import { useMemo } from 'react';
import { Line, Text } from '@react-three/drei';
import { BufferAttribute, Color, PlaneGeometry } from 'three';
import type { MapScope } from '../domain/types';
import {
  africaLandMargin,
  getGeoBounds,
  getTerrainPlaceLabels,
  sampleLandscapeElevation,
  xzToLatLon,
} from '../spatial/geoProjection';

interface LandscapeTerrainProps {
  scope: MapScope;
  showGridGuides: boolean;
}

// Desaturated archival atlas mineral palette
const COLOR_OCEAN_BED = new Color('#161513');
const COLOR_BATHY_LINE = new Color('#3B352D');
const COLOR_CLIFF_EDGE = new Color('#29241E');
const COLOR_LAKE = new Color('#364B57');
const COLOR_ARID_LIGHT = new Color('#D0C0A4');
const COLOR_ARID_DEEP = new Color('#BA9F7B');
const COLOR_SAVANNA = new Color('#A39373');
const COLOR_FOREST = new Color('#626B55');
const COLOR_RIFT = new Color('#815E47');
const COLOR_HIGHLAND = new Color('#8C654C');
const COLOR_PEAK = new Color('#70503C');
const COLOR_TOPO_CONTOUR = new Color('#382E25');

export function LandscapeTerrain({
  scope,
  showGridGuides,
}: LandscapeTerrainProps) {
  const bounds = useMemo(() => getGeoBounds(scope), [scope]);
  const placeLabels = useMemo(() => getTerrainPlaceLabels(scope), [scope]);

  // High-resolution sculpted relief mesh (240x240) with sharp polygon coastline & concentric bathymetry
  const geometry = useMemo(() => {
    const segX = 240;
    const segZ = 240;
    const geom = new PlaneGeometry(bounds.width, bounds.depth, segX, segZ);
    geom.rotateX(-Math.PI / 2);

    const posAttr = geom.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const tmp = new Color();

    for (let i = 0; i < posAttr.count; i += 1) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const { latitude, longitude } = xzToLatLon(x, z, scope);
      const sample = sampleLandscapeElevation(latitude, longitude, scope);

      posAttr.setY(i, sample.height);

      if (sample.biome === 'ocean') {
        tmp.copy(COLOR_OCEAN_BED);
        // Sharp concentric bathymetric contour rings radiating outward from the real coastline!
        const coastDist = Math.abs(africaLandMargin(latitude, longitude));
        if (coastDist < 14.0) {
          const ringPhase = Math.abs((((coastDist * 1.15) % 1) + 1) % 1 - 0.5);
          if (ringPhase < 0.055) {
            const fade = Math.max(0.18, 1 - coastDist / 14.5);
            tmp.lerp(COLOR_BATHY_LINE, 0.55 * fade);
          }
        }
      } else if (sample.isCliffEdge) {
        tmp.copy(COLOR_CLIFF_EDGE);
      } else if (sample.biome === 'lake') {
        tmp.copy(COLOR_LAKE);
      } else if (sample.biome === 'peak') {
        const t = Math.min(1, Math.max(0, (sample.height - 4.2) / 2.2));
        tmp.copy(COLOR_HIGHLAND).lerp(COLOR_PEAK, t);
      } else if (sample.biome === 'highland') {
        const t = Math.min(1, Math.max(0, (sample.height - 2.2) / 2.0));
        tmp.copy(COLOR_SAVANNA).lerp(COLOR_HIGHLAND, t);
      } else if (sample.biome === 'rift') {
        tmp.copy(COLOR_RIFT);
      } else if (sample.biome === 'forest') {
        tmp.copy(COLOR_FOREST);
      } else if (sample.biome === 'arid') {
        const latBlend = Math.min(1, Math.max(0, (latitude + 5) / 30));
        tmp.copy(COLOR_ARID_DEEP).lerp(COLOR_ARID_LIGHT, latBlend);
      } else {
        const elevT = Math.min(1, Math.max(0, (sample.height - 0.7) / 2.0));
        tmp.copy(COLOR_SAVANNA).lerp(COLOR_ARID_LIGHT, 0.25 - elevT * 0.18);
      }

      // Fine engraved topographic elevation contour lines on landmass
      if (!sample.isWater && !sample.isCliffEdge && showGridGuides) {
        const contourPhase = Math.abs(
          (((sample.height * 1.65) % 1) + 1) % 1 - 0.5
        );
        if (contourPhase < 0.04) {
          tmp.lerp(COLOR_TOPO_CONTOUR, 0.28);
        }
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geom.setAttribute('color', new BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, [bounds.width, bounds.depth, scope, showGridGuides]);

  const halfW = bounds.width / 2;
  const halfD = bounds.depth / 2;

  return (
    <group name={`chronos-landscape-${scope}`}>
      {/* High-resolution Sculpted Relief Table */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.82}
          metalness={0.04}
          flatShading={false}
        />
      </mesh>

      {/* Dark Carved Basalt Exhibition Plinth */}
      <mesh position={[0, -2.05, 0]} receiveShadow>
        <boxGeometry args={[bounds.width + 2.0, 2.2, bounds.depth + 2.0]} />
        <meshStandardMaterial
          color="#161513"
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>

      {/* Thin Engraved Antique Brass Plinth Frame */}
      <Line
        points={[
          [-halfW - 0.6, -0.78, -halfD - 0.6],
          [halfW + 0.6, -0.78, -halfD - 0.6],
          [halfW + 0.6, -0.78, halfD + 0.6],
          [-halfW - 0.6, -0.78, halfD + 0.6],
          [-halfW - 0.6, -0.78, -halfD - 0.6],
        ]}
        color="#B8A17B"
        lineWidth={1.0}
        transparent
        opacity={0.32}
      />

      {/* Quiet Cartographic Ocean & Region Labels */}
      {placeLabels.map((item) => (
        <Text
          key={item.id}
          position={item.position}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={scope === 'kenya' ? 0.85 : 1.15}
          letterSpacing={0.22}
          color={
            item.kind === 'water' || item.kind === 'coast'
              ? '#788E9B'
              : '#42362B'
          }
          fillOpacity={item.kind === 'water' || item.kind === 'coast' ? 0.48 : 0.5}
          anchorX="center"
          anchorY="middle"
        >
          {item.label}
        </Text>
      ))}
    </group>
  );
}
