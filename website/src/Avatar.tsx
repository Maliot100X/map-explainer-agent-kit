/** Original animated 2D guide avatar (layer2d style): idle sway, blink, mouth while answering. */
export default function Avatar({ talking }: { talking: boolean }) {
  return (
    <svg viewBox="0 0 320 340" className="h-full w-full" role="img" aria-label="Atlas, the animated map guide">
      <defs>
        <radialGradient id="halo" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#35d6ff" stopOpacity=".28" />
          <stop offset="100%" stopColor="#35d6ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12303e" /><stop offset="100%" stopColor="#0a1a22" />
        </linearGradient>
        <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0e3a4a" /><stop offset="100%" stopColor="#08222d" />
        </linearGradient>
      </defs>
      <circle cx="160" cy="150" r="150" fill="url(#halo)" />
      <circle cx="160" cy="150" r="118" fill="none" stroke="#35d6ff" strokeOpacity=".25" strokeDasharray="3 7" />
      <circle className="ring-out" cx="160" cy="150" r="100" fill="none" stroke="#35d6ff" strokeOpacity=".5" />
      {/* orbit dots */}
      <circle cx="52" cy="86" r="4" fill="#ff5a4a" /><circle cx="272" cy="70" r="3" fill="#f2a03a" />
      <circle cx="286" cy="210" r="4" fill="#39d353" /><circle cx="38" cy="226" r="3" fill="#35d6ff" />
      <g className="sway">
        {/* body / coat */}
        <path d="M92 340 C92 268 118 238 160 238 C202 238 228 268 228 340 Z" fill="url(#coat)" />
        <path d="M160 238 L138 340 L182 340 Z" fill="#f4f1ea" opacity=".92" />
        <path d="M160 252 l-9 14 9 34 9-34 Z" fill="#ff5a4a" />
        {/* map pin badge */}
        <g transform="translate(196 286)"><path d="M0-13 C9-13 13-6 13 0 C13 9 0 20 0 20 C0 20-13 9-13 0 C-13-6-9-13 0-13Z" fill="#35d6ff"/><circle r="5" cy="-1" fill="#050505"/></g>
        {/* neck + face */}
        <rect x="146" y="206" width="28" height="42" rx="12" fill="#e8b48f" />
        <ellipse cx="160" cy="150" rx="66" ry="74" fill="#f6c79b" />
        {/* ears */}
        <circle cx="94" cy="156" r="11" fill="#f6c79b" /><circle cx="226" cy="156" r="11" fill="#f6c79b" />
        {/* hair with map-contour swoop */}
        <path d="M92 148 C84 78 118 44 160 44 C204 44 238 80 228 150 C222 108 204 92 176 96 C140 101 108 92 98 122 C94 134 93 142 92 148Z" fill="url(#hair)" />
        <path d="M104 92 C132 66 188 62 216 92" fill="none" stroke="#35d6ff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
        {/* brows */}
        <path d="M116 140 q14-8 28-2" stroke="#12303e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M176 138 q14-6 28 2" stroke="#12303e" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* eyes */}
        <g className="blink"><ellipse cx="130" cy="158" rx="9" ry="11" fill="#10222b" /><circle cx="133" cy="154" r="3" fill="#fff" /></g>
        <g className="blink"><ellipse cx="190" cy="158" rx="9" ry="11" fill="#10222b" /><circle cx="193" cy="154" r="3" fill="#fff" /></g>
        {/* cheeks + nose */}
        <ellipse cx="114" cy="184" rx="11" ry="6" fill="#ff5a4a" opacity=".35" />
        <ellipse cx="206" cy="184" rx="11" ry="6" fill="#ff5a4a" opacity=".35" />
        <path d="M160 164 q5 12-3 17" stroke="#d99a6c" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* mouth: talks while answering */}
        {talking
          ? <ellipse className="talking" cx="160" cy="202" rx="13" ry="10" fill="#7c2d24" />
          : <path d="M144 198 q16 12 32 0" stroke="#7c2d24" strokeWidth="5" fill="none" strokeLinecap="round" />}
        {/* headset mic */}
        <path d="M96 132 C90 196 116 226 150 230" fill="none" stroke="#35d6ff" strokeWidth="5" strokeLinecap="round" />
        <circle cx="154" cy="230" r="7" fill="#35d6ff" />
      </g>
    </svg>
  )
}
