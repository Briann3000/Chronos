import type { SpatialEventNode, Vec3 } from '../spatial/types';
import { EventLandmark } from './EventLandmark';

interface EventNodeLayerProps {
  nodes: readonly SpatialEventNode[];
  selectedEventId: string | null;
  hoveredEventId: string | null;
  relatedEventIds: ReadonlySet<string>;
  onSelectEvent: (eventId: string, position: Vec3) => void;
  onHoverEvent: (eventId: string | null) => void;
}

export function EventNodeLayer({
  nodes,
  selectedEventId,
  hoveredEventId,
  relatedEventIds,
  onSelectEvent,
  onHoverEvent,
}: EventNodeLayerProps) {
  const hasSelection = selectedEventId !== null;

  return (
    <group name="chronos-event-landmarks">
      {nodes.map((node) => {
        const isSelected = node.event.id === selectedEventId;
        const isHovered = node.event.id === hoveredEventId;
        const isRelated = relatedEventIds.has(node.event.id);
        const dimmed = hasSelection && !isSelected && !isRelated && !isHovered;

        return (
          <EventLandmark
            key={node.event.id}
            node={node}
            isSelected={isSelected}
            isHovered={isHovered}
            isRelated={isRelated}
            dimmed={dimmed}
            onSelect={onSelectEvent}
            onHover={onHoverEvent}
          />
        );
      })}
    </group>
  );
}
