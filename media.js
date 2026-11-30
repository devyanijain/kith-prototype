// Sample images and stickers for profile pictures and LLM backgrounds.
// These are generated SVG illustrations, standing in for licensed stock images: this workspace can't
// download photos. Swap the `src` values for real stock URLs when they're picked.
const uri = (svg) => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
const box = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;

// Backgrounds (wide, 3:1). Abstract scenes in the data hues.
export const STOCK_BG = [
  { key: 'dusk-road', name: 'Dusk road', src: uri(box(600, 200, '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2914E"/><stop offset="1" stop-color="#F0A9C6"/></linearGradient></defs><rect width="600" height="200" fill="url(#g)"/><circle cx="430" cy="120" r="46" fill="#F6F1B8"/><path d="M0 150 L600 130 L600 200 L0 200z" fill="#5C4A63"/><path d="M300 200 L330 138 L340 138 L350 200z" fill="#E9E14B" opacity=".8"/>')) },
  { key: 'circuit', name: 'Circuit', src: uri(box(600, 200, '<rect width="600" height="200" fill="#9DB8E6"/><g stroke="#1B3139" stroke-opacity=".35" stroke-width="3" fill="none"><path d="M0 60h140l30 30h120l20-20h290"/><path d="M0 140h90l40-40h200l30 30h240"/><path d="M220 0v60l20 20v120"/><path d="M420 0v40l-30 30v130"/></g><g fill="#F4F1EA"><circle cx="170" cy="90" r="7"/><circle cx="330" cy="100" r="7"/><circle cx="390" cy="70" r="7"/><circle cx="240" cy="80" r="7"/></g>')) },
  { key: 'hills', name: 'Hills', src: uri(box(600, 200, '<rect width="600" height="200" fill="#D3F2E3"/><path d="M0 140 C120 80 220 110 320 130 S520 70 600 100 V200H0z" fill="#A4B86A"/><path d="M0 170 C140 130 260 160 380 150 S540 140 600 160 V200H0z" fill="#5DB8AC"/><circle cx="90" cy="50" r="22" fill="#E9E14B"/>')) },
  { key: 'waves', name: 'Waves', src: uri(box(600, 200, '<rect width="600" height="200" fill="#5DB8AC"/><g fill="none" stroke="#F4F1EA" stroke-width="10" stroke-linecap="round" opacity=".55"><path d="M-20 60 Q55 20 130 60 T280 60 T430 60 T580 60 T730 60"/><path d="M-20 110 Q55 70 130 110 T280 110 T430 110 T580 110 T730 110"/><path d="M-20 160 Q55 120 130 160 T280 160 T430 160 T580 160 T730 160"/></g>')) },
  { key: 'grid', name: 'Blueprint', src: uri(box(600, 200, '<rect width="600" height="200" fill="#1B3139"/><g stroke="#9DB8E6" stroke-opacity=".35" stroke-width="1">' + Array.from({ length: 31 }, (_, i) => `<path d="M${i * 20} 0v200"/>`).join('') + Array.from({ length: 11 }, (_, i) => `<path d="M0 ${i * 20}h600"/>`).join('') + '</g><path d="M120 140 q60-70 160-70 h120 q40 0 60 30 l30 40z" fill="none" stroke="#F4F1EA" stroke-width="3"/><circle cx="200" cy="140" r="18" fill="none" stroke="#F4F1EA" stroke-width="3"/><circle cx="420" cy="140" r="18" fill="none" stroke="#F4F1EA" stroke-width="3"/>')) },
  { key: 'sunny', name: 'Sunny', src: uri(box(600, 200, '<rect width="600" height="200" fill="#F6F1B8"/><g fill="#E9E14B"><circle cx="300" cy="200" r="120"/></g><g stroke="#F2914E" stroke-width="6" stroke-linecap="round">' + Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i + 1) * Math.PI / 10; return `<path d="M${300 + Math.cos(a) * 140} ${200 + Math.sin(a) * 140} L${300 + Math.cos(a) * 175} ${200 + Math.sin(a) * 175}"/>`; }).join('') + '</g>')) },
];
// Profile images (square). Abstract portraits-free scenes; real photos would replace these.
export const STOCK_AVATAR = [
  { key: 'sunset', name: 'Sunset', src: uri(box(100, 100, '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2914E"/><stop offset="1" stop-color="#F0A9C6"/></linearGradient></defs><rect width="100" height="100" fill="url(#a)"/><circle cx="50" cy="58" r="20" fill="#F6F1B8"/><rect y="70" width="100" height="30" fill="#5C4A63"/>')) },
  { key: 'peaks', name: 'Peaks', src: uri(box(100, 100, '<rect width="100" height="100" fill="#9DB8E6"/><path d="M0 80 L30 40 L50 65 L70 30 L100 75 V100H0z" fill="#1B3139"/><path d="M62 42 L70 30 L78 44z" fill="#F4F1EA"/>')) },
  { key: 'leaf', name: 'Leaf', src: uri(box(100, 100, '<rect width="100" height="100" fill="#D3F2E3"/><path d="M25 75 C25 40 50 20 80 22 C80 55 60 78 25 75z" fill="#5DB8AC"/><path d="M28 72 L70 32" stroke="#17573C" stroke-width="3"/>')) },
  { key: 'bolt', name: 'Bolt', src: uri(box(100, 100, '<rect width="100" height="100" fill="#1B3139"/><path d="M55 12 L28 56 H48 L42 88 L72 40 H52z" fill="#E9E14B"/>')) },
  { key: 'dots', name: 'Dots', src: uri(box(100, 100, '<rect width="100" height="100" fill="#F0A9C6"/>' + Array.from({ length: 16 }, (_, i) => `<circle cx="${17 + (i % 4) * 22}" cy="${17 + Math.floor(i / 4) * 22}" r="6" fill="#F4F1EA"/>`).join(''))) },
  { key: 'wheel', name: 'Wheel', src: uri(box(100, 100, '<rect width="100" height="100" fill="#D8B98E"/><circle cx="50" cy="50" r="30" fill="none" stroke="#111" stroke-width="8"/><circle cx="50" cy="50" r="8" fill="#111"/><g stroke="#111" stroke-width="4"><path d="M50 22v20M50 58v20M22 50h20M58 50h20"/></g>')) },
];
// Stickers: simple glyphs that sit on a colour, like initials.
export const STICKERS = [
  { key: 'car', name: 'Car', d: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>' },
  { key: 'bolt', name: 'Bolt', d: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>' },
  { key: 'leaf', name: 'Leaf', d: '<path d="M5 19C5 10 11 5 20 5c0 9-6 14-15 14z"/><path d="M5 19L14 10"/>' },
  { key: 'star', name: 'Star', d: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>' },
  { key: 'plug', name: 'Plug', d: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>' },
  { key: 'wave', name: 'Wave', d: '<path d="M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M3 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>' },
  { key: 'pen', name: 'Pen', d: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>' },
  { key: 'coffee', name: 'Coffee', d: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1a2.5 2.5 0 0 1 0 5h-1M8 3v3M12 3v3"/>' },
];
