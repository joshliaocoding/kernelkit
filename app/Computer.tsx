export default function Computer() {
  return (
    <svg
      className="computer"
      aria-hidden
      viewBox="0 0 162 100"
      shapeRendering="crispEdges"
      fill="#132e29"
    >
      <defs>
        <g id="spark">
          <path d="M4 0h1v3h2v1h2v1H7v1H5v3H4V6H2V5H0V4h2V3h2z" />
        </g>
        <g id="key">
          {Array.from({ length: 11 }, (_, i) => (
            <rect x={i * 4} key={i} width="3" height="1.5" />
          ))}
        </g>
      </defs>
      <path
        fill="#a9d4b5"
        d="M19 78h34V67h68v4h14v3h11v5h-12v5h-20v5H75v4H37v-3H17v-3h-6v-4h8z"
      />
      <use href="#spark" x="26" y="27" />
      <use href="#spark" x="125" y="15" />
      <use href="#spark" x="141" y="41" fill="#299764" />
      <use href="#spark" x="12" y="50" fill="#299764" />
      <path d="M38 15h2v2h-2zm-17 26h2v2h-2zm98-11h2v2h-2zm18 22h2v2h-2z" />
      <path d="M44 13h3v-2h16V9h36v2h7v2h5v2h3v35h-3v3h-5v4h6v2h4v14h-5v2h-9v2H41v-2h-3V60h3v-2h8v-4h-5v-2h-2V15h2z" />
      <path fill="#a1b3a1" d="M94 13h12v2h5v2h1v31h-4v3H94z" />
      <path fill="#617a70" d="M98 15h5v31h7v3h-5v3h-7z" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${102 + i * 2} 19h1v12h-1z`} />
      ))}
      <path d="M95 13h3v2h2v37h-2v2h-3z" />
      <path fill="#f9f5d9" d="M46 15h1v-2h47v2h2v35h-2v2H46v-2h-2V16h2z" />
      <path
        fill="#c1cab1"
        d="M94 15h2v35h-2v2H46v-2h46V17h2zM48 18h42v28H48z"
      />
      <path d="M50 17h39v2h2v24h-2v2H50v-2h-2V19h2z" />
      <path fill="#21483e" d="M53 20h34v2h2v19h-2v2H52v-2h-2V23h3z" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x="52"
          y={22 + i * 2}
          width="35"
          height="1"
          fill="#285448"
        />
      ))}
      <path
        fill="#85ff9f"
        d="M59 26h3v2h2v2h2v3h-2v2h-2v2h-3v-3h2v-2h2v-1h-2v-2h-2zm10 9h10v2H69z"
      />
      <path d="M83 47h7v2h-7zM49 47h4v2h-4z" />
      <path fill="#66de82" d="M84 47h4v1h-4z" />
      <path fill="#839989" d="M52 54h50v3H52zm46 7h16v10h-5v2H98z" />
      <path fill="#fffade" d="M41 61h57v14H41z" />
      <path fill="#c2c9af" d="M42 72h55v3H42zM46 64h10v6H46zm24 0h23v6H70z" />
      <path d="M48 65h6v4h-6zm24 0h19v2H72zm12 3h5v1h-5zm14-7h2v14h-2z" />
      <path fill="#5cca77" d="M58 66h4v2h-4z" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={102 + i * 2} y={64} width="1" height="6" />
      ))}
      <path d="M43 74h51v3h2v4h2v7H33v-6h3v-3h3v-3h4z" />
      <path fill="#fffadd" d="M44 76h48v3h2v3h2v2H36v-1h3v-3h3v-2h2z" />
      <path fill="#99a995" d="M35 85h61v1H35z" />
      <use href="#key" x="46" y="77" />
      <use href="#key" x="44" y="79.5" />
      <path d="M42 82h5v1h-5zm7 0h4v1h-4zm6 0h23v1H55zm25 0h5v1h-5zm7 0h5v1h-5z" />
      <path
        fill="none"
        stroke="#132e29"
        strokeWidth="1.5"
        d="M112 68h9v3h3v5h-12v4"
      />
      <path d="M105 78h10v2h3v5h-2v2h-14v-6h3z" />
      <path fill="#faf6dd" d="M106 80h7v1h2v3h-11v-2h2z" />
      <path d="M109 80h2v2h-2z" />
      <path d="M129 61V50h2v-3h6v2h2v10h2v-5h5v8h-2v2h-5v2h6v6h-2v8h-16v-8h-2v-6h5v-2h-6v-3h-2v-7h5v6z" />
      <path
        fill="#4aab67"
        d="M131 49h5v2h1v10h5v-5h2v6h-7v4h-5v-4h-6v-2h-2v-4h2v5h5z"
      />
      <path fill="#a1e47c" d="M132 50h2v10h-2z" />
      <path fill="#f8f2d4" d="M127 68h16v2h-16zm2 4h12v6h-12z" />
      <path fill="#9da992" d="M138 72h3v6h-3z" />
    </svg>
  );
}
