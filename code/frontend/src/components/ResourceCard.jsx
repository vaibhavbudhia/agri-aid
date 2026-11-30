// A single resource listing, rendered as a rounded equipment card.
import {
  IconTractor,
  IconHarvester,
  IconPump,
  IconRotavator,
  IconTrailer,
  IconWrench,
} from './icons';

const TYPE_ICON = {
  tractor: IconTractor,
  harvester: IconHarvester,
  pump: IconPump,
  rotavator: IconRotavator,
  trailer: IconTrailer,
  service: IconWrench,
};

const TYPE_HILL_FILL = {
  tractor: ['#7cc876', '#469758'],
  harvester: ['#d9b648', '#89aa4c'],
  pump: ['#58b7be', '#3c8f86'],
  rotavator: ['#8cc97b', '#529855'],
  trailer: ['#df9a71', '#9d8952'],
  service: ['#7aa7da', '#5587a2'],
};

export default function ResourceCard({ resource, onBook, showBook = true }) {
  const Icon = TYPE_ICON[resource.type] || IconTractor;
  const mediaVariant = TYPE_ICON[resource.type] ? ` equipment-card-media--${resource.type}` : '';
  const [hillBack, hillFront] = TYPE_HILL_FILL[resource.type] || TYPE_HILL_FILL.tractor;

  return (
    <div className="equipment-card">
      <div className={`equipment-card-media${mediaVariant}`}>
        <span className="equipment-card-sun" aria-hidden="true" />
        <span className="equipment-card-tag">{resource.type}</span>
        <svg className="equipment-card-hills" viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 34 Q 80 6 175 28 T 320 20 L 320 60 L 0 60 Z" fill={hillBack} opacity="0.52" />
          <path d="M0 44 Q 110 20 220 42 T 320 34 L 320 60 L 0 60 Z" fill={hillFront} opacity="0.5" />
        </svg>
        <div className="equipment-card-emblem">
          <Icon />
        </div>
      </div>
      <div className="equipment-card-body">
        <div className="equipment-card-title">{resource.type}</div>
        <div className="equipment-card-meta">
          {resource.provider_name}{resource.provider_region ? ` · ${resource.provider_region}` : ''}
        </div>
        {resource.description && <p className="equipment-card-desc">{resource.description}</p>}
        <div className="equipment-card-price">
          <span>
            ₹{resource.usage_charge}
            <span style={{ fontWeight: 500, fontSize: '0.82rem', color: 'var(--ink-soft)' }}>/day</span>
          </span>
          {resource.times_booked > 0 && (
            <span className="helper-text" style={{ fontSize: '0.76rem' }}>{resource.times_booked}× booked</span>
          )}
        </div>
      </div>
      {showBook && (
        <div className="equipment-card-footer">
          <button type="button" className="btn btn-primary btn-block btn-sm" onClick={() => onBook(resource)}>
            Book now
          </button>
        </div>
      )}
    </div>
  );
}
