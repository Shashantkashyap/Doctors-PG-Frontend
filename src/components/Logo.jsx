import React from 'react'

export function LogoIcon({ className = 'w-8 h-8', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden={props['aria-label'] ? undefined : 'true'}
      focusable="false"
      {...props}
    >
      {/* Premium Medical Cobalt Container */}
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="24"
        fill="#1D54B7"
        stroke="#184596"
        strokeWidth="1.5"
      />
      {/* Surgical Cross & Precision Pulse */}
      <path
        d="M50 24V76M24 50H76"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.25"
      />
      {/* Medical EKG ECG Wave overlay */}
      <path
        d="M26 50H40L46 36L54 64L60 44L66 50H74"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Focused Vital Dot */}
      <circle cx="74" cy="50" r="3.5" fill="#93C5FD" />
    </svg>
  )
}

export function LogoFull({ className = 'h-8 w-auto', ...props }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoIcon className="w-7 h-7 shrink-0" />
      <div className="flex flex-col">
        <div className="flex items-baseline gap-0.5">
          <span className="text-[16px] font-extrabold font-sans tracking-tight text-[#0F172A]">
            Clin
          </span>
          <span className="text-[16px] font-extrabold font-sans tracking-tight text-[#1D54B7]">
            IQ
          </span>
        </div>
        <span className="text-[8.5px] font-mono tracking-widest uppercase text-[#8FA0B3] -mt-1 font-semibold">
          MedRecall
        </span>
      </div>
    </div>
  )
}

export default LogoFull
