/**
 * Clean, smooth CSS/SVG animated ergonomic illustrations for everyday desk stretches:
 * 1. 'overhead' — Angkat & Regangkan Kedua Lengan ke Atas
 * 2. 'shoulder' — Putar Kedua Bahu ke Belakang
 * 3. 'neck'     — Miringkan Leher ke Kanan & Kiri
 */

export function StretchAnimation({ type, compact = false }) {
  const cls = compact ? 'h-full w-full' : 'aspect-[4/3] w-full';

  if (type === 'overhead') {
    return (
      <svg
        viewBox="0 0 320 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cls}
        role="img"
        aria-label="Animasi peregangan mengangkat kedua lengan lurus ke atas"
      >
        <rect width="320" height="240" fill="#FAF7F5" />

        {/* Soft circular backdrop */}
        <circle cx="160" cy="136" r="82" fill="#FBE5E9" opacity="0.55" />

        {/* Chair backrest */}
        <rect x="114" y="130" width="92" height="72" rx="14" fill="#CBD5E1" />
        <rect x="122" y="138" width="76" height="58" rx="10" fill="#E2E8F0" />

        {/* Animated upward stretch arrows */}
        <g className="anim-arrow-up" stroke="#7F1D2C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M96 76V46" />
          <path d="M88 54L96 46L104 54" />
          <path d="M224 76V46" />
          <path d="M216 54L224 46L232 54" />
        </g>

        {/* Torso + head lifting gently */}
        <g className="anim-torso-lift">
          {/* Torso */}
          <path
            d="M124 218V154C124 139 136 128 152 128H168C184 128 196 139 196 154V218H124Z"
            fill="#7F1D2C"
          />
          {/* Collar */}
          <path d="M148 128Q160 140 172 128" stroke="#611421" strokeWidth="4" fill="none" />
          {/* Neck */}
          <rect x="151" y="110" width="18" height="22" rx="7" fill="#E6B89C" />
          {/* Head */}
          <circle cx="160" cy="96" r="22" fill="#F1C7AD" />
          {/* Hair */}
          <path
            d="M138 94C138 78 148 70 161 70C174 70 182 79 182 94C176 85 167 82 158 83C149 84 143 88 138 94Z"
            fill="#1E293B"
          />
          {/* Calm smile */}
          <path d="M153 104Q160 109 167 104" stroke="#7C4A33" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="152" cy="95" r="2.2" fill="#1E293B" />
          <circle cx="168" cy="95" r="2.2" fill="#1E293B" />
        </g>

        {/* Animated raised arms clasping overhead */}
        <g className="anim-arms-up">
          {/* Left arm up */}
          <path
            d="M132 140C122 104 126 62 152 44"
            stroke="#7F1D2C"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Right arm up */}
          <path
            d="M188 140C198 104 194 62 168 44"
            stroke="#7F1D2C"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Clasped hands overhead */}
          <rect x="145" y="34" width="30" height="16" rx="8" fill="#F1C7AD" stroke="#D49E7F" strokeWidth="1.5" />
        </g>

        {/* Desk edge */}
        <rect x="64" y="214" width="192" height="12" rx="6" fill="#CBD5E1" />
      </svg>
    );
  }

  if (type === 'shoulder') {
    return (
      <svg
        viewBox="0 0 320 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cls}
        role="img"
        aria-label="Animasi peregangan memutar kedua bahu ke belakang"
      >
        <rect width="320" height="240" fill="#FAF7F5" />

        {/* Soft circular backdrop */}
        <circle cx="160" cy="132" r="82" fill="#FBE5E9" opacity="0.55" />

        {/* Chair backrest */}
        <rect x="110" y="122" width="100" height="82" rx="14" fill="#CBD5E1" />
        <rect x="118" y="130" width="84" height="66" rx="10" fill="#E2E8F0" />

        {/* Stationary core torso */}
        <path
          d="M126 218V144C126 132 136 124 148 124H172C184 124 194 132 194 144V218H126Z"
          fill="#7F1D2C"
        />

        {/* Animated rolling shoulders & arms */}
        <g className="anim-shoulder-left">
          <path
            d="M132 136C116 138 110 154 114 196"
            stroke="#6E1926"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="126" cy="138" r="11" fill="#C95267" opacity="0.35" />
        </g>

        <g className="anim-shoulder-right">
          <path
            d="M188 136C204 138 210 154 206 196"
            stroke="#6E1926"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="194" cy="138" r="11" fill="#C95267" opacity="0.35" />
        </g>

        {/* Rotating circular motion arrows around shoulders */}
        <g className="anim-spin-ccw" stroke="#7F1D2C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M98 116A20 20 0 1 1 82 142" />
          <path d="M90 112L99 116L94 125" />
        </g>
        <g className="anim-spin-cw" stroke="#7F1D2C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M222 116A20 20 0 1 0 238 142" />
          <path d="M230 112L221 116L226 125" />
        </g>

        {/* Neck & head */}
        <rect x="150" y="104" width="20" height="24" rx="8" fill="#E6B89C" />
        <circle cx="160" cy="86" r="24" fill="#F1C7AD" />
        <path
          d="M136 84C136 67 147 58 161 58C175 58 184 68 184 84C178 75 168 72 158 73C148 74 142 78 136 84Z"
          fill="#1E293B"
        />
        <circle cx="151" cy="85" r="2.3" fill="#1E293B" />
        <circle cx="169" cy="85" r="2.3" fill="#1E293B" />
        <path d="M153 95Q160 100 167 95" stroke="#7C4A33" strokeWidth="2.3" strokeLinecap="round" />

        {/* Desk edge */}
        <rect x="64" y="214" width="192" height="12" rx="6" fill="#CBD5E1" />
      </svg>
    );
  }

  // 'neck' — Miringkan Leher ke Kanan & Kiri
  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cls}
      role="img"
      aria-label="Animasi peregangan memiringkan leher ke kanan dan ke kiri"
    >
      <rect width="320" height="240" fill="#FAF7F5" />

      {/* Soft circular backdrop */}
      <circle cx="160" cy="132" r="82" fill="#FBE5E9" opacity="0.55" />

      {/* Chair backrest */}
      <rect x="110" y="122" width="100" height="82" rx="14" fill="#CBD5E1" />
      <rect x="118" y="130" width="84" height="66" rx="10" fill="#E2E8F0" />

      {/* Relaxed shoulders & torso */}
      <path
        d="M116 218V154C116 138 130 128 148 128H172C190 128 204 138 204 154V218H116Z"
        fill="#7F1D2C"
      />
      <path d="M146 128Q160 142 174 128" stroke="#611421" strokeWidth="4" fill="none" />

      {/* Curved side-tilt guide arrows */}
      <g stroke="#7F1D2C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
        <path d="M118 68C105 76 99 90 100 104" />
        <path d="M94 98L100 105L106 97" />
        <path d="M202 68C215 76 221 90 220 104" />
        <path d="M214 97L220 105L226 98" />
      </g>

      {/* Animated tilting head & neck */}
      <g className="anim-neck-tilt">
        <rect x="150" y="104" width="20" height="28" rx="8" fill="#E6B89C" />
        <circle cx="160" cy="86" r="24" fill="#F1C7AD" />
        <path
          d="M136 84C136 67 147 58 161 58C175 58 184 68 184 84C178 75 168 72 158 73C148 74 142 78 136 84Z"
          fill="#1E293B"
        />
        {/* Calmly closed eyes */}
        <path d="M147 85Q151 89 155 85" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M165 85Q169 89 173 85" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M153 96Q160 101 167 96" stroke="#7C4A33" strokeWidth="2.3" strokeLinecap="round" />
      </g>

      {/* Desk edge */}
      <rect x="64" y="214" width="192" height="12" rx="6" fill="#CBD5E1" />
    </svg>
  );
}
