// Decorative drawings copied from the Main.dc.html mockup (hero rack and
// category cards). Product photos come from the API; these are only decoration.

// Paths of the garment shapes used in the drawings
const JACKET = 'M66 30 L42 40 L24 140 L44 144 L56 96 L56 172 L144 172 L144 96 L156 144 L176 140 L158 40 L134 30 L116 46 L100 36 L84 46 Z';
const HOODIE = 'M70 40 L46 50 L26 132 L46 138 L58 96 L58 172 L142 172 L142 96 L154 138 L174 132 L154 50 L130 40 C128 22 114 14 100 14 C86 14 72 22 70 40 Z';
const HOOD = 'M84 40 C84 30 116 30 116 40 C116 52 84 52 84 40 Z';
const TEE = 'M68 34 L46 42 L20 66 L36 92 L54 82 L54 170 L146 170 L146 82 L164 92 L180 66 L154 42 L132 34 C128 46 116 54 100 54 C84 54 72 46 68 34 Z';

// Hero: clothing rack with a jacket, hoodie, t-shirt and overshirt
export function HeroRack() {
  return (
    <svg viewBox="0 0 600 470" className="block w-full max-w-[600px]" role="img" aria-label="Clothing rack with a jacket, hoodie, t-shirt and overshirt">
      <path d="M30 30 L30 462 M570 30 L570 462" stroke="#1A1816" strokeWidth="7" fill="none" />
      <path d="M22 30 L578 30" stroke="#1A1816" strokeWidth="9" strokeLinecap="round" />
      <path d="M4 462 L64 462 M536 462 L596 462" stroke="#1A1816" strokeWidth="7" strokeLinecap="round" />
      <g stroke="#6B5A45" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M150 34 L150 48 M116 70 L150 48 L184 70" />
        <path d="M250 34 L250 48 M216 70 L250 48 L284 70" />
        <path d="M350 34 L350 48 M316 70 L350 48 L384 70" />
        <path d="M450 34 L450 48 M416 70 L450 48 L484 70" />
      </g>
      <g transform="translate(-5,33) scale(1.55)">
        <path d={JACKET} fill="#1D1B19" />
        <path d="M100 40 L100 172" stroke="#3B3733" strokeWidth="1.2" />
      </g>
      <g transform="translate(95,33) scale(1.55)">
        <path d={HOODIE} fill="#D9C3A5" />
        <path d={HOOD} fill="#BFA582" />
        <path d="M74 128 L126 128 L132 152 L68 152 Z" fill="none" stroke="#BFA582" strokeWidth="1.5" />
      </g>
      <g transform="translate(195,33) scale(1.55)">
        <path d={TEE} fill="#FAF7F2" stroke="#CFC6B8" strokeWidth="1.5" />
      </g>
      <g transform="translate(295,33) scale(1.55)">
        <path d={JACKET} fill="#2B3445" />
        <path d="M100 40 L100 172" stroke="#465066" strokeWidth="1.2" />
      </g>
      <rect x="220" y="398" width="160" height="22" rx="4" fill="#1D1B19" />
      <rect x="228" y="376" width="146" height="22" rx="4" fill="#FAF7F2" stroke="#CFC6B8" />
      <rect x="224" y="354" width="152" height="22" rx="4" fill="#D9C3A5" />
      <rect x="210" y="420" width="180" height="42" fill="#B7A68E" />
    </svg>
  );
}

export function JacketDrawing({ className }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path d={JACKET} fill="#1D1B19" />
    </svg>
  );
}

export function HoodieDrawing({ className }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path d={HOODIE} fill="#D9C3A5" />
      <path d={HOOD} fill="#BFA582" />
    </svg>
  );
}

export function BagDrawing({ className }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path d="M76 74 C76 34 124 34 124 74" fill="none" stroke="#1D1B19" strokeWidth="6" />
      <path d="M50 70 L150 70 L160 176 L40 176 Z" fill="#1D1B19" />
    </svg>
  );
}

// Olive overshirt in "The Winter Edit" banner
export function OvershirtDrawing({ className }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path d={JACKET} fill="#6B6B4E" />
      <path d="M100 40 L100 172" stroke="#868665" strokeWidth="1.5" />
      <path d="M66 110 L88 110 L88 128 L66 128 Z M112 110 L134 110 L134 128 L112 128 Z" fill="none" stroke="#868665" strokeWidth="1.5" />
    </svg>
  );
}
