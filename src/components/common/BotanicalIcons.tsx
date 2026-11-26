import React from 'react';

interface IconProps {
  className?: string;
  color?: string;
  size?: number;
}

// 1. 100% Natural Ingredients - Elegant continuous outline leaf
export const NaturalLeafIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', color = '#B49A61' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    <path
      d="M 20 6 C 13 14 9 24 16 33 C 19 37 23 38 26 35 C 31 31 33 21 26 12 C 24 9 22 7 20 6 Z"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 20 8 L 20 35 C 20 37 18 39 15 38"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

// 2. Deep Nourishment - Pure droplet outline
export const DeepNourishmentIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', color = '#B49A61' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    <path
      d="M 20 7 C 20 7 11 19 11 26 C 11 31 15 35 20 35 C 25 35 29 31 29 26 C 29 19 20 7 20 7 Z"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 3. Stronger & Healthier Hair - Hair follicle root branching upward
export const HealthyHairStrandIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', color = '#B49A61' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    {/* Base bulb / root */}
    <path
      d="M 17 34 C 18.5 35.5 21.5 35.5 23 34 C 25 32 24 28 22 25 L 20 18 L 20 6"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Left protective strand */}
    <path
      d="M 14 26 C 14 20 17 14 17 8"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Right protective strand */}
    <path
      d="M 26 26 C 26 20 23 14 23 8"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

// 4. Botanical Formula - Symmetrical floral rosette
export const BotanicalFormulaIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', color = '#B49A61' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    {/* Center circle */}
    <circle cx="20" cy="20" r="4" stroke={color} strokeWidth="2" />
    {/* 8 Radial Petals */}
    <path d="M 20 16 C 18 10 22 10 20 16 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 20 24 C 18 30 22 30 20 24 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 16 20 C 10 18 10 22 16 20 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 24 20 C 30 18 30 22 24 20 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 17 17 C 12 13 14 11 17 17 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 23 23 C 28 27 26 29 23 23 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 23 17 C 28 13 26 11 23 17 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M 17 23 C 12 27 14 29 17 23 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);
