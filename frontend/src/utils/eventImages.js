const CATEGORY_FALLBACK_IMAGES = {
  concert: '/images/events/concert.jpg',
  conference: '/images/events/conference.jpg',
  sports: '/images/events/sports.jpg',
  theatre: '/images/events/theatre.jpg',
  other: '/images/events/other.jpg',
};

const CODE_IMAGE_MAP = {
  'CONC-2027-01': '/images/events/arijit-concert.jpg',
  'CONC-2027-SOLD': '/images/events/concert.jpg',
  'CON-2026': '/images/events/concert.jpg',
  'CON-909': '/images/events/acoustic-concert.jpg',
  'CONF-2027-02': '/images/events/conference.jpg',
  'TECH-08': '/images/events/conference.jpg',
  'TECH-19': '/images/events/design-workshop.jpg',
  'CONF-2025-PAST': '/images/events/conference.jpg',
  'SPRT-2027-03': '/images/events/sports.jpg',
  'SPT-404': '/images/events/sports.jpg',
  'SPT-220': '/images/events/badminton.jpg',
  'THTR-2027-04': '/images/events/theatre.jpg',
  'THT-112': '/images/events/theatre.jpg',
  'OTHR-2027-05': '/images/events/other.jpg',
  'OTH-305': '/images/events/film-vinyl.jpg',
};

const KEYWORD_IMAGE_RULES = [
  { pattern: /arijit|playback|bollywood/i, src: '/images/events/arijit-concert.jpg' },
  { pattern: /acoustic|unplugged|folk/i, src: '/images/events/acoustic-concert.jpg' },
  { pattern: /synthwave|electronic|dj|festival/i, src: '/images/events/concert.jpg' },
  { pattern: /design|motion|workshop|ux|ui/i, src: '/images/events/design-workshop.jpg' },
  { pattern: /ai|cloud|summit|tech|architecture|stack|expo/i, src: '/images/events/conference.jpg' },
  { pattern: /badminton|shuttle|tennis/i, src: '/images/events/badminton.jpg' },
  { pattern: /t20|cricket|stadium|league|match|clash/i, src: '/images/events/sports.jpg' },
  { pattern: /theatre|phantom|menagerie|stage|play|drama/i, src: '/images/events/theatre.jpg' },
  { pattern: /film|vinyl|cinema|movie/i, src: '/images/events/film-vinyl.jpg' },
  { pattern: /carnival|food|street|creators/i, src: '/images/events/other.jpg' },
];

const CATEGORY_HIGHLIGHTS = {
  concert: [
    'Live multi-camera stage production & spatial arena sound',
    'Dedicated beverage and merchandise concourse open before showtime',
    'Digital QR pass scan at main entry gates',
  ],
  conference: [
    'Keynote sessions, live demos, and interactive Q&A tracks',
    'Delegate check-in badge and networking lounge access included',
    'Session schedule & speaker notes synced to your digital pass',
  ],
  sports: [
    'Full stadium bowl access with clear sightlines to the pitch/court',
    'Pre-match fan zone, food courts, and hydration stations',
    'Express gate entry starting 75 minutes before first whistle',
  ],
  theatre: [
    'Reserved auditorium seating with calibrated hall acoustics',
    'Printed playbill & intermission foyer refreshments available',
    'Late seating paused during active scenes to preserve atmosphere',
  ],
  other: [
    'Curated showcase booths, live sets, and interactive pop-up zones',
    'All-access entry wristband issued upon digital ticket scan',
    'Open-flow venue layout with indoor and outdoor seating areas',
  ],
};

function resolveUploadedImageUrl(rawUrl) {
  if (!rawUrl.startsWith('/event-title-images/')) {
    return rawUrl;
  }

  const apiBase = import.meta.env.VITE_API_URL || '';
  if (/^https?:\/\//i.test(apiBase)) {
    try {
      const { origin } = new URL(apiBase);
      return `${origin}${rawUrl}`;
    } catch {
      return rawUrl;
    }
  }

  return rawUrl;
}

export function getEventImage(event) {
  if (!event) return CATEGORY_FALLBACK_IMAGES.other;

  if (event.imageUrl && String(event.imageUrl).trim()) {
    return resolveUploadedImageUrl(String(event.imageUrl).trim());
  }

  const code = String(event.eventCode || '').trim().toUpperCase();
  if (code && CODE_IMAGE_MAP[code]) {
    return CODE_IMAGE_MAP[code];
  }

  const haystack = `${event.name || ''} ${event.description || ''}`;
  for (const rule of KEYWORD_IMAGE_RULES) {
    if (rule.pattern.test(haystack)) {
      return rule.src;
    }
  }

  return CATEGORY_FALLBACK_IMAGES[event.category] || CATEGORY_FALLBACK_IMAGES.other;
}

export function getCategoryLabel(category) {
  const map = {
    concert: 'Concert',
    conference: 'Conference',
    sports: 'Sports',
    theatre: 'Theatre',
    other: 'Showcase & Festival',
  };
  return map[category] || 'Live Event';
}

export function getEventExpandedDetails(event) {
  const category = event?.category || 'other';
  const highlights = CATEGORY_HIGHLIGHTS[category] || CATEGORY_HIGHLIGHTS.other;

  const eventDate = new Date(event?.dateTime);
  let doorsLabel = 'Doors open 60 min prior';
  if (!Number.isNaN(eventDate.getTime())) {
    const doorsDate = new Date(eventDate.getTime() - 60 * 60 * 1000);
    const doorsTime = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(doorsDate);
    doorsLabel = `Doors open at ${doorsTime} (60 min prior)`;
  }

  return {
    categoryLabel: getCategoryLabel(category),
    doorsLabel,
    highlights,
    entryNote: 'Instant mobile E-ticket verification at the venue gate',
    policyNote: 'Free online cancellation anytime before the event starts',
  };
}
