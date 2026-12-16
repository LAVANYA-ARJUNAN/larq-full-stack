import useSettings from '../hooks/useSettings';

const BrandLogo = ({ variant = 'dark', badge = '', compact = false }) => {
  const { settings } = useSettings();
  const name = settings.brandName || 'AERA';
  const isLight = variant === 'light';
  const fg = isLight ? '#ffffff' : '#09090b';
  const bg = isLight ? '#ffffff' : '#09090b';
  const inner = isLight ? '#09090b' : '#ffffff';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '11px',
        color: fg,
      }}
    >
      <svg
        width={compact ? 28 : 32}
        height={compact ? 28 : 32}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect x="2" y="2" width="32" height="32" rx="9" fill={bg} />
        {/* Optical UV-C Halo */}
        <circle
          cx="18"
          cy="18"
          r="9.5"
          stroke={inner}
          strokeWidth="1.5"
          strokeDasharray="44 12"
          strokeLinecap="round"
        />
        {/* Precision Droplet Core */}
        <path
          d="M18 10.5C18 10.5 13.5 16.1 13.5 19.2C13.5 21.7 15.5 23.7 18 23.7C20.5 23.7 22.5 21.7 22.5 19.2C22.5 16.1 18 10.5 18 10.5Z"
          fill={inner}
        />
        {/* UV Pulse Accent Dot */}
        <circle cx="26.5" cy="9.5" r="2.1" fill="#38bdf8" />
      </svg>

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
          gap: '8px',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: compact ? '1.15rem' : '1.3rem',
            fontWeight: 700,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            lineHeight: 1,
          }}
        >
          {name}
        </span>

        {badge ? (
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.62rem',
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              padding: '2px 6px',
              borderRadius: '4px',
              border: `1px solid ${isLight ? 'rgba(255,255,255,0.28)' : 'rgba(9,9,11,0.2)'}`,
              opacity: 0.85,
            }}
          >
            {badge}
          </span>
        ) : null}
      </span>
    </span>
  );
};

export default BrandLogo;
