import { Component, type ReactNode, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { MapScope } from '../domain/types';
import type { CameraCommand } from '../store/useChronosStore';
import type { DrapedBorderPath } from '../spatial/borders';
import type { RegionalClusterNode } from '../spatial/coordinates';
import type {
  SpatialEventNode,
  SpatialRelationshipArc,
  Vec3,
} from '../spatial/types';
import { CameraRig } from './CameraRig';
import { DrapedBordersLayer } from './DrapedBordersLayer';
import { EventNodeLayer } from './EventNodeLayer';
import { LandscapeTerrain } from './LandscapeTerrain';
import { RegionalClusterLayer } from './RegionalClusterMarker';
import { TemporalPathLayer } from './TemporalPathLayer';

interface WebGLErrorBoundaryProps {
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): WebGLErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Unable to initialize 3D WebGL context.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#12110F] p-8 text-center">
          <div className="max-w-md rounded-lg border border-[#3D3426] bg-[#1A1815] p-6">
            <h2 className="font-display text-xl font-semibold text-[#F2EAD9]">
              3D Historical Landscape Unavailable
            </h2>
            <p className="mt-2 text-sm text-[#B8A17B]">
              CHRONOS requires WebGL to render the sculpted historical relief.{' '}
              {this.state.message}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface TemporalCanvasProps {
  scope: MapScope;
  nodes: readonly SpatialEventNode[];
  regionalClusters: readonly RegionalClusterNode[];
  drapedBorders: readonly DrapedBorderPath[];
  relationshipArcs: readonly SpatialRelationshipArc[];
  currentYear: number;
  selectedEventId: string | null;
  hoveredEventId: string | null;
  relatedEventIds: ReadonlySet<string>;
  showRelationships: boolean;
  showGridGuides: boolean;
  cameraCommand: CameraCommand | null;
  onSelectEvent: (eventId: string | null, position?: Vec3) => void;
  onHoverEvent: (eventId: string | null) => void;
  onClusterClick: (cluster: RegionalClusterNode) => void;
  onKenyaZoomThreshold?: (isZoomedIn: boolean) => void;
}

export function TemporalCanvas({
  scope,
  nodes,
  regionalClusters,
  drapedBorders,
  relationshipArcs,
  selectedEventId,
  hoveredEventId,
  relatedEventIds,
  showRelationships,
  showGridGuides,
  cameraCommand,
  onSelectEvent,
  onHoverEvent,
  onClusterClick,
  onKenyaZoomThreshold,
}: TemporalCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  return (
    <WebGLErrorBoundary>
      <div
        className="relative h-full w-full"
        role="region"
        aria-label="CHRONOS 3D Historical Landscape"
      >
        {contextLost && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#12110F]/90">
            <div className="rounded-lg border border-[#B85D43]/50 bg-[#1A1815] px-5 py-4 text-sm text-[#F2EAD9]">
              WebGL context interrupted. Attempting recovery…
            </div>
          </div>
        )}

        <Canvas
          shadows
          camera={{ position: [4, 54, 62], fov: 38, near: 0.2, far: 380 }}
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            canvas.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
          onPointerMissed={() => onSelectEvent(null)}
        >
          {/* Deep basalt gallery backdrop & far-distance atmospheric fog */}
          <color attach="background" args={['#12110F']} />
          <fog attach="fog" args={['#12110F', 125, 270]} />

          {/* Raking museum-table gallery light rig */}
          <hemisphereLight args={['#EAE0CC', '#1C1915', 0.4]} />

          <directionalLight
            position={[-48, 34, 24]}
            intensity={2.2}
            color="#FFF1D6"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.04}
            shadow-camera-left={-56}
            shadow-camera-right={56}
            shadow-camera-top={56}
            shadow-camera-bottom={-56}
            shadow-camera-near={10}
            shadow-camera-far={180}
          />

          <directionalLight
            position={[46, 22, -32]}
            intensity={0.5}
            color="#B8C4D0"
          />

          <LandscapeTerrain scope={scope} showGridGuides={showGridGuides} />

          <DrapedBordersLayer borders={drapedBorders} />

          <TemporalPathLayer
            relationshipArcs={relationshipArcs}
            showRelationships={showRelationships}
            selectedEventId={selectedEventId}
            hoveredEventId={hoveredEventId}
          />

          <EventNodeLayer
            nodes={nodes}
            selectedEventId={selectedEventId}
            hoveredEventId={hoveredEventId}
            relatedEventIds={relatedEventIds}
            onSelectEvent={(id, pos) => onSelectEvent(id, pos)}
            onHoverEvent={onHoverEvent}
          />

          <RegionalClusterLayer
            clusters={regionalClusters}
            onClusterClick={onClusterClick}
          />

          <CameraRig
            scope={scope}
            cameraCommand={cameraCommand}
            onKenyaZoomThreshold={onKenyaZoomThreshold}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
