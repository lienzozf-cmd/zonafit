import { useId } from 'react';

interface FitAvatarProps {
  gender: 'hombre' | 'mujer';
  height: number;
  weight: number;
}

export default function FitAvatar({ gender, height, weight }: FitAvatarProps) {
  const id = useId().replace(/:/g, '');
  const female = gender === 'mujer';
  // Deliberately stylized athletic proportions, independent of size recommendations.
  const heightScale = .8 + (Math.min(210, Math.max(140, height)) - 140) / 70 * .24;
  const weightRatio = (Math.min(260, Math.max(80, weight)) - 80) / 180;
  // A lighter female build is slimmer; the same weight looks leaner on a taller frame.
  const femaleHeightFactor = Math.min(1.1, Math.max(.92, Math.sqrt(178 / height)));
  const widthScale = female
    ? (.68 + Math.pow(weightRatio, .85) * .4) * femaleHeightFactor
    : .84 + weightRatio * .32;
  const color = female ? '#f472b6' : '#38bdf8';
  const torso = female
    ? 'M103 70 Q93 73 86 83 L91 107 Q96 124 99 139 Q98 149 93 160 Q120 172 147 160 Q142 149 141 139 Q144 124 149 107 L154 83 Q147 73 137 70 L132 63 H108 Z'
    : 'M101 70 Q84 72 76 85 L83 111 Q90 128 96 143 L96 159 Q120 169 144 159 L144 143 Q150 128 157 111 L164 85 Q156 72 139 70 L132 63 H108 Z';
  return (
    <svg className="fit-avatar" viewBox="0 0 240 360" role="img" aria-label={`Figura atlética de ${gender}, ${height} centímetros y ${weight} libras`} style={{ color }}>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".95" />
          <stop offset=".5" stopColor="currentColor" stopOpacity=".35" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".65" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="337" rx="58" ry="6" fill="currentColor" opacity=".12" />
      <path d="M28 330 H212 M28 335 V325 M212 335 V325" stroke="currentColor" opacity=".25" />
      <g className="fit-avatar-body" style={{ transform: `translate(120px, 330px) scale(${widthScale}, ${heightScale}) translate(-120px, -330px)` }} fill={`url(#${id}-body)`} stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
        {female && <path d="M103 32 Q100 18 120 18 Q141 18 138 39 L144 66 L132 62 H107 L96 66 Z" opacity=".7" />}
        <path d="M104 34 Q104 20 120 20 Q136 20 136 34 L134 49 Q131 60 120 63 Q109 60 106 49 Z" />
        <path d="M109 58 L108 70 Q120 78 132 70 L131 58" />
        <path d={torso} />
        {/* Defined arms taper to relaxed hands. */}
        <path d={female ? 'M89 79 Q76 80 72 98 L66 130 L59 164 L58 183 Q64 190 68 180 L71 166 L80 140 Q87 128 87 110 L96 90 Z' : 'M81 79 Q67 81 64 99 L61 125 Q54 137 53 153 L48 178 Q49 189 56 186 L63 169 L72 150 Q80 135 79 119 L91 94 Z'} />
        <path d={female ? 'M151 79 Q164 80 168 98 L174 130 L181 164 L182 183 Q176 190 172 180 L169 166 L160 140 Q153 128 153 110 L144 90 Z' : 'M159 79 Q173 81 176 99 L179 125 Q186 137 187 153 L192 178 Q191 189 184 186 L177 169 L168 150 Q160 135 161 119 L149 94 Z'} />
        {/* Athletic hips, quadriceps and calves; keep a defined waist at every weight. */}
        <path d={female ? 'M94 158 Q84 175 89 204 L99 254 Q95 273 100 300 L99 320 L91 327 Q93 332 114 329 L117 300 L114 266 L120 204 L126 266 L123 300 L126 329 Q147 332 149 327 L141 320 L140 300 Q145 273 141 254 L151 204 Q156 175 146 158 Q120 167 94 158 Z' : 'M96 158 Q87 178 93 211 L102 254 Q97 278 104 303 L102 320 L94 327 Q95 333 116 329 L119 300 L116 262 L120 205 L124 262 L121 300 L124 329 Q145 333 146 327 L138 320 L136 303 Q143 278 138 254 L147 211 Q153 178 144 158 Q120 167 96 158 Z'} />
        <g fill="none" opacity=".55" strokeWidth="1">
          <path d={female ? 'M99 99 Q110 106 120 101 Q130 106 141 99 M107 120 Q120 125 133 120 M109 137 Q120 141 131 137' : 'M91 91 Q106 86 119 96 Q134 86 149 91 M94 108 Q107 116 119 108 Q133 116 146 108 M107 124 H116 M124 124 H133 M109 136 H116 M124 136 H131 M111 148 H116 M124 148 H129'} />
          <path d="M120 113 V151 M100 181 L110 228 M140 181 L130 228 M108 273 L110 299 M132 273 L130 299" />
        </g>
      </g>
    </svg>
  );
}
