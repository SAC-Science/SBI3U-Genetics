// Representative stage icons, never one icon per individual.
let next = 0;
export function vialSVG(vial, adults) {
  const id = "glass"+next++;
  const stages = vial.cross?.development || [];
  const includes = stage => stages.includes(stage);
  const marks = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join("");
  const flies = Math.min(5,adults);
  return `<svg viewBox="0 0 130 190" aria-hidden="true">
    <defs>
      <linearGradient id="${id}">
        <stop stop-color="#adc8d7"/><stop offset=".13" stop-color="white"/><stop offset=".5" stop-color="#f2fbff"/><stop offset=".85" stop-color="#c8e1ee"/><stop offset="1" stop-color="#a3bece"/>
      </linearGradient>
    </defs>
    <ellipse cx="65" cy="178" rx="49" ry="7" fill="#425f7c" opacity=".15"/>
    <rect x="31" y="6" width="68" height="42" rx="8" fill="#eee6d7" stroke="#ae9880"/>
    ${marks(8,i=>`<path d="M${38+i*7} 10v17" stroke="#d4c4ae" stroke-width="3"/>`)}
    <rect x="23" y="29" width="84" height="148" rx="13" fill="url(#${id})" stroke="#638098" stroke-width="1.6"/>
    <rect x="19" y="27" width="92" height="9" rx="4" fill="url(#${id})" stroke="#638098"/>
    <path d="M27 144Q65 151 103 144V163Q103 173 93 173H37Q27 173 27 163Z" fill="#dfb56d" stroke="#a27746"/>
    <ellipse cx="65" cy="144" rx="38" ry="5" fill="#f3d597" stroke="#a27746"/>
    <path d="M32 41V159" stroke="white" stroke-opacity=".7" stroke-width="4"/>
    ${includes("egg") ? marks(6,i=>`<ellipse rx="3" ry="1.6" cx="${39+i*10}" cy="${142+i%2*3}" fill="white" stroke="#927344"/>`):""}
    ${includes("larva") ? marks(3,i=>`<g transform="translate(${34+20*i} ${141-7*(i%2)})"><path d="M0 0q6 -9 10 -3t9 -3" stroke="#9a734d" stroke-width="6" fill="none"/><path d="M0 0q6 -9 10 -3t9 -3" stroke="#fff7d2" stroke-width="4" fill="none"/></g>`):""}
    ${includes("pupa") ? marks(5,i=>`<g transform="translate(${i%2?95:36} ${55+i*17}) rotate(${i%2?20:-10})"><rect x="-4" width="8" height="15" rx="4" fill="#ab6536" stroke="#63381b"/><path d="M-4 6h8m-8 4h8" stroke="#e7b27c"/></g>`):""}
    ${marks(flies,i=>`<g transform="translate(${[49,81,50,76,68][i]} ${[63,103,122,49,79][i]}) rotate(${i*107-35})">
      <path d="M-8 -4L0 2L8 -4M-9 6L0 2L9 6" fill="none" stroke="#30251c"/>
      <ellipse rx="3.5" ry="8" fill="#573b20"/><circle cy="-7" r="3" fill="#4a2116"/>
      <path d="M0 -3Q-11 2 -6 11L0 1L6 11Q11 2 0 -3" fill="#e2edf2" stroke="#41596b"/></g>`)}
    </svg>`;
}
