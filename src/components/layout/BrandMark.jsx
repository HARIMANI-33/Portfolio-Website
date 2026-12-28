/**
 * Bespoke angular geometric "HP" monogram mark inspired by Reference 1.
 */
export function BrandMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 40 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left H upright + diagonal slash crossbar */}
      <path d="M2 2H9V30H2V2Z" fill="#E32636" />
      <path d="M9 13H21L17 19H9V13Z" fill="#B5121B" />
      {/* Center shared pillar */}
      <path d="M17 2H24V30H17V2Z" fill="#E32636" />
      {/* Right P geometric angular bowl */}
      <path d="M24 2H34L39 9V16L33 21H24V15H31L33 13V10L30 8H24V2Z" fill="#E32636" />
    </svg>
  );
}
