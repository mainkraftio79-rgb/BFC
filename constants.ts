export const CATEGORY_DEFAULT = 0x0001;
export const CATEGORY_BALL = 0x0002;
export const CATEGORY_BOTTLE = 0x0004;
export const CATEGORY_SENSOR = 0x0008;

export const COLORS = {
  BALL: '#bef264', // Lime-400
  BOTTLE: '#60a5fa', // Lighter Blue for glass effect
  BOTTLE_RIM: '#3b82f6',
  LINE: '#e2e8f0', 
  SQUARE: '#f43f5e', 
  CIRCLE: '#f59e0b', 
  SPEED_UP: '#facc15',
  SELECTION: 'rgba(255, 255, 255, 0.5)',
};

export const TRAMPOLINE_RESTITUTION = 1.5; // Extra bouncy
export const BALL_RESTITUTION = 0.0; // No inherent bounce
export const DEFAULT_RESTITUTION = 0.2;

// SVG Textures encoded as Data URIs
const svgToDataUri = (svgString: string) => `data:image/svg+xml;base64,${btoa(svgString)}`;

export const SPRITES = {
  BALL: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <defs>
        <radialGradient id="g1" cx="35%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#d9f99d"/>
          <stop offset="100%" stop-color="#65a30d"/>
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="19" fill="url(#g1)" stroke="#4d7c0f" stroke-width="1"/>
      <path d="M 8,10 Q 20,30 32,10" fill="none" stroke="white" stroke-width="2" opacity="0.9"/>
      <path d="M 8,30 Q 20,10 32,30" fill="none" stroke="white" stroke-width="2" opacity="0.9"/>
    </svg>
  `),
  SQUARE: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
      <defs>
        <linearGradient id="g2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fb7185"/>
          <stop offset="100%" stop-color="#be123c"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="56" height="56" rx="8" fill="#1f2937" stroke="#374151" stroke-width="2"/>
      <rect x="8" y="8" width="44" height="44" rx="4" fill="url(#g2)"/>
      <circle cx="30" cy="30" r="12" fill="none" stroke="white" stroke-width="3" opacity="0.4"/>
      <path d="M 30,12 L 30,18 M 30,42 L 30,48 M 12,30 L 18,30 M 42,30 L 48,30" stroke="white" stroke-width="2" opacity="0.6"/>
    </svg>
  `),
  CIRCLE: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
      <defs>
        <radialGradient id="g3" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#b45309"/>
        </radialGradient>
      </defs>
      <circle cx="30" cy="30" r="28" fill="url(#g3)" stroke="#78350f" stroke-width="1"/>
      <circle cx="20" cy="20" r="5" fill="white" opacity="0.3"/>
    </svg>
  `),
  LINE: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="150" height="20" viewBox="0 0 150 20">
      <defs>
        <linearGradient id="g4" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="148" height="18" rx="4" fill="url(#g4)" stroke="#64748b" stroke-width="1"/>
      <rect x="5" y="5" width="140" height="10" rx="2" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2"/>
      <circle cx="8" cy="10" r="2" fill="#475569"/>
      <circle cx="142" cy="10" r="2" fill="#475569"/>
    </svg>
  `),
  SPEED_UP: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
      <defs>
        <linearGradient id="g5" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>
      <path d="M 5,20 L 30,20 L 30,5 L 55,30 L 30,55 L 30,40 L 5,40 Z" fill="url(#g5)" stroke="#a16207" stroke-width="2" filter="url(#glow)"/>
    </svg>
  `)
};