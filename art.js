/* Рисованные мелочи: ART.badge(имя) — кружок с первой буквой (профиль, герой диалога), ART.topic(эмодзи) — значок темы, ART.doll() — матрёшка.
   Медведь и дракон живут отдельно, в character.js. */
const ART = (() => {
  const badge = name => `<svg class="badge" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20"/><text x="20" y="26.800" text-anchor="middle">${[...name][0].toUpperCase()}</text></svg>`;

  // значки тем: линия + заливка главным цветом (класс m)
  const T = {
    "👋": '<path class="m" d="M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 8.500h.01M15 8.500h.01M8.500 11.500q3.500 2.500 7 0"/>',
    "🔤": '<rect class="m" x="3" y="4" width="18" height="16" rx="3"/><path d="M6.500 16l2.500-8 2.500 8M7.500 13.500h3M14.500 8v8M14.500 8h1.500a2 2 0 0 1 0 4h-1.500M16 12a2 2 0 0 1 0 4h-1.500"/>',
    "🙋": '<path class="m" d="M5 21c0-5 2.500-8 7-8s7 3 7 8z"/><circle cx="12" cy="7.500" r="3.500"/><path d="M19 13V5"/>',
    "💬": '<path class="m" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M12 14l-3.300-3.200a2 2 0 0 1 3.300-2.300 2 2 0 0 1 3.300 2.300z"/>',
    "❓": '<circle class="m" cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.400-1 .9-1 1.700M12 16.500h.01"/>',
    "🌍": '<circle class="m" cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9S15 18 12 21M12 3c-3 3-3.500 6-3.500 9S9 18 12 21"/>',
    "🔢": '<rect class="m" x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
    "💵": '<rect class="m" x="2.500" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.800"/><path d="M6 9.500v5M18 9.500v5"/>',
    "🎒": '<path class="m" d="M5 11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9.500 4.500V3h5v1.500M8 21v-6h8v6M8 17.500h8M10 9.500h4"/>',
    "👨‍👩‍👧": '<path class="m" d="M2.500 20c0-5 2-8 5-8s4.500 2 4.500 4c0-2 1.500-4 4.500-4s5 3 5 8z"/><circle cx="7.500" cy="7" r="3"/><circle cx="16.500" cy="7" r="3"/><circle cx="12" cy="14" r="2"/>',
    "🎨": '<path class="m" d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500-.8-1.700.5-3 2-3H18c2 0 3-1.500 3-3.500C21 6.500 17 3 12 3z"/><path d="M8 9h.01M12.500 7h.01M16.500 9.500h.01M7 13.500h.01" stroke-width="2.800"/>',
    "⏰": '<circle class="m" cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M3.500 6.500l3-3M20.500 6.500l-3-3"/>',
    "👩‍💼": '<path class="m" d="M2.500 20c0-5 2-7 5-7s5 2 5 7zM12.500 20c0-5 1-7 4-7s5 2 5 7z"/><circle cx="7.500" cy="8" r="3"/><circle cx="16.500" cy="8" r="3"/><path d="M13.500 7.500c.5-3 5.500-3 6 0"/>',
    "📅": '<rect class="m" x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    "🍜": '<path class="m" d="M3 11h18a9 8.500 0 0 1-6 8.500V21H9v-1.500A9 8.500 0 0 1 3 11z"/><path d="M8.500 8q-1.500-1.500 0-3t0-2.500M12.500 8q-1.500-1.500 0-3t0-2.500M16.500 8q-1.500-1.500 0-3"/>',
    "🏠": '<path class="m" d="M4 11l8-7 8 7v9H4z"/><path d="M2.500 12.500L12 4l9.500 8.500M10 20v-5.500h4V20"/>',
    "💪": '<path class="m" d="M4 8.500h3.500v7H4zM16.500 8.500H20v7h-3.500z"/><path d="M7.500 12h9M2 10.500v3M22 10.500v3"/>',
    "🗺": '<path class="m" d="M3 6.500l6-2.500 6 2.500L21 4v13.500L15 20l-6-2.500L3 20z"/><path d="M9 4v13.500M15 6.500V20"/>',
    "🛍": '<path class="m" d="M5 8h14l1 13H4z"/><path d="M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',
    "🎬": '<path class="m" d="M3 10h18v10H3z"/><path d="M3 10l1-5 16-1 1 6M8.500 4.700L7 10M14.500 4.300L13 10M10.500 13v4l3.500-2z"/>',
    "🎣": '<path class="m" d="M3 12c3-5 9-6 13-1l5-3.500v9L16 13c-4 5-10 4-13-1z"/><path d="M7.500 11h.01M11 9.500q1.500 2.500 0 5"/>',
    "⏪": '<circle class="m" cx="12.500" cy="12.500" r="8"/><path d="M12.500 8v4.500H9M4.500 4.500v4h4"/>',
    "📖": '<path class="m" d="M12 6.500C9.500 4.500 6 4 3 4.500v14c3-.5 6.500 0 9 2 2.500-2 6-2.500 9-2v-14c-3-.5-6.500 0-9 2z"/><path d="M12 6.500v14M6 9h3M6 12.500h3M15 9h3M15 12.500h3"/>',
    "🚀": '<path class="m" d="M12 2.500c4 3 5 7 4 12.500H8C7 9.500 8 5.500 12 2.500z"/><circle cx="12" cy="9" r="1.800"/><path d="M8 11l-3 4v3l3.500-2M16 11l3 4v3l-3.500-2M10.500 18.500v2M13.500 18.500v2"/>',
    "🩺": '<path class="m" d="M12 20.500C5 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-2 7-9 11.500z"/><path d="M3.500 12H8l1.500-3 3 6 1.500-3h6.500"/>',
    "🌦": '<circle class="m" cx="9" cy="8.500" r="4"/><path d="M9 2v.5M2.500 8.500H3M4.500 4l.4.400M13.500 4l-.4.400"/><path class="w" d="M8 19a3.500 3.500 0 0 1 0-7 5 5 0 0 1 9.500 1 3 3 0 0 1 .5 6z"/>',
    "🎂": '<path class="m" d="M4 12.500h16V20H4z"/><path d="M4 15.500q2 2 4 0t4 0 4 0 4 0M2.500 20h19M8 12.500V9M12 12.500V9M16 12.500V9M8 6h.01M12 6h.01M16 6h.01"/>',
    "💻": '<rect class="m" x="4.500" y="5" width="15" height="10.500" rx="1.500"/><path d="M2.500 19h19M10 8.500L8 10.300l2 1.800M14 8.500l2 1.800-2 1.800"/>',
    "⚙️": '<circle class="m" cx="12" cy="12" r="6.500"/><circle cx="12" cy="12" r="2.300"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
    "🔑": '<circle class="m" cx="8" cy="8.500" r="5"/><path d="M11.500 12l8.500 8.500M16 16.500l2.500-2.500M8 8.500h.01"/>',
    "🧭": '<circle class="m" cx="12" cy="12" r="9"/><path class="w" d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    "🛒": '<path class="m" d="M6 7h15l-2 8H8z"/><path d="M2.500 4H5l3 11h11M9.500 19h.01M17 19h.01" /><path d="M9.500 19h.01M17 19h.01" stroke-width="3"/>',
    "🧸": '<circle class="m" cx="6.500" cy="6.500" r="3"/><circle class="m" cx="17.500" cy="6.500" r="3"/><circle class="m" cx="12" cy="13" r="8"/><path d="M9 11.500h.01M15 11.500h.01M10 15.500q2 1.500 4 0"/>',
    "🍎": '<path class="m" d="M12 8c-3-2-8-1-8 5 0 4 2.500 8 5 8 1.200 0 2-.6 3-.6s1.800.6 3 .6c2.500 0 5-4 5-8 0-6-5-7-8-5z"/><path d="M12 8c0-2 1-4 3-5"/>',
    "📚": '<path class="m" d="M4 16h16v4.500H4z"/><path d="M5.500 11.500h13V16h-13zM4.500 7h12v4.500h-12zM8 16v4.500M9.500 11.500V16M8 7v4.500"/>',
    "🏆": '<path class="m" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8.500 20.500h7"/>'
  };
  const topic = e => T[e] ? `<svg class="tp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${T[e]}</svg>` : e;
  // цветная матрёшка, та же, что в лапах у медведя: конец дорожки звёзд и карточка сюрприза. Номер нужен, чтобы градиенты двух матрёшек не путались
  let dolls = 0;
  const doll = () => {
    const n = "mt" + ++dolls, body = "M24 2C15.500 2 10 8.200 10 16.200c0 4.300 1.200 6.800 1 9.300C6 29.500 3 35.500 3 42.500 3 50 6.500 56 11 59h26c4.500-3 8-9 8-16.500 0-7-3-13-8-17-.2-2.500 1-5 1-9.300C38 8.200 32.500 2 24 2z";
    return `<svg class="mat" viewBox="0 0 48 64" aria-hidden="true"><defs>
      <radialGradient id="${n}r" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#F4574F"/><stop offset=".5" stop-color="#CE2B30"/><stop offset="1" stop-color="#8A1420"/></radialGradient>
      <radialGradient id="${n}f" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#FFEBD3"/><stop offset="1" stop-color="#F6C79C"/></radialGradient>
      <clipPath id="${n}c"><path d="${body}"/></clipPath></defs>
      <path d="M10 57h28l1.500 3.200c.4 1-.3 1.800-1.300 1.800H9.800c-1 0-1.700-.8-1.300-1.800z" fill="#E9A93A"/>
      <path d="${body}" fill="url(#${n}r)"/>
      <g clip-path="url(#${n}c)"><ellipse cx="24" cy="48" rx="14.500" ry="17" fill="#FFF0D6"/><ellipse cx="24" cy="48" rx="14.500" ry="17" fill="none" stroke="#FFC94F" stroke-width="2"/></g>
      <path d="M24 46v8M24 52c-3.500.3-5.500-1-6.500-3.200 3-.5 5.500.5 6.500 3.200zM24 52c3.500.3 5.500-1 6.500-3.200-3-.5-5.500.5-6.500 3.200z" fill="#3E9A62" stroke="#3E9A62" stroke-width="1"/>
      <g fill="#E23B3B"><circle cx="24" cy="38.300" r="2.900"/><circle cx="28" cy="41.200" r="2.900"/><circle cx="26.500" cy="45.900" r="2.900"/><circle cx="21.500" cy="45.900" r="2.900"/><circle cx="20" cy="41.200" r="2.900"/></g><circle cx="24" cy="42.500" r="2.500" fill="#FFC94F"/>
      <circle cx="24" cy="16.500" r="10.400" fill="#FFC94F"/><circle cx="24" cy="16.500" r="9.300" fill="url(#${n}f)"/>
      <path d="M24 7.200c-5.500 0-9.300 4-9.300 9.300 4.800-.6 8-3.200 9.300-6.600 1.300 3.400 4.500 6 9.300 6.600 0-5.300-3.800-9.300-9.300-9.300z" fill="#C9762B"/>
      <circle cx="17.800" cy="20" r="2" fill="#FF8D7D" opacity=".75"/><circle cx="30.200" cy="20" r="2" fill="#FF8D7D" opacity=".75"/>
      <circle cx="20.300" cy="17.300" r="1.500" fill="#2B2430"/><circle cx="27.700" cy="17.300" r="1.500" fill="#2B2430"/><circle cx="20.800" cy="16.800" r=".5" fill="#fff"/><circle cx="28.200" cy="16.800" r=".5" fill="#fff"/>
      <path d="M21.600 21.300q2.400 2.300 4.800 0" fill="none" stroke="#C4252F" stroke-width="1.500" stroke-linecap="round"/>
      <path d="M24 28.500c-2.500-2.800-6-3-8.500-1.500 1.500 3.300 5 4.300 8.500 1.500zM24 28.500c2.500-2.800 6-3 8.500-1.500-1.500 3.300-5 4.300-8.500 1.500z" fill="#FFC94F"/><circle cx="24" cy="28.300" r="1.700" fill="#E9A93A"/>
      <path d="M13.200 11.500c1-3 3-5.200 5.600-6.400M6.300 40c.3-3.600 1.600-6.800 3.700-9.300" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".45"/></svg>`;
  };
  return { badge, topic, doll };
})();
