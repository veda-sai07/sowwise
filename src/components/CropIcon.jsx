// Simple flat crop icons (inline SVG, no images to download).
const ICONS = {
  chilli: (
    <>
      <path d="M30 10 C34 8 38 10 38 14" fill="none" stroke="#2f6b3a" strokeWidth="3" strokeLinecap="round" />
      <path d="M26 14 C38 12 44 24 34 40 C30 46 22 50 14 52 C20 44 14 34 18 24 C20 18 22 15 26 14 Z" fill="#d32f2f" />
      <path d="M26 14 C22 15 20 18 18 24" fill="none" stroke="#ef7a73" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 13 L30 9 L33 15 Z" fill="#2f6b3a" />
    </>
  ),
  cotton: (
    <>
      <path d="M32 54 V34" stroke="#2f6b3a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22" cy="26" r="9" fill="#fff" stroke="#c9d6c3" strokeWidth="2" />
      <circle cx="32" cy="20" r="10" fill="#fff" stroke="#c9d6c3" strokeWidth="2" />
      <circle cx="42" cy="26" r="9" fill="#fff" stroke="#c9d6c3" strokeWidth="2" />
      <circle cx="32" cy="30" r="9" fill="#fff" />
      <path d="M20 36 L32 32 L44 36 L38 44 L26 44 Z" fill="#6b4420" />
    </>
  ),
  maize: (
    <>
      <path d="M32 8 C42 12 46 28 40 44 C38 50 26 50 24 44 C18 28 22 12 32 8 Z" fill="#f2c200" />
      <path d="M26 20 H38 M25 28 H39 M25 36 H39 M27 44 H37 M32 10 V48" stroke="#c99a00" strokeWidth="1.5" />
      <path d="M32 56 C16 52 12 34 18 20 C20 36 26 46 32 48 Z" fill="#2f6b3a" />
      <path d="M32 56 C48 52 52 34 46 20 C44 36 38 46 32 48 Z" fill="#4a9a58" />
    </>
  ),
  turmeric: (
    <>
      <path d="M12 44 C10 36 18 30 26 30 L48 18 C54 16 56 22 52 26 L36 42 C30 50 16 52 12 44 Z" fill="#e8960c" />
      <path d="M22 38 L30 36 M32 32 L40 28 M38 40 L44 34" stroke="#b36b00" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 22 C14 12 22 8 30 8 C30 16 24 22 14 22 Z" fill="#2f6b3a" />
    </>
  ),
  groundnut: (
    <>
      <path d="M20 12 C32 6 44 16 40 28 C38 32 40 34 42 38 C46 50 34 58 24 54 C14 50 14 42 20 36 C24 32 22 30 18 26 C12 20 14 14 20 12 Z" fill="#d9a066" />
      <path d="M22 20 L26 22 M30 14 L33 18 M24 42 L28 44 M32 48 L35 46 M30 30 L34 32" stroke="#a8713a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  paddy: (
    <>
      <path d="M32 56 V14" stroke="#2f6b3a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="24" cy="20" rx="5" ry="8" fill="#e5b73b" transform="rotate(-25 24 20)" />
      <ellipse cx="40" cy="20" rx="5" ry="8" fill="#e5b73b" transform="rotate(25 40 20)" />
      <ellipse cx="22" cy="34" rx="5" ry="8" fill="#e5b73b" transform="rotate(-25 22 34)" />
      <ellipse cx="42" cy="34" rx="5" ry="8" fill="#e5b73b" transform="rotate(25 42 34)" />
      <ellipse cx="32" cy="12" rx="4" ry="8" fill="#e5b73b" />
    </>
  ),
};

export default function CropIcon({ crop, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="cropicon">
      {ICONS[crop] || ICONS.paddy}
    </svg>
  );
}
