/**
 * Bespoke dark-editorial SVG artwork tailored to each project's real domain.
 * Zero stock imagery or unrelated filler decorations.
 */
export function ProjectArtwork({ type }) {
  if (type === 'agroflow') {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0b0c]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 64% at 62% 48%, rgba(181,18,27,0.3) 0%, rgba(9,9,9,0) 70%)',
          }}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 640 400"
          fill="none"
          aria-hidden="true"
          className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        >
          {/* Subtle topographic contour grid */}
          <g stroke="rgba(245,245,245,0.08)" strokeWidth="1">
            <path d="M0 320 Q160 250 320 290 T640 240" />
            <path d="M0 280 Q180 200 340 250 T640 190" />
            <path d="M0 240 Q200 150 360 210 T640 140" />
            <path d="M0 200 Q220 110 380 170 T640 95" />
            <path d="M0 360 Q140 310 300 340 T640 295" />
          </g>
          {/* Market rate / crop flow crimson signal curve */}
          <path
            d="M48 290 L135 245 L218 262 L308 175 L395 198 L492 118 L592 136"
            stroke="#E32636"
            strokeWidth="2.5"
          />
          <path
            d="M48 290 L135 245 L218 262 L308 175 L395 198 L492 118 L592 136 L592 400 L48 400 Z"
            fill="url(#agro-fill)"
          />
          {/* Farmer ↔ Buyer connection nodes */}
          {[
            [48, 290],
            [135, 245],
            [308, 175],
            [492, 118],
            [592, 136],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="10" stroke="rgba(227,38,54,0.45)" strokeWidth="1" />
              <circle cx={cx} cy={cy} r="4" fill={i === 3 ? '#F5F5F5' : '#E32636'} />
            </g>
          ))}
          <text
            x="48"
            y="62"
            fill="rgba(245,245,245,0.52)"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            letterSpacing="3"
          >
            SUPPLY FLOW / MARKET RATE
          </text>
          <defs>
            <linearGradient id="agro-fill" x1="0" y1="118" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B5121B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#090909" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (type === 'cybershield') {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0b0c]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(227,38,54,0.28) 0%, rgba(181,18,27,0.12) 40%, rgba(9,9,9,0) 72%)',
          }}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 640 400"
          fill="none"
          aria-hidden="true"
          className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        >
          {/* Radial tracking rings */}
          {[78, 122, 168, 214].map((r) => (
            <circle
              key={r}
              cx="320"
              cy="205"
              r={r}
              stroke="rgba(245,245,245,0.08)"
              strokeWidth="1"
              strokeDasharray={r === 122 ? '4 6' : undefined}
            />
          ))}
          {/* Outer crosshairs */}
          <line x1="90" y1="205" x2="550" y2="205" stroke="rgba(245,245,245,0.08)" />
          <line x1="320" y1="28" x2="320" y2="375" stroke="rgba(245,245,245,0.08)" />
          {/* Geometric Shield Silhouette */}
          <path
            d="M320 76 L412 114 V206 C412 268 370 310 320 336 C270 310 228 268 228 206 V114 L320 76 Z"
            fill="rgba(181,18,27,0.14)"
            stroke="#E32636"
            strokeWidth="2"
          />
          <path
            d="M320 104 L388 132 V203 C388 249 356 282 320 302 C284 282 252 249 252 203 V132 L320 104 Z"
            stroke="rgba(245,245,245,0.3)"
            strokeWidth="1"
          />
          <circle cx="320" cy="200" r="14" stroke="#F5F5F5" strokeWidth="1.5" />
          <circle cx="320" cy="200" r="4" fill="#E32636" />
          <text
            x="48"
            y="54"
            fill="rgba(245,245,245,0.52)"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            letterSpacing="3"
          >
            REPORT &amp; TRACKING
          </text>
        </svg>
      </div>
    );
  }

  // Blood Donation Management System — wide monochrome & crimson pulse monolith
  return (
    <div className="relative aspect-[16/8] w-full overflow-hidden bg-[#0b0b0c] sm:aspect-[21/8]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 80% at 50% 50%, rgba(227,38,54,0.28) 0%, rgba(181,18,27,0.1) 46%, rgba(9,9,9,0) 76%)',
        }}
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 960 340"
        fill="none"
        aria-hidden="true"
        className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
      >
        {/* Subtle horizontal calibration rails */}
        {[70, 120, 170, 220, 270].map((y) => (
          <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="rgba(245,245,245,0.06)" />
        ))}
        {/* Pulse coordination line connecting donors, blood banks & hospitals */}
        <path
          d="M0 170 H230 L268 170 L296 105 L330 245 L366 64 L402 222 L434 170 H540 L570 128 L602 212 L636 170 H960"
          stroke="#E32636"
          strokeWidth="2.5"
        />
        {[
          { x: 145, label: 'DONORS' },
          { x: 485, label: 'BLOOD BANKS' },
          { x: 815, label: 'HOSPITALS' },
        ].map((node) => (
          <g key={node.label}>
            <circle cx={node.x} cy="170" r="18" stroke="rgba(245,245,245,0.22)" strokeWidth="1" />
            <circle cx={node.x} cy="170" r="5" fill="#F5F5F5" />
            <text
              x={node.x}
              y="222"
              textAnchor="middle"
              fill="rgba(245,245,245,0.58)"
              fontFamily="JetBrains Mono, monospace"
              fontSize="11"
              letterSpacing="2.5"
            >
              {node.label}
            </text>
          </g>
        ))}
        <text
          x="48"
          y="48"
          fill="rgba(245,245,245,0.52)"
          fontFamily="JetBrains Mono, monospace"
          fontSize="11"
          letterSpacing="3"
        >
          COORDINATION NETWORK
        </text>
      </svg>
    </div>
  );
}
