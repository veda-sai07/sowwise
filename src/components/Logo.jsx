// SowWise logo mark: a sprout growing from a field, inside a rounded badge.
export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="SowWise" className="logo">
      <rect width="48" height="48" rx="12" fill="#ffffff" />
      <path d="M6 36 Q24 30 42 36 L42 42 Q42 44 40 44 L8 44 Q6 44 6 42 Z" fill="#8a5a2b" />
      <path d="M6 36 Q24 30 42 36" fill="none" stroke="#6b4420" strokeWidth="1.5" />
      <path d="M24 34 V20" stroke="#1f4b28" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 24 C24 15 17 12 10 13 C10 21 16 25 24 24 Z" fill="#2f6b3a" />
      <path d="M24 20 C24 12 30 8 38 9 C38 17 32 21 24 20 Z" fill="#4a9a58" />
    </svg>
  );
}
