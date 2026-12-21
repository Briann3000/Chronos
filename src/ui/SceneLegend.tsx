import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface SceneLegendProps {
  open: boolean;
  onClose: () => void;
}

export function SceneLegend({ open, onClose }: SceneLegendProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-label="CHRONOS landscape legend"
          className="pointer-events-auto fixed left-4 bottom-32 z-20 w-80 rounded-lg border border-[#B8A17B]/30 bg-[#211F1B]/98 p-4 text-xs shadow-2xl sm:left-6"
        >
          <div className="flex items-center justify-between border-b border-[#B8A17B]/15 pb-2">
            <h3 className="font-display text-base font-semibold tracking-wide text-[#F5EFE2]">
              Cartographic & Landmark Key
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close legend"
              className="text-[#9A8B74] hover:text-[#F5EFE2]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <dl className="mt-3 space-y-2 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="font-medium text-[#D1B66E]">Landscape Relief</dt>
              <dd className="text-right text-[#D5C7AD]">
                Artistic elevation (Rift, Highlands, Lakes, Coast)
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-medium text-[#B8A17B]">Stacked Pins</dt>
              <dd className="text-right text-[#D5C7AD]">
                Multiple eras at one site (older lower, newer higher)
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-medium text-[#B8A17B]">Ground Ring</dt>
              <dd className="text-right text-[#D5C7AD]">
                Approximate or regional location
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-medium text-[#C47A56]">Terracotta Halo</dt>
              <dd className="text-right text-[#D5C7AD]">
                Compared historical period
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-medium text-[#8EA28C]">Survey Arcs</dt>
              <dd className="text-right text-[#D5C7AD]">
                Documented relationships only (dashed = conflict/resistance)
              </dd>
            </div>
          </dl>

          <p className="mt-3 border-t border-[#B8A17B]/15 pt-2.5 text-[11px] text-[#9A8B74]">
            Drag to orbit · Right-drag to pan · Scroll to zoom · Click any
            sculptural landmark to open its archival dossier.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
