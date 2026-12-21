import { QuadraticBezierLine } from '@react-three/drei';
import { RELATIONSHIP_META } from '../domain/constants';
import type { SpatialRelationshipArc } from '../spatial/types';

interface TemporalPathLayerProps {
  relationshipArcs: readonly SpatialRelationshipArc[];
  showRelationships: boolean;
  selectedEventId: string | null;
  hoveredEventId: string | null;
}

/**
 * Renders ONLY explicitly documented historical relationships as subtle thin dashed
 * quadratic Bezier arcs at low opacity until hovered or selected.
 */
export function TemporalPathLayer({
  relationshipArcs,
  showRelationships,
  selectedEventId,
  hoveredEventId,
}: TemporalPathLayerProps) {
  if (!showRelationships) return null;

  const focusId = selectedEventId ?? hoveredEventId;

  return (
    <group name="chronos-documented-relationships">
      {relationshipArcs.map((arc) => {
        const isHighlighted =
          focusId !== null &&
          (arc.relationship.sourceEventId === focusId ||
            arc.relationship.targetEventId === focusId);

        const meta = RELATIONSHIP_META[arc.relationship.type];
        const opacity = focusId ? (isHighlighted ? 0.88 : 0.06) : 0.22;

        return (
          <QuadraticBezierLine
            key={arc.relationship.id}
            start={arc.start}
            mid={arc.control}
            end={arc.end}
            color={meta.color}
            lineWidth={isHighlighted ? 1.85 : 0.9}
            dashed
            dashScale={1.5}
            dashSize={0.85}
            gapSize={0.55}
            transparent
            opacity={opacity}
          />
        );
      })}
    </group>
  );
}
