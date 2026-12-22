// EduGate "Open Gate" mark: an arch (the gate) over an open book (amber).
// The arch uses currentColor, so set a text colour on it, e.g. "text-white"
// on dark backgrounds or "text-[#0F2A3D]" on light ones.
export default function EduGateLogo({ className = "w-8 h-8", title = "EduGate", style }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      style={style}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M14 58 V30 a18 18 0 0 1 36 0 V58"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M20 52 q6 -4 12 0 q6 -4 12 0 V40 q-6 -4 -12 0 q-6 -4 -12 0 Z"
        fill="#F2A93B"
      />
    </svg>
  );
}
