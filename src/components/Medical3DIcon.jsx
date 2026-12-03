import React from 'react'

export default function Medical3DIcon({ type, className = 'w-10 h-10' }) {
  switch (type) {
    case 'pharmacology':
      // 3D Volumetric Glossy Capsule in Sky/Cyan Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="pharm-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="35%" stopColor="#0284C7" />
              <stop offset="75%" stopColor="#0369A1" />
              <stop offset="100%" stopColor="#082F49" />
            </radialGradient>
            <linearGradient id="pharm-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="pill-top" x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="pill-bot" x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
            <filter id="pill-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#082F49" floodOpacity="0.4" />
            </filter>
          </defs>
          {/* Base 3D Sphere */}
          <circle cx="20" cy="20" r="18" fill="url(#pharm-sphere)" />
          {/* Top Gloss Arc */}
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#pharm-gloss)" />
          {/* 3D Capsule Pill Tilted at 45 deg */}
          <g transform="rotate(-40 20 20)" filter="url(#pill-shadow)">
            {/* Pill Bottom Half */}
            <path d="M14 20H26V25C26 28.3137 23.3137 31 20 31C16.6863 31 14 28.3137 14 25V20Z" fill="url(#pill-bot)" />
            {/* Pill Top Half */}
            <path d="M14 15C14 11.6863 16.6863 9 20 9C23.3137 9 26 11.6863 26 15V20H14V15Z" fill="url(#pill-top)" />
            {/* Divider Band */}
            <line x1="14" y1="20" x2="26" y2="20" stroke="#0369A1" strokeWidth="0.75" opacity="0.4" />
            {/* Specular Longitudinal Highlight Line */}
            <path d="M16 12C16 12 16.5 10.5 18 10.5" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
            <line x1="16" y1="14" x2="16" y2="26" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.5" />
          </g>
          {/* Ambient Micro-Glow Particles */}
          <circle cx="10" cy="28" r="1" fill="#BAE6FD" opacity="0.8" />
          <circle cx="29" cy="12" r="1.2" fill="#BAE6FD" opacity="0.9" />
          <circle cx="31" cy="27" r="0.8" fill="#38BDF8" opacity="0.7" />
        </svg>
      )

    case 'pathology':
      // 3D Volumetric Purple/Violet Brain & Synapse Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="path-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="35%" stopColor="#7E22CE" />
              <stop offset="75%" stopColor="#581C87" />
              <stop offset="100%" stopColor="#2E1065" />
            </radialGradient>
            <linearGradient id="path-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="brain-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="50%" stopColor="#E879F9" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
            <filter id="brain-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#2E1065" floodOpacity="0.5" />
            </filter>
          </defs>
          {/* Base 3D Sphere */}
          <circle cx="20" cy="20" r="18" fill="url(#path-sphere)" />
          {/* Top Gloss Arc */}
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#path-gloss)" />
          {/* 3D Sculpted Brain Hemispheres */}
          <g filter="url(#brain-glow)" transform="translate(1, 1)">
            {/* Left Hemisphere */}
            <path d="M19 14C16.5 13 13 14 12 17C11 20 12 23 13.5 24C14 26 16 27 19 27V14Z" fill="url(#brain-gradient)" />
            {/* Right Hemisphere */}
            <path d="M19 14C21.5 13 25 14 26 17C27 20 26 23 24.5 24C24 26 22 27 19 27V14Z" fill="url(#brain-gradient)" />
            {/* Gyri / Sulci Curves */}
            <path d="M14 17C15 17 16 18.5 16 20C16 21.5 14.5 22 14.5 23" stroke="#581C87" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M24 17C23 17 22 18.5 22 20C22 21.5 23.5 22 23.5 23" stroke="#581C87" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M17 15C17.5 16.5 17.5 18 17 19" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
            <path d="M21 15C20.5 16.5 20.5 18 21 19" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
            {/* Brainstem / Cerebellum */}
            <ellipse cx="16" cy="26" rx="2" ry="1.2" fill="#C084FC" />
            <ellipse cx="22" cy="26" rx="2" ry="1.2" fill="#C084FC" />
          </g>
          {/* Synaptic Bioluminescent Sparks */}
          <circle cx="10" cy="18" r="1" fill="#F0ABFC" />
          <circle cx="29" cy="18" r="1.2" fill="#F0ABFC" />
          <circle cx="19" cy="11" r="1.4" fill="#FFFFFF" opacity="0.9" />
        </svg>
      )

    case 'psm':
      // 3D Volumetric Emerald Shield & Health Cross Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="psm-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="35%" stopColor="#059669" />
              <stop offset="75%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064E3B" />
            </radialGradient>
            <linearGradient id="psm-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="shield-bevel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#D1FAE5" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
            <filter id="psm-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#064E3B" floodOpacity="0.4" />
            </filter>
          </defs>
          {/* Base 3D Sphere */}
          <circle cx="20" cy="20" r="18" fill="url(#psm-sphere)" />
          {/* Top Gloss Arc */}
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#psm-gloss)" />
          {/* 3D Beveled Medical Shield */}
          <g filter="url(#psm-shadow)">
            <path
              d="M20 11L13 14V19.5C13 24 16 27.5 20 29C24 27.5 27 24 27 19.5V14L20 11Z"
              fill="url(#shield-bevel)"
            />
            {/* Inner Emerald Relief */}
            <path
              d="M20 12.5L14.5 15V19.5C14.5 23.2 17 26.2 20 27.5C23 26.2 25.5 23.2 25.5 19.5V15L20 12.5Z"
              fill="#047857"
            />
            {/* Embossed Medical Plus Cross */}
            <rect x="18.5" y="16" width="3" height="8" rx="1" fill="#FFFFFF" />
            <rect x="16" y="18.5" width="8" height="3" rx="1" fill="#FFFFFF" />
          </g>
          {/* Glowing Health Dots */}
          <circle cx="30" cy="24" r="1" fill="#A7F3D0" />
          <circle cx="10" cy="26" r="1.2" fill="#A7F3D0" />
        </svg>
      )

    case 'medicine':
      // 3D Volumetric Blue Stethoscope & Cardiac Wave
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="med-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="75%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </radialGradient>
            <linearGradient id="med-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="med-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#1E3A8A" floodOpacity="0.5" />
            </filter>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#med-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#med-gloss)" />
          {/* 3D Stethoscope Binaural & Chestpiece */}
          <g filter="url(#med-shadow)">
            <path
              d="M14 11V16C14 19.3 16.7 22 20 22C23.3 22 26 19.3 26 16V11"
              stroke="#E2E8F0"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M20 22V25C20 26.5 21 27.5 22.5 27.5H23"
              stroke="#CBD5E1"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Earpieces */}
            <circle cx="14" cy="11" r="1.5" fill="#38BDF8" />
            <circle cx="26" cy="11" r="1.5" fill="#38BDF8" />
            {/* Chestpiece Diaphragm */}
            <circle cx="24.5" cy="27.5" r="3" fill="#E2E8F0" />
            <circle cx="24.5" cy="27.5" r="1.8" fill="#38BDF8" />
            {/* Pulse Specular Line */}
            <path d="M12 21L15 21L16.5 18L18.5 24L20 20L21 21L24 21" stroke="#93C5FD" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
          </g>
        </svg>
      )

    case 'surgery':
      // 3D Volumetric Coral/Rose Precision Scalpel Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="surg-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="35%" stopColor="#E11D48" />
              <stop offset="75%" stopColor="#BE123C" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
            <linearGradient id="surg-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="surg-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="1" dy="1.5" stdDeviation="1.5" floodColor="#881337" floodOpacity="0.5" />
            </filter>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#surg-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#surg-gloss)" />
          {/* 3D Stainless Steel Scalpel */}
          <g filter="url(#surg-shadow)" transform="rotate(45 20 20)">
            {/* Handle */}
            <rect x="18.5" y="8" width="3" height="15" rx="1" fill="#E2E8F0" />
            {/* Grip lines */}
            <line x1="18.5" y1="12" x2="21.5" y2="12" stroke="#94A3B8" strokeWidth="0.8" />
            <line x1="18.5" y1="15" x2="21.5" y2="15" stroke="#94A3B8" strokeWidth="0.8" />
            {/* Beveled Blade */}
            <path d="M19 23L19 31C19 31 22 29 22 25L21.5 23H19Z" fill="#FFFFFF" />
            <path d="M19 23L19 31C20.5 31 21.5 28 21.5 25V23H19Z" fill="#CBD5E1" opacity="0.6" />
          </g>
        </svg>
      )

    case 'obg':
      // 3D Volumetric Magenta Maternal Heart & Cradle Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="obg-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="35%" stopColor="#DB2777" />
              <stop offset="75%" stopColor="#BE185D" />
              <stop offset="100%" stopColor="#831843" />
            </radialGradient>
            <linearGradient id="obg-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="obg-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#831843" floodOpacity="0.4" />
            </filter>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#obg-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#obg-gloss)" />
          {/* 3D Glossy Dimensional Heart */}
          <g filter="url(#obg-shadow)">
            <path
              d="M20 29C20 29 11 23 11 17C11 13.5 13.8 11.5 16.5 11.5C18.5 11.5 19.5 12.5 20 13.5C20.5 12.5 21.5 11.5 23.5 11.5C26.2 11.5 29 13.5 29 17C29 23 20 29 20 29Z"
              fill="#FFFFFF"
            />
            {/* Inner Pink Embryo Contour */}
            <path
              d="M20 26.5C20 26.5 13.5 21.5 13.5 17C13.5 14.5 15.2 13 17 13C18.5 13 19.5 14 20 15C20.5 14 21.5 13 23 13C24.8 13 26.5 14.5 26.5 17C26.5 21.5 20 26.5 20 26.5Z"
              fill="#F472B6"
            />
            <circle cx="15.5" cy="14.5" r="1" fill="#FFFFFF" opacity="0.9" />
          </g>
        </svg>
      )

    case 'anatomy':
      // 3D Volumetric Thoracic Lungs & Trachea Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="anat-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="35%" stopColor="#0891B2" />
              <stop offset="75%" stopColor="#0E7490" />
              <stop offset="100%" stopColor="#155E75" />
            </radialGradient>
            <linearGradient id="anat-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="anat-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#155E75" floodOpacity="0.4" />
            </filter>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#anat-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#anat-gloss)" />
          {/* 3D Pulmonary Tree & Lungs */}
          <g filter="url(#anat-shadow)">
            {/* Left Lobe */}
            <path d="M18.5 17C17 14 13 15 12 19C11 24 14 28 17.5 28C18.5 28 18.5 25 18.5 21V17Z" fill="#E0F2FE" />
            {/* Right Lobe */}
            <path d="M21.5 17C23 14 27 15 28 19C29 24 26 28 22.5 28C21.5 28 21.5 25 21.5 21V17Z" fill="#E0F2FE" />
            {/* Trachea & Bronchi */}
            <line x1="20" y1="11" x2="20" y2="18" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M20 18L16 21" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M20 18L24 21" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </svg>
      )

    case 'pediatrics':
      // 3D Volumetric Amber Baby & Star Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="paed-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="35%" stopColor="#F59E0B" />
              <stop offset="75%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </radialGradient>
            <linearGradient id="paed-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="paed-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#78350F" floodOpacity="0.4" />
            </filter>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#paed-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#paed-gloss)" />
          <g filter="url(#paed-shadow)">
            <circle cx="20" cy="18" r="6" fill="#FFFFFF" />
            <path d="M14 27C14 23 17 22 20 22C23 22 26 23 26 27" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="18" cy="17" r="1" fill="#D97706" />
            <circle cx="22" cy="17" r="1" fill="#D97706" />
            <path d="M19 19C19.5 19.8 20.5 19.8 21 19" stroke="#D97706" strokeWidth="0.8" strokeLinecap="round" />
          </g>
        </svg>
      )

    case 'physiology':
      // 3D Volumetric Teal Action Potential ECG Wave Sphere
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="phys-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="35%" stopColor="#0D9488" />
              <stop offset="75%" stopColor="#0F766E" />
              <stop offset="100%" stopColor="#134E4A" />
            </radialGradient>
            <linearGradient id="phys-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="phys-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="#5EEAD4" floodOpacity="0.8" />
            </filter>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#phys-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#phys-gloss)" />
          <path
            d="M8 20H13L15 15L17 26L20 12L23 28L25 18L27 20H32"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#phys-glow)"
          />
        </svg>
      )

    case 'biochemistry':
      // 3D Volumetric Indigo Molecular Atom & Double Helix
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="bio-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#A5B4FC" />
              <stop offset="35%" stopColor="#4F46E5" />
              <stop offset="75%" stopColor="#3730A3" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </radialGradient>
            <linearGradient id="bio-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#bio-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#bio-gloss)" />
          {/* Orbital rings */}
          <ellipse cx="20" cy="20" rx="12" ry="5" stroke="#FFFFFF" strokeWidth="1.2" transform="rotate(-30 20 20)" opacity="0.8" />
          <ellipse cx="20" cy="20" rx="12" ry="5" stroke="#C7D2FE" strokeWidth="1.2" transform="rotate(30 20 20)" opacity="0.8" />
          <circle cx="20" cy="20" r="3" fill="#FFFFFF" />
          <circle cx="10" cy="15" r="1.5" fill="#38BDF8" />
          <circle cx="30" cy="25" r="1.5" fill="#38BDF8" />
        </svg>
      )

    case 'microbiology':
      // 3D Volumetric Emerald Microscope & Culture Cell
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="micro-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="35%" stopColor="#16A34A" />
              <stop offset="75%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#052E16" />
            </radialGradient>
            <linearGradient id="micro-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#micro-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#micro-gloss)" />
          <circle cx="20" cy="20" r="7" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
          <circle cx="16" cy="16" r="1.5" fill="#BBF7D0" />
          <circle cx="24" cy="24" r="1.5" fill="#BBF7D0" />
        </svg>
      )

    default:
      // Generic High-Precision 3D Luminous Core Orb
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="default-sphere" cx="30%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="40%" stopColor="#3B82F6" />
              <stop offset="75%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </radialGradient>
            <linearGradient id="default-gloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="18" fill="url(#default-sphere)" />
          <ellipse cx="20" cy="10" rx="12" ry="5.5" fill="url(#default-gloss)" />
          <circle cx="20" cy="20" r="6" fill="#FFFFFF" opacity="0.8" />
          <circle cx="20" cy="20" r="3" fill="#60A5FA" />
        </svg>
      )
  }
}
