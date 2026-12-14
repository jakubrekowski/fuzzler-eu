import React from 'react'

import { platformIcons } from './platformIcons'

/**
 * SVG definitions shared by the archive kit, rendered once per page:
 *  - #ak-ink: ink spread for stamps and inked headings (turbulence + displacement + dilate),
 *  - #ak-clip / #ak-binder: paper clip and binder clip,
 *  - #ak-ic-<platform>: platform logos for the round stamps,
 *  - #ak-pt / #ak-pb: the arcs the stamp lettering runs along.
 */
export const ArchiveDefs: React.FC = () => (
  <svg aria-hidden="true" className="ak-defs" focusable="false">
    <defs>
      <filter height="110%" id="ak-ink" width="110%" x="-5%" y="-5%">
        <feTurbulence baseFrequency="0.08" numOctaves={2} result="t" seed={3} type="fractalNoise" />
        <feDisplacementMap in="SourceGraphic" in2="t" result="d" scale={2.2} />
        <feMorphology in="d" operator="dilate" radius={0.35} result="b" />
        <feGaussianBlur in="b" stdDeviation={0.25} />
      </filter>
      <linearGradient id="ak-metal" x1="0" x2="1">
        <stop offset="0" stopColor="#8d9196" />
        <stop offset=".45" stopColor="#eef0f2" />
        <stop offset="1" stopColor="#7b7f84" />
      </linearGradient>
      <symbol id="ak-clip" viewBox="0 0 16 52">
        <path
          d="M5 14 V37 a3 3 0 0 0 6 0 V7 a5 5 0 0 0 -10 0 V41 a7 7 0 0 0 14 0 V12"
          fill="none"
          stroke="url(#ak-metal)"
          strokeLinecap="round"
          strokeWidth="1.7"
        />
      </symbol>
      <symbol id="ak-binder" viewBox="0 0 64 56">
        <path d="M18 26 L14 4 Q14 2 16 2 L48 2 Q50 2 50 4 L46 26" fill="none" stroke="url(#ak-metal)" strokeWidth="2.2" />
        <path d="M4 24 H60 L54 54 H10 Z" fill="#1d1d1f" />
        <path d="M4 24 H60 L59 28 H5 Z" fill="#3a3a3d" />
        <path d="M14 30 H50" stroke="#2c2c2f" strokeWidth="1" />
      </symbol>
      <path d="M60 60 m-44 0 a44 44 0 1 1 88 0" id="ak-pt" />
      <path d="M16 60 a44 44 0 0 0 88 0" id="ak-pb" />
      {Object.entries(platformIcons).map(([id, { viewBox, d }]) => (
        <symbol id={`ak-ic-${id}`} key={id} viewBox={viewBox}>
          <path d={d} />
        </symbol>
      ))}
    </defs>
  </svg>
)

export const Clip: React.FC<{ className?: string }> = ({ className }) => (
  <span aria-hidden="true" className={`ak-clip ${className ?? ''}`}>
    <svg height="100%" viewBox="0 0 16 52" width="100%">
      <use href="#ak-clip" />
    </svg>
  </span>
)

export const Binder: React.FC<{ className?: string }> = ({ className }) => (
  <span aria-hidden="true" className={`ak-binder ${className ?? ''}`}>
    <svg height="100%" viewBox="0 0 64 56" width="100%">
      <use href="#ak-binder" />
    </svg>
  </span>
)
