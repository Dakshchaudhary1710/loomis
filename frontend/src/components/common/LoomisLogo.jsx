/** Reusable Loomis brand mark matching the exact provided SVG geometry and colors. */
export default function LoomisLogo({ size = 50, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className || undefined}
      style={{ display: "block", flexShrink: 0 }}
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="46" fill="#E7EDF5" stroke="#3F5F8F" strokeWidth="4" />
      <path
        d="M 35 28 V 55 A 8 8 0 0 0 43 63 H 47 A 8 8 0 0 0 55 55 V 45 A 8 8 0 0 1 63 37 H 65 A 8 8 0 0 1 73 45 V 68"
        stroke="#3F5F8F"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="73,54 63,68 83,68" fill="#5E8065" />
    </svg>
  );
}
