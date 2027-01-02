// Original schematic adult anatomy, drawn in a common anterior-up coordinate system.
// Only the observable fields of the specimen are consumed by the renderer.
const palette = {
  tan: ["#ffe0a1","#c48a4b","#84512d","#402921"],
  ebony: ["#988777","#50453f","#302927","#150f13"],
  yellow: ["#fff7b2","#efc859","#cf9444","#976436"],
  "brown double mutant": ["#e0af7e","#a26745","#895637","#744529"]
};
const eye = {red:["#ff7952","#cb2024","#740e20"],white:["#fff","#fffdf6","#c6c6c0"],sepia:["#af7752","#63342a","#301926"]};
const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join("");
const paired = art => art + `<g transform="scale(-1 1)">${art}</g>`;

export const views = {
  dorsal: ["Dorsal",0,167,376], ventral:["Ventral",0,167,376],
  head:["Head",0,54,134], foreleg:["Foreleg",117,36,104],
  thorax:["Bristles",0,136,135], abdomen:["Abdomen",0,245,176],
  wing:["Wing",105,222,208]
};

function legs(male, shade, outline) {
  const limb = (points, widths) => widths.map((width,i)=>{
    const path = `M${points[i]}L${points[i+1]}`;
    return `<path d="${path}" stroke="${outline}" stroke-width="${width+1.8}"/>
      <path d="${path}" stroke="${shade}" stroke-width="${width}"/>`;
  }).join("");
  return paired(`<g fill="none" stroke-linecap="round">
    ${limb([[26,117],[83,88],[99,43],[121,29],[131,23],[139,18],[146,13],[153,9]],[12,7,5,4,3,2.8,2])}
    ${limb([[32,145],[85,135],[140,100],[152,84],[160,74],[167,68],[172,61],[177,55]],[10,6,4,3.6,3,2.5,2])}
    ${limb([[27,162],[99,186],[139,242],[157,254],[165,261],[171,267],[175,273],[178,279]],[13,7,5,4,3,2.5,2])}
    <g stroke="${outline}" stroke-width="1.1">
    ${repeat(7,i=>`<path d="M${87+2*i} ${86-6*i}l6 -2M${92+7*i} ${137-5*i}l6 2M${111+5*i} ${193+7*i}l6 1"/>`)}
    <path d="M154 9q4 -5 1 -7M154 9q6 0 6 -4M177 55l4 -3M178 279l4 3"/>
    </g>
    <g transform="translate(101 42) rotate(-32)" stroke="${outline}" stroke-width=".85">
    ${repeat(9,i=>`<path d="M${i*2} -2l3 -4"/>`)}
    ${male ? repeat(10,i=>`<path d="M${i*2} 1q0 6 -2 9" stroke-width="1.8"/>`) : ""}
    </g></g>`);
}

function abdomen(male, ventral, id, dark) {
  const shape = male ? "M0 165C69 159 61 286 0 287C-61 286 -69 159 0 165Z" :
    "M0 164C65 161 63 263 0 317C-63 263 -65 161 0 164Z";
  const bands = male ? [204,227,247] : [203,225,247,269,291];
  return `<defs><clipPath id="${id}-abd"><path d="${shape}"/></clipPath></defs>
    <path fill="url(#${id}-cut)" d="${shape}" stroke="${dark}" stroke-width="2"/>
    <g clip-path="url(#${id}-abd)">
    ${bands.map((y,i)=>`<path fill="${dark}" opacity="${ventral ? .45 : .96}"
       d="M-56 ${y-12} Q0 ${y+10} 56 ${y-12}v${male && i===2 ? 70 : 8}
       Q0 ${y+(male && i===2 ? 75 : 24)} -56 ${y-4}Z"/>`).join("")}
    ${ventral ? `<path d="M-25 180Q-33 240 0 304Q33 240 25 180" fill="url(#${id}-cut)"/>
      ${bands.map(y=>`<path d="M-13 ${y-12}h26l-3 12h-20Z" fill="${dark}" opacity=".56"/>`).join("")}
      ${male ? `<ellipse cy="274" rx="14" ry="10" fill="${dark}"/><path d="M-5 271q5 10 10 0" stroke="#cb9160" fill="none"/>` :
      `<path d="M-7 290L0 321L7 290L0 297Z" fill="${dark}"/>`}` : ""}
    ${repeat(8,i=>repeat(9,j=>`<path stroke="${dark}" opacity=".7" stroke-width=".9" d="M${j*10-40+i%2*4} ${190+i*15}l${j-4} 5"/>`))}
    <ellipse cx="-23" cy="207" rx="9" ry="58" fill="white" opacity=".095"/>
    </g>`;
}

function bristles(type) {
  const shafts = {
    normal: "M0 0Q4 12 8 26Q1 13 -1 0Z",
    singed: "M0 0C-5 10 13 8 7 16S17 22 9 27",
    forked: "M0 0L3 10L0 19M3 10L11 16M6 12L9 10",
    unresolved: "M-3 0L4 9M4 0L-3 9"
  };
  return paired([[32,111,-58],[21,119,-18],[23,140,-14],[38,137,-41],[36,155,-25],[12,174,-5],[4,161,5]].map(([x,y,a])=>
    `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="2.2" fill="#7c542e"/>
    <path d="${shafts[type]}" stroke="#20161a" stroke-width="1.85" stroke-linecap="round" fill="${type==="normal"?"#20161a":"none"}"/></g>`).join(""));
}

function wing(type,id) {
  const outline = {
    normal:"M38 132C73 133 148 203 159 272C167 333 116 313 92 279Q56 230 47 167Z",
    vestigial:"M38 132L64 140L76 153L70 156L79 165L61 169L49 162Z",
    curly:"M38 132Q114 144 145 206C171 258 131 285 104 249Q88 226 104 206Q81 176 47 169Z",
    unresolved:"M40 135L84 153L58 177Z"
  };
  const veins = {
    normal:"M42 135Q144 207 158 284M44 139Q111 218 140 308M45 143Q79 220 118 301M47 151Q64 221 97 281M47 157L69 239M81 189L72 198M91 242L81 251",
    curly:"M42 135Q134 199 140 256M42 138Q119 213 120 257M45 141Q98 194 106 241M89 189L97 186",
    vestigial:"M42 135L75 153M45 141L72 165M48 145L60 167",
    unresolved:"M58 144L70 165M69 149L58 165"
  };
  return paired(`<g stroke="#526371" stroke-linejoin="round" stroke-width="1.6">
    <path d="${outline[type]}" fill="url(#${id}-wing)"/>
    <path d="${veins[type]}" fill="none" stroke-width="1.15"/>
    ${type==="curly"?`<path d="M104 206C122 194 154 223 139 247Q111 278 98 232Q96 217 104 206Z" fill="#afc9d8"/>
      <path d="M101 215Q135 212 133 251M99 228Q117 223 122 257" fill="none"/>`:""}
    </g>`);
}

function head(id,ventral,ink) {
  return `<ellipse cy="61" rx="52" ry="35" stroke="${ink}" stroke-width="2" fill="url(#${id}-cut)"/>
    ${paired(`<g transform="translate(38 57) rotate(-12)">
      <ellipse rx="19" ry="29" fill="url(#${id}-lens)" stroke="${ink}" stroke-width="2"/>
      <ellipse rx="18" ry="28" fill="url(#${id}-facets)"/>
      <ellipse cx="-6" cy="-12" rx="4" ry="8" opacity=".32" fill="white"/></g>
      <path d="M14 51L19 36L9 30M15 65L24 89M18 70L34 92" fill="none" stroke="${ink}" stroke-width="1.6"/>
      <ellipse cx="9" cy="31" rx="5" ry="8" fill="#7f4b23"/>
      <path d="M10 30L44 6M17 25l0 -10M24 20l0 -10M29 17l2 -8M22 22l10 1M30 16l10 1" stroke="#37251e" fill="none"/>`)}
    ${ventral?`<path d="M-10 46Q-18 71 0 77Q18 71 10 46Z" fill="#855639" stroke="${ink}"/><ellipse cy="47" rx="13" ry="8" fill="#a77050"/>`:
    '<g fill="#40251f"><circle cy="60" r="3"/><circle cx="5" cy="68" r="3"/><circle cx="-5" cy="68" r="3"/></g>'}`;
}

function gradient(id, colours) {
  return `<radialGradient id="${id}" cx=".34" cy=".32" r=".75">
    ${colours.map((c,i)=>`<stop offset="${i/(colours.length-1)}" stop-color="${c}"/>`).join("")}</radialGradient>`;
}

// Optional physical cues convey the same evidence without naming a classification.
export function cues({sex,phenotype:p}) {
  const form = sex === "male" ? "Rounded abdominal tip, broad rear patch, row of stout teeth on each front foot." :
    "Tapered abdominal tip, separate bands, fine hairs without a row of stout teeth on the front feet.";
  return [form,
    {red:"Bright scarlet facets.",sepia:"Dark chestnut facets.",white:"Pale, almost unpigmented facets."}[p.eyes],
    {tan:"Light golden-beige cuticle.",yellow:"Pale golden cuticle with faint markings.",ebony:"Deep charcoal cuticle.","brown double mutant":"Medium chestnut cuticle with subdued bands."}[p.body],
    {normal:"Long, flat wing blades.",curly:"Wing tips roll upwards.",vestigial:"Very short wing remnants.",unresolved:"Wing appearance uncertain."}[p.wings],
    {normal:"Long, gently curved shafts.",forked:"Short shafts with split tips.",singed:"Kinked and twisting shafts.",unresolved:"Bristle appearance uncertain."}[p.bristles]
  ].join(" ");
}

let sequence = 0;
// Catalogue entries are keyed by sex. Individual adults already carry it.
export function referenceFly(stock, sex) {
  return {sex, phenotype:stock[sex].phenotype};
}

export function flySVG({sex,phenotype:p}, view="dorsal", zoom=1) {
  if (!["male","female"].includes(sex) || !p) throw TypeError("Expected an observable adult");
  const id = "sample"+(++sequence);
  const male = sex==="male", ventral = view==="ventral" || view==="foreleg";
  const [label,x,y,width] = views[view], size = width/zoom;
  const colours = palette[p.body], ink = colours[3];
  const limbs = legs(male,colours[1],ink);
  const wings = wing(p.wings,id);
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} specimen view"
    viewBox="${x-size/2} ${y-size/2} ${size} ${size}">
    <defs>
      ${gradient(id+"-cut",colours.slice(0,3))}
      ${gradient(id+"-lens",eye[p.eyes])}
      <pattern id="${id}-facets" width="5" height="8" patternUnits="userSpaceOnUse">
        <path d="M2.5 0L0 1.5V4.5L2.5 6L5 4.5V1.5ZM2.5 6V8" stroke="#421c28" stroke-opacity=".33" stroke-width=".6" fill="none"/></pattern>
      <linearGradient id="${id}-wing" x2=".8" y2="1"><stop stop-color="#e6f3f4" stop-opacity=".62"/><stop offset=".5" stop-color="#94bcca" stop-opacity=".45"/><stop offset="1" stop-color="#dae4ef" stop-opacity=".75"/></linearGradient>
    </defs>
    ${ventral?wings:limbs}
    ${abdomen(male,ventral,id,ink)}
    ${paired(`<path d="M30 164L51 180" stroke="${ink}" stroke-width="3"/><ellipse cx="51" cy="180" rx="5" ry="7" fill="${colours[1]}" stroke="${ink}"/>`)}
    <path d="M0 80C63 75 61 188 0 188C-61 188 -63 75 0 80Z" fill="url(#${id}-cut)" stroke="${ink}" stroke-width="2"/>
    ${ventral?limbs:`<path d="M-29 162Q0 149 29 162Q0 203 -29 162" fill="url(#${id}-cut)" stroke="${ink}"/>
    ${paired(`<path d="M8 89Q22 119 13 150M23 90Q39 120 29 148" stroke="${ink}" opacity=".26" stroke-width="7" fill="none"/>`)}
    ${repeat(6,i=>repeat(6,j=>`<path d="M${j*6-15} ${99+i*9}l1 5" stroke="${ink}" stroke-width="1"/>`))}
    ${wings}${bristles(p.bristles)}`}
    ${head(id,ventral,ink)}
    </svg>`;
}
