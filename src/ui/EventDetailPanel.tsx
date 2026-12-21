import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  FileWarning,
  GitBranch,
  Globe2,
  MapPin,
  Tag,
  Users,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  PRECISION_META,
  REGION_META,
  RELATIONSHIP_META,
} from '../domain/constants';
import type { HistoricalEvent, HistoricalRelationship } from '../domain/types';

interface RelatedConnectionItem {
  relationship: HistoricalRelationship;
  otherEvent: HistoricalEvent;
  direction: 'outgoing' | 'incoming';
}

interface EventDetailPanelProps {
  event: HistoricalEvent | null;
  relatedConnections: readonly RelatedConnectionItem[];
  onClose: () => void;
  onSelectRelatedEvent: (eventId: string) => void;
}

/**
 * Left-aligned Aged Parchment Museum Dossier Card.
 * Styled as a physical archival plaque with double-line antique gold border,
 * classic serif headings, and crisp dark-ink sans-serif body text.
 */
export function EventDetailPanel({
  event,
  relatedConnections,
  onClose,
  onSelectRelatedEvent,
}: EventDetailPanelProps) {
  return (
    <AnimatePresence>
      {event && (
        <motion.aside
          key={event.id}
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          aria-label="Historical event inspection panel"
          data-testid="event-detail-panel"
          className="pointer-events-auto fixed left-4 top-28 bottom-32 z-30 flex w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-md border-2 border-[#BFA473] bg-[#F2EAD9] text-[#231F1B] shadow-2xl ring-1 ring-inset ring-[#BFA473]/70 sm:left-6"
        >
          {/* Inner archival plaque border frame */}
          <div className="flex h-full flex-col border border-[#BFA473]/45 m-1 rounded-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#BFA473]/60 bg-[#EAE0CB]/60 px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded border border-[#BFA473]/70 bg-[#F7F1E4] px-2 py-0.5 text-[11px] font-medium text-[#231F1B]"
                    data-testid="event-category"
                  >
                    <span
                      className="h-2 w-2 rounded-xs"
                      style={{
                        backgroundColor: CATEGORY_META[event.category].color,
                      }}
                    />
                    {CATEGORY_META[event.category].label}
                  </span>

                  <span
                    className="inline-flex items-center rounded border border-[#98664A]/45 bg-[#E7DAC1] px-2 py-0.5 text-[11px] font-medium text-[#5B3B28]"
                    title={PRECISION_META[event.datePrecision].description}
                    data-testid="event-precision"
                  >
                    {PRECISION_META[event.datePrecision].label}
                  </span>
                </div>

                <h2 className="mt-2 font-display text-2xl font-bold leading-tight text-[#1E1A16]">
                  {event.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close event panel"
                className="rounded border border-[#BFA473]/70 bg-[#F7F1E4] p-1.5 text-[#574D40] transition hover:border-[#8C6D3F] hover:text-[#1E1A16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Archival Body */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {/* Metadata Block */}
              <div className="grid grid-cols-1 gap-2.5 rounded border border-[#BFA473]/55 bg-[#EAE0CB]/55 p-3.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C6D3F]" />
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B5D4A]">
                      Chronology
                    </div>
                    <div
                      className="font-mono-tech font-semibold text-[#231F1B]"
                      data-testid="event-date"
                    >
                      {event.dateDisplay}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3A4E59]" />
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B5D4A]">
                      Region
                    </div>
                    <div className="text-[#231F1B]" data-testid="event-region">
                      {REGION_META[event.region].label}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98664A]" />
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B5D4A]">
                      Geographical Context
                    </div>
                    <div className="text-[#231F1B]" data-testid="event-location">
                      {event.location.name}
                      {event.location.modernCountry
                        ? ` (${event.location.modernCountry})`
                        : ''}
                    </div>
                    {event.latitude !== undefined && event.longitude !== undefined && (
                      <div className="mt-0.5 font-mono-tech text-[10px] text-[#6B5D4A]">
                        {event.latitude.toFixed(2)}°, {event.longitude.toFixed(2)}°
                        {event.locationPrecision &&
                          event.locationPrecision !== 'exact' &&
                          ` · ${event.locationPrecision} location`}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Historical Context */}
              <div>
                <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-[#574D40]">
                  Historical Context
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2A251F]">
                  {event.description}
                </p>

                {event.significance && (
                  <div className="mt-3 rounded border border-[#BFA473]/70 bg-[#EAE0CB]/75 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E5328]">
                      <Tag className="h-3 w-3" />
                      Historical Significance
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#2A251F]">
                      {event.significance}
                    </p>
                  </div>
                )}
              </div>

              {/* Associated Peoples, Figures & Institutions */}
              {event.entities && event.entities.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5D4A]">
                    <Users className="h-3.5 w-3.5 text-[#5C6450]" />
                    Communities, Figures & Institutions
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {event.entities.map((entity) => (
                      <span
                        key={entity}
                        className="rounded border border-[#BFA473]/65 bg-[#F7F1E4] px-2 py-0.5 text-[11px] font-medium text-[#362F27]"
                      >
                        {entity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence & Dating Uncertainty */}
              {event.evidenceNotes && (
                <div className="rounded border border-[#B85D43]/45 bg-[#EFE0CE] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C3F28]">
                    <FileWarning className="h-3.5 w-3.5" />
                    Evidence & Dating Notes
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#3E2C22]">
                    {event.evidenceNotes}
                  </p>
                </div>
              )}

              {/* Documented Relationships */}
              {relatedConnections.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5D4A]">
                    <GitBranch className="h-3.5 w-3.5 text-[#8C6D3F]" />
                    Documented Connections ({relatedConnections.length})
                  </div>
                  <ul className="mt-2 space-y-2">
                    {relatedConnections.map(
                      ({ relationship, otherEvent, direction }) => {
                        const relMeta = RELATIONSHIP_META[relationship.type];
                        return (
                          <li key={relationship.id}>
                            <button
                              type="button"
                              onClick={() => onSelectRelatedEvent(otherEvent.id)}
                              className="w-full rounded border border-[#BFA473]/65 bg-[#F7F1E4] p-2.5 text-left transition hover:border-[#8C6D3F] hover:bg-[#FCF9F2]"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded border border-[#BFA473]/50 bg-[#EAE0CB] px-1.5 py-0.5 text-[10px] font-semibold text-[#4B3B26]">
                                  {direction === 'outgoing' ? '→ ' : '← '}
                                  {relMeta.label}
                                </span>
                                <span className="font-mono-tech text-[10px] text-[#6B5D4A]">
                                  {otherEvent.dateDisplay}
                                </span>
                              </div>
                              <div className="mt-1 font-display text-base font-bold text-[#1E1A16]">
                                {otherEvent.title}
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[#4E4438]">
                                {relationship.description}
                              </p>
                            </button>
                          </li>
                        );
                      }
                    )}
                  </ul>
                </div>
              )}

              {/* Supporting Sources */}
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5D4A]">
                  <BookOpen className="h-3.5 w-3.5 text-[#8C6D3F]" />
                  Supporting Sources ({event.sources.length})
                </div>
                <ul className="mt-2 space-y-1.5" data-testid="event-sources">
                  {event.sources.map((source) => (
                    <li
                      key={source.id}
                      className="rounded border border-[#BFA473]/55 bg-[#F7F1E4] p-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[#231F1B]">
                          {source.title}
                        </span>
                        {source.url && (
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 text-[#8C6D3F] transition hover:text-[#231F1B]"
                            aria-label={`Open source ${source.title}`}
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#5E5243]">
                        {source.authorOrInstitution}
                        {source.year ? ` · ${source.year}` : ''}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer Action */}
            <div className="border-t border-[#BFA473]/60 bg-[#EAE0CB]/60 px-5 py-2.5">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded border border-[#BFA473] bg-[#F7F1E4] py-1.5 text-xs font-semibold text-[#231F1B] transition hover:border-[#8C6D3F] hover:bg-[#FCF9F2]"
              >
                Return to Landscape (Esc)
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
