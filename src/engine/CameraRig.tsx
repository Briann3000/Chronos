import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { MapScope } from '../domain/types';
import {
  CONTINENTAL_CAMERA_DEFAULT,
  type CameraCommand,
} from '../store/useChronosStore';
import { latLonToXZ } from '../spatial/geoProjection';

interface CameraRigProps {
  scope: MapScope;
  cameraCommand: CameraCommand | null;
  onKenyaZoomThreshold?: (isZoomedIn: boolean) => void;
}

const [KENYA_X, KENYA_Z] = latLonToXZ(-0.4, 37.2, 'africa');
const KENYA_CENTER = new Vector3(KENYA_X, 1.5, KENYA_Z);

export function getScopeDefaultCamera(_scope: MapScope): {
  position: [number, number, number];
  target: [number, number, number];
} {
  return CONTINENTAL_CAMERA_DEFAULT;
}

export function CameraRig({
  cameraCommand,
  onKenyaZoomThreshold,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const desiredPositionRef = useRef<Vector3 | null>(null);
  const desiredTargetRef = useRef<Vector3 | null>(null);
  const lastNonceRef = useRef<number>(-1);
  const lastZoomStateRef = useRef<boolean>(false);

  useEffect(() => {
    if (!cameraCommand || cameraCommand.nonce === lastNonceRef.current) {
      return;
    }
    lastNonceRef.current = cameraCommand.nonce;

    if (cameraCommand.type === 'reset') {
      desiredPositionRef.current = new Vector3(...CONTINENTAL_CAMERA_DEFAULT.position);
      desiredTargetRef.current = new Vector3(...CONTINENTAL_CAMERA_DEFAULT.target);
      return;
    }

    if (cameraCommand.target) {
      desiredTargetRef.current = new Vector3(...cameraCommand.target);
    }
    if (cameraCommand.position) {
      desiredPositionRef.current = new Vector3(...cameraCommand.position);
    }
  }, [cameraCommand]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleUserStart = () => {
      desiredPositionRef.current = null;
      desiredTargetRef.current = null;
    };

    controls.addEventListener('start', handleUserStart);
    return () => {
      controls.removeEventListener('start', handleUserStart);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const desiredPos = desiredPositionRef.current;
    const desiredTarget = desiredTargetRef.current;
    if (desiredPos || desiredTarget) {
      const step = 1 - Math.exp(-Math.min(delta, 0.05) * 4.8);

      if (desiredPos) {
        camera.position.lerp(desiredPos, step);
        if (camera.position.distanceTo(desiredPos) < 0.08) {
          camera.position.copy(desiredPos);
          desiredPositionRef.current = null;
        }
      }

      if (desiredTarget) {
        controls.target.lerp(desiredTarget, step);
        if (controls.target.distanceTo(desiredTarget) < 0.08) {
          controls.target.copy(desiredTarget);
          desiredTargetRef.current = null;
        }
      }

      controls.update();
    }

    // Automatic camera-distance LOD: when zooming closely into Kenya, expand individual landmarks
    if (onKenyaZoomThreshold) {
      const distToKenya = camera.position.distanceTo(KENYA_CENTER);
      const isClose = distToKenya < 34;
      const isFar = distToKenya > 44;
      if (isClose && !lastZoomStateRef.current) {
        lastZoomStateRef.current = true;
        onKenyaZoomThreshold(true);
      } else if (isFar && lastZoomStateRef.current) {
        lastZoomStateRef.current = false;
        onKenyaZoomThreshold(false);
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.62}
      panSpeed={0.85}
      zoomSpeed={0.95}
      minDistance={10}
      maxDistance={135}
      maxPolarAngle={Math.PI * 0.45}
      minPolarAngle={0.18}
    />
  );
}
