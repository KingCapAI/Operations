// This script creates simple PNG icons from the SVG
// For production, you would use a proper icon generator

const fs = require('fs');
const path = require('path');

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1a1a2e"/>
      <stop offset="100%" style="stop-color:#16213e"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" rx="20" fill="url(#bg)"/>
  <g transform="translate(25, 15)">
    <rect x="5" y="10" width="40" height="55" rx="3" fill="#333" stroke="#555" stroke-width="2"/>
    <rect x="5" y="10" width="40" height="12" rx="3" fill="#e74c3c"/>
    <ellipse cx="25" cy="10" rx="20" ry="4" fill="#c0392b"/>
    <circle cx="15" cy="40" r="3" fill="rgba(255,255,255,0.3)"/>
    <circle cx="30" cy="35" r="2" fill="rgba(255,255,255,0.3)"/>
    <circle cx="35" cy="45" r="2.5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="20" cy="50" r="2" fill="rgba(255,255,255,0.3)"/>
  </g>
</svg>`;

// Write SVG icon
const publicDir = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent);

console.log('Icons generated! Note: For production PWA, convert SVG to PNG using tools like sharp or canvas.');
console.log('For now, the SVG will work for most browsers.');
