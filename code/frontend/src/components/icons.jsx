// Minimal inline SVG icon set (no external dependency) crafted for the
// AgriAid farmer ecosystem: navigation, stat cards, and farm equipment.
const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
};

export const IconHome = (p) => (
  <svg {...common} {...p}><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" /></svg>
);
export const IconSearch = (p) => (
  <svg {...common} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const IconCalendar = (p) => (
  <svg {...common} {...p}><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>
);
export const IconWrench = (p) => (
  <svg {...common} {...p}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2-2z" /></svg>
);
export const IconLifeBuoy = (p) => (
  <svg {...common} {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" /><path d="m5.5 5.5 3.2 3.2M18.5 5.5l-3.2 3.2M5.5 18.5l3.2-3.2M18.5 18.5l-3.2-3.2" /></svg>
);
export const IconLogOut = (p) => (
  <svg {...common} {...p}><path d="M9 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>
);
export const IconBadge = (p) => (
  <svg {...common} {...p}><path d="M12 2l2.4 1.7 2.9-.2 1 2.7 2.5 1.5-.9 2.8.9 2.8-2.5 1.5-1 2.7-2.9-.2L12 19l-2.4-1.7-2.9.2-1-2.7-2.5-1.5.9-2.8-.9-2.8 2.5-1.5 1-2.7 2.9.2z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const IconClock = (p) => (
  <svg {...common} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
);
export const IconRupee = (p) => (
  <svg {...common} {...p}><path d="M6 4h12M6 9h12M6 4c4.5 0 8 1.4 8 5s-3.5 5-8 5l8 6" /></svg>
);
export const IconMapPin = (p) => (
  <svg {...common} {...p}><path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const IconStar = (p) => (
  <svg {...common} {...p}><path d="m12 3 2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.2-5.4 3.2 1.3-6L3.3 9.2l6.1-.6z" /></svg>
);

export const IconSprout = (p) => (
  <svg {...common} {...p}>
    <path d="M12 21v-9" />
    <path d="M12 12C12 7.5 15.5 4 20 4c0 4.5-3.5 8-8 8Z" />
    <path d="M12 14c0-3.8-3-6.8-7-6.8 0 3.8 3 6.8 7 6.8Z" />
  </svg>
);

export const IconSun = (p) => (
  <svg {...common} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
  </svg>
);

export const IconUsers = (p) => (
  <svg {...common} {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="3.5" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.85" />
    <path d="M16 3.5a3.5 3.5 0 0 1 0 7" />
  </svg>
);

export const IconDocument = (p) => (
  <svg {...common} {...p}>
    <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v5h5M9 13h6M9 17h4" />
  </svg>
);

export const IconShield = (p) => (
  <svg {...common} {...p}>
    <path d="M12 3 4.5 6v5.5c0 4.9 3.2 8.9 7.5 10 4.3-1.1 7.5-5.1 7.5-10V6L12 3Z" />
    <path d="m9 12.2 2 2 4-4" />
  </svg>
);

export const IconTractor = (p) => (
  <svg {...common} {...p}>
    <circle cx="7" cy="17" r="3.5" />
    <circle cx="18" cy="18" r="2.2" />
    <path d="M10.5 17H15.8" />
    <path d="M5 13.8V8.5A1.5 1.5 0 0 1 6.5 7h4l1.5 4h5.5a2 2 0 0 1 2 2v2.8" />
    <path d="M14 7V4.5" />
  </svg>
);

export const IconHarvester = (p) => (
  <svg {...common} {...p}>
    <path d="M12 20V4" />
    <path d="M12 7c2.8 0 4.5-1.5 5-3.5-2.5 0-4.2 1.2-5 3.5Z" />
    <path d="M12 11c2.8 0 4.5-1.5 5-3.5-2.5 0-4.2 1.2-5 3.5Z" />
    <path d="M12 9c-2.8 0-4.5-1.5-5-3.5 2.5 0 4.2 1.2 5 3.5Z" />
    <path d="M12 14c-2.8 0-4.5-1.5-5-3.5 2.5 0 4.2 1.2 5 3.5Z" />
  </svg>
);

export const IconPump = (p) => (
  <svg {...common} {...p}>
    <path d="M12 3.5C12 3.5 6.5 10 6.5 14a5.5 5.5 0 0 0 11 0C17.5 10 12 3.5 12 3.5Z" />
    <path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
  </svg>
);

export const IconRotavator = (p) => (
  <svg {...common} {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.3 6.3l2.2 2.2M15.5 15.5l2.2 2.2M17.7 6.3l-2.2 2.2M8.5 15.5l-2.2 2.2" />
  </svg>
);

export const IconTrailer = (p) => (
  <svg {...common} {...p}>
    <rect x="3" y="7" width="14" height="8" rx="1.5" />
    <path d="M17 15h4M7 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
  </svg>
);

export const IconChevronDown = (p) => (
  <svg {...common} {...p}><path d="m6 9 6 6 6-6" /></svg>
);

export const IconChevronRight = (p) => (
  <svg {...common} {...p}><path d="m9 6 6 6-6 6" /></svg>
);

export const IconCheck = (p) => (
  <svg {...common} {...p}><path d="m5 12 5 5L20 7" /></svg>
);

export const IconX = (p) => (
  <svg {...common} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>
);

export const IconTable = (p) => (
  <svg {...common} {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 10h18M9 4v16" />
  </svg>
);

export const IconGrid = (p) => (
  <svg {...common} {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </svg>
);

export const IconInfo = (p) => (
  <svg {...common} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
);
