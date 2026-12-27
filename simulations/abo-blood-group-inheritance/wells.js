"use strict";
function bottle(r) {
  const colour = r==="A" ? "#087762" : "#304daa";
  return `<svg aria-hidden="true" viewBox="0 0 50 76">
    <rect x="17" y="2" width="16" height="23" rx="8" fill="#243746"/>
    <rect x="11" y="17" width="28" height="11" rx="2" fill="${colour}"/>
    <path d="M15 28h20v6q9 2 9 10v23q0 6-6 6H12q-6 0-6-6V44q0-8 9-10Z" stroke="#384f61" stroke-width="2" fill="#e3f1f5"/>
    <rect x="7" y="43" width="36" height="23" fill="${colour}"/>
    <text x="25" y="61" text-anchor="middle" fill="white" font-size="18">${r}</text></svg>`;
}
// Draw 36 equal-sized cells in either well. Cache the positions per sample
// so re-reading a well never changes the evidence.
function cellPositions(clustered) {
  const points = [];
  if (!clustered) {
    // Reject overlaps and leave a visible gap around each cell.
    while (points.length<36) {
      const x = 13+Math.random()*174, y = 13+Math.random()*102;
      if (points.every(([u,v])=>Math.hypot(u-x,v-y)>12.4)) points.push([x,y]);
    }
    return points;
  }
  // Unequal aggregates with irregular edges. Neighbours touch or overlap
  // slightly. Random orientations keep the same diagram from repeating.
  const centres = [[39,35,9],[111,30,6],[166,53,8],[80,91,8],[136,99,5]];
  const offsets = [[0,0],[9,0],[-5,8],[4,8],[-9,-1],[4,-8],[13,-8],[-10,16],[-5,-9]];
  for (const [cx,cy,n] of centres) {
    const angle=Math.random()*Math.PI*2, cos=Math.cos(angle), sin=Math.sin(angle);
    const dx=Math.random()*12-6, dy=Math.random()*10-5;
    for (const [x,y] of offsets.slice(0,n)) {
      points.push([cx+dx+x*cos-y*sin,cy+dy+x*sin+y*cos]);
    }
  }
  return points;
}
function reactionWell(points) {
  const touching = points && points.some(([x,y],i)=>points.slice(i+1).some(([u,v])=>Math.hypot(x-u,y-v)<10));
  const description = !points ? "Untreated drop" : touching ?
    "Many cell edges touch or overlap, with broad empty spaces between groups." :
    "Cells are scattered throughout the well with gaps between their edges.";
  const cells = points ? points.map(([x,y]) =>
    `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4.8" fill="#c43f4e" stroke="#872639"/>`).join("") :
    '<path fill="#ac283b" d="M100 35Q65 95 100 98Q135 95 100 35"/>';
  return `<svg class="well" role="img" aria-label="${description}" viewBox="0 0 200 128">
    <rect x="2" y="2" width="196" height="124" rx="18" fill="#fff3f1" stroke="#acb7c0" stroke-width="3"/>
    ${cells}</svg>`;
}
