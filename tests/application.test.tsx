import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import {
  INITIAL_CHRONOS_DATA_STATE,
  useChronosStore,
} from '../src/store/useChronosStore';
import type { TemporalCanvasProps } from '../src/engine/TemporalCanvas';

/**
 * Non-WebGL stand-in for jsdom tests exposing exact props passed into the 3D Landscape engine.
 */
function MockLandscapeCanvas(props: TemporalCanvasProps) {
  const activeCount = props.nodes.filter((n) => n.temporalState === 'active').length;
  const compareCount = props.nodes.filter((n) => n.temporalState === 'compare').length;
  const defaultLabelCount = props.nodes.filter((n) => n.showDefaultLabel).length;

  return (
    <div
      data-testid="mock-canvas"
      data-scope={props.scope}
      data-active-count={activeCount}
      data-compare-count={compareCount}
      data-cluster-count={props.regionalClusters.length}
      data-border-count={props.drapedBorders.length}
      data-rel-count={props.showRelationships ? props.relationshipArcs.length : 0}
      data-label-count={defaultLabelCount}
    >
      <div data-testid="camera-command-type">
        {props.cameraCommand?.type ?? 'none'}
      </div>
      {props.regionalClusters.map((cluster) => (
        <button
          key={cluster.id}
          type="button"
          data-testid={`cluster-${cluster.id}`}
          onClick={() => props.onClusterClick(cluster)}
        >
          {cluster.label} ({cluster.count})
        </button>
      ))}
      {props.nodes.map((node) => (
        <button
          key={node.event.id}
          type="button"
          data-testid={`node-${node.event.id}`}
          data-state={node.temporalState}
          onClick={() => props.onSelectEvent(node.event.id, node.position)}
        >
          {node.event.title}
        </button>
      ))}
    </div>
  );
}

describe('CHRONOS unified full-map application functionality', () => {
  beforeEach(() => {
    cleanup();
    useChronosStore.setState({ ...INITIAL_CHRONOS_DATA_STATE });
  });

  it(
    'opens on the full African map with 4 Kenya regional clusters, drills into Kenya, and inspects archival dossiers',
    async () => {
      const user = userEvent.setup();
      render(<App renderCanvas={(props) => <MockLandscapeCanvas {...props} />} />);

      // Preserved African events render immediately on the full map
      expect(
        await screen.findByTestId('node-egypt-unification-narmer')
      ).toBeInTheDocument();
      expect(
        screen.getByTestId('node-independence-ghana-1957')
      ).toBeInTheDocument();

      // Kenya's 53 events are cleanly grouped into 4 regional landmarks at continental zoom
      expect(
        Number(screen.getByTestId('mock-canvas').getAttribute('data-cluster-count'))
      ).toBe(4);

      // Clicking Focus Kenya (or a cluster) zooms in and expands all individual Kenyan sites
      await user.click(screen.getByRole('button', { name: /focus kenya/i }));

      const turkanaNode = await screen.findByTestId('node-kenya-turkana-boy-nariokotome');
      expect(turkanaNode).toBeInTheDocument();
      expect(
        Number(screen.getByTestId('mock-canvas').getAttribute('data-cluster-count'))
      ).toBe(0);

      // Select a Kenyan prehistoric landmark to open the aged parchment dossier
      await user.click(turkanaNode);
      const panel = await screen.findByTestId('event-detail-panel');
      expect(panel).toBeInTheDocument();
      expect(screen.getByTestId('event-date')).toHaveTextContent('c. 1.53 Ma');
      expect(screen.getByTestId('event-precision')).toHaveTextContent('Approximate');
      expect(screen.getByTestId('event-sources').children.length).toBeGreaterThan(0);

      // Close dossier
      await user.click(screen.getByRole('button', { name: /close event panel/i }));
      await waitFor(() => {
        expect(screen.queryByTestId('event-detail-panel')).not.toBeInTheDocument();
      });
    },
    15000
  );

  it('filters by historical era presets and supports side-by-side period comparison', async () => {
    const user = userEvent.setup();
    render(<App renderCanvas={(props) => <MockLandscapeCanvas {...props} />} />);

    await screen.findByTestId('node-egypt-unification-narmer');
    await user.click(screen.getByRole('button', { name: /focus kenya/i }));
    await screen.findByTestId('node-kenya-constitution-2010');

    const totalActive = Number(
      screen.getByTestId('mock-canvas').getAttribute('data-active-count')
    );

    // Filter to Prehistory
    await user.click(screen.getByRole('button', { name: 'Prehistory' }));
    await waitFor(() => {
      const prehistoricActive = Number(
        screen.getByTestId('mock-canvas').getAttribute('data-active-count')
      );
      expect(prehistoricActive).toBeGreaterThan(4);
      expect(prehistoricActive).toBeLessThan(totalActive);
    });

    // Enable comparison with Colonial Era
    await user.selectOptions(
      screen.getByLabelText(/compare historical period/i),
      'nineteenth-colonial'
    );
    await waitFor(() => {
      const compareCount = Number(
        screen.getByTestId('mock-canvas').getAttribute('data-compare-count')
      );
      expect(compareCount).toBeGreaterThan(5);
    });
  });

  it('opens collapsible Filters drawer, filters by category, toggles connections, and resets view', async () => {
    const user = userEvent.setup();
    render(<App renderCanvas={(props) => <MockLandscapeCanvas {...props} />} />);

    await screen.findByTestId('node-egypt-unification-narmer');

    // Toggle relationships off
    await user.click(screen.getByRole('button', { name: /connections/i }));
    expect(screen.getByTestId('mock-canvas')).toHaveAttribute('data-rel-count', '0');

    // Open collapsible Filters drawer and filter by Archaeology & Knowledge
    await user.click(screen.getByRole('button', { name: /filters/i }));
    await user.click(await screen.findByRole('button', { name: 'Archaeology & Knowledge' }));

    await waitFor(() => {
      const activeCount = Number(
        screen.getByTestId('mock-canvas').getAttribute('data-active-count')
      );
      expect(activeCount).toBeGreaterThan(0);
      expect(activeCount).toBeLessThan(15);
    });

    // Reset camera view
    await user.click(screen.getByRole('button', { name: /reset view/i }));
    expect(screen.getByTestId('camera-command-type')).toHaveTextContent('reset');
  });
});
