import { Line } from '@react-three/drei';
import type { DrapedBorderPath } from '../spatial/borders';

interface DrapedBordersLayerProps {
  borders: readonly DrapedBorderPath[];
}

export function DrapedBordersLayer({ borders }: DrapedBordersLayerProps) {
  if (borders.length === 0) return null;

  return (
    <group name="chronos-draped-borders">
      {borders.map((border) => (
        <Line
          key={border.id}
          points={border.points}
          color={border.color}
          lineWidth={border.lineWidth}
          dashed={border.dashed}
          dashScale={1.6}
          dashSize={0.85}
          gapSize={0.5}
          transparent
          opacity={border.opacity}
        />
      ))}
    </group>
  );
}
