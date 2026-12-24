"use strict";
const $ = id => document.getElementById(id);
const percent = x => Number((100*x).toFixed(2))+"%";
const tasks = [
  ["Identifying blood types","Predict the blood type and surface antigens for each parent. Repeat with all six genotypes.",
    "Which blood types can arise from two different genotypes? Use the cell drawings to explain why typing alone cannot distinguish them.",0,1],
  ["Predicting gametes","List the possible gametes of each parent and assign each a probability. Compare a homozygote with a heterozygote.",
    "Why can a population have three alleles while each gamete contains just one copy of this gene?",4,5],
  ["Constructing Punnett squares","Predict which blood types could occur. Enter the parental gametes and offspring genotypes yourself.",
    "Compare each predicted blood type with the square. How do the probabilities of cells with the same phenotype combine?",1,3],
  ["Investigating codominance","Predict which antigens the offspring of two different homozygotes will have. Record a trial. Then cross two Type AB parents.",
    "What evidence shows that both alleles are expressed in Type AB? Why do two Type AB parents produce no Type O offspring in this model?",0,2],
  ["Determining unknown genotypes","Use observations to narrow the possible genotypes. Decide what the absence of a phenotype can tell you."],
  ["Investigating parentage","Work only with the fictional examples. Consider all genotypes behind each reported blood type."],
  ["Experimental probability","Predict how sample size affects variation. Keep both parents fixed. Record three trials of 10 and three of 1,000 offspring.",
    "Calculate the range of observed Type O percentages for each sample size. Compare with theory. Why might an individual large sample still differ?",1,3],
  ["Evaluating scientific claims","Evaluate each statement using a cross or observation. Explain how the evidence supports your judgement."]
];

// The two surface markers have different shapes as well as different colours.
const bloodType = code => "Type "+code;
function illustration(group) {
  const markers = Array.from({length:8},(_,i) => {
    const a = group==="A" || (group==="AB" && i%2===0);
    if (group==="O") return "";
    const shape = a ? '<path d="M40 2l-6 10h12Z" fill="#087762"/>' :
      '<rect x="35" y="3" width="10" height="10" fill="#304daa"/>';
    return `<g transform="rotate(${i*45} 40 40)"><path d="M40 12v6" stroke="#472537" stroke-width="2"/>${shape}</g>`;
  }).join("");
  const label = {A:"A antigens",B:"B antigens",AB:"A and B antigens",O:"Neither A nor B antigen"}[group];
  return `<span class="trait"><svg viewBox="0 0 80 80" role="img" aria-label="${bloodType(group)} red blood cell · ${label}">
    <circle cx="40" cy="40" r="25" fill="#d74350" stroke="#992535" stroke-width="2"/>
    <circle cx="40" cy="40" r="14" fill="#f5847b"/>
    <ellipse cx="40" cy="41" rx="12" ry="9" fill="#fba69a"/>
    <path d="M21 33Q25 22 37 20" fill="none" stroke="#ffaaa4" stroke-width="3" stroke-linecap="round"/>
    ${markers}</svg>${bloodType(group)}</span>`;
}
const spaces = new Map(), records = [];
let state, mode = "explore", guided = false, step = 0;
function options(id,values,selected) {
  $(id).replaceChildren(...values.map(v => new Option(v,v)));
  $(id).value = selected;
}
$("activity").replaceChildren(...tasks.map(([title],i) => new Option((i+1)+". "+title,i)));
function openSpace() {
  guided = mode==="guided";
  const forensic = mode==="forensic";
  const task = tasks[step];
  const reasoning = guided && task.length===2;
  $("guide").hidden = !guided;
  $("prompt").textContent = task[1];
  $("forensic").hidden = !forensic;
  $("reasoning").hidden = !reasoning;
  $("lab").hidden = $("results").hidden = forensic || reasoning;
  $("analysis").hidden = !guided || reasoning;
  if (forensic) return;
  if (reasoning) {
    for (const form of $("reasoning").children) form.hidden = form.id !== "task"+step;
    return;
  }
  const key = guided ? step : -1;
  if (!spaces.has(key)) spaces.set(key,{
    mode:guided ? task[0] : "Explore", builder:guided && step===2, ready:!guided,
    a:ABO.genes[guided ? task[3] : 1], b:ABO.genes[guided ? task[4] : 3],
    n:100, prediction:"", predictions:new Map(), notes:""
  });
  state = spaces.get(key);
  $("question").textContent = task[2] || "";
  $("notes").value = state.notes;
  $("prediction").value = state.prediction;
  $("size").value = state.n;
  options("b",ABO.genes,state.b);
  render();
}

function scrollTable(label, body) {
  return `<div class="scroll" role="region" aria-label="${label}" tabindex="0"><table><caption>${label}</caption>${body}</table></div>`;
}

function square(model, order) {
  if (order) {
    model = {
      rows:order.rows.map(i => model.rows[i]),
      cols:order.cols.map(j => model.cols[j]),
      cells:order.rows.map(i => order.cols.map(j => model.cells[i][j]))
    };
  }
  const head = ([x,p],i) => `<th scope="${i}">${x}<small>${percent(p)}</small></th>`;
  return "<h3>Punnett square</h3>" + scrollTable("Gametes of A down the side and B across the top. Each cell shows its share of fertilizations.",
    '<thead><tr><th scope="col">A ↓ / B →</th>' + model.cols.map(x => head(x,"col")).join("") + "</tr></thead><tbody>" +
    model.cells.map((row,i) => "<tr>" + head(model.rows[i],"row") + row.map(({g,weight}) =>
      `<td>${g}${illustration(ABO.trait(g))}<small>${percent(weight)}</small></td>`).join("") + "</tr>").join("") + "</tbody>");
}

function buildSquare(model) {
  const field = (id,label) => `<input data-answer="${id}" aria-label="${label}" aria-describedby="mark-${id}"
    autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12"><small id="mark-${id}"></small>`;
  const top = model.cols.map((_,j) => `<th scope="col">B${j+1}${field("b"+j,"Parent B gamete "+(j+1))}</th>`);
  const rows = model.rows.map((_,i) => `<tr><th scope="row">A${i+1}${field("a"+i,"Parent A gamete "+(i+1))}</th>` +
    model.cols.map((_,j) => `<td>${field("g"+i+j,`Offspring A${i+1} by B${j+1}`)}</td>`).join("") + "</tr>");
  $("square").innerHTML = "<h3>Build your Punnett square</h3>" +
    scrollTable("Type IA, IB or lowercase i. Join two codes for a genotype, for example IAi or iIA. Enter each distinct gamete once per parent in any order. Combine the row and column alleles in each cell. Superscripts and either allele order are accepted.",
      '<thead><tr><th scope="col">A ↓ / B →</th>'+top.join("")+"</tr></thead><tbody>"+rows.join("")+"</tbody>") +
    '<div class="actions"><button id="grade">Check Answers</button><button id="solution" class="secondary">Reveal Solution</button></div><p id="score" role="status"></p>';
  const inputs = $("square").querySelectorAll("input");
  function clearMarks(changed) {
    for (const input of inputs) {
      const id = input.dataset.answer;
      // Cell edits cannot invalidate other answers. Header edits can change
      // which gametes are duplicates and which genotype each cell requires.
      if (changed.startsWith("g") && id !== changed) continue;
      input.removeAttribute("aria-invalid");
      $("mark-"+input.dataset.answer).textContent = "";
    }
    $("score").textContent = "";
  }
  for (const input of inputs) {
    const id = input.dataset.answer;
    input.value = state.draft[id] || "";
    input.onblur = () => {
      const normal = ABO.normalize(input.value);
      if (normal) input.value = state.draft[id] = normal;
    };
    input.oninput = () => {
      state.draft[id] = input.value;
      clearMarks(id);
    };
  }
  function finish(order) {
    state.order = order;
    state.ready = true;
    render(order ? "All answers correct. Your square is complete." : "Solution revealed in standard gamete order.");
    $("square").focus();
  }
  $("solution").onclick = () => finish(null);
  $("grade").onclick = () => {
    const result = ABO.grade(model,state.draft);
    if (result.correct) return finish(result);
    let correct = 0;
    for (const input of inputs) {
      const mark = result.feedback[input.dataset.answer];
      const ok = mark === "Correct";
      if (ok) correct++;
      input.setAttribute("aria-invalid",String(!ok));
      $("mark-"+input.dataset.answer).textContent = (ok ? "✓ " : "✗ ") + mark;
    }
    $("score").textContent = correct+" of "+inputs.length+" correct. Review the marked entries and try again.";
  };
}

const previewLimit = 50;
function offspringView(trial) {
  const count = trial.preview.length;
  const label = count === trial.n ? "All "+count+" offspring" : "First "+count+" of "+trial.n+" offspring";
  return `<details class="offspring"><summary>View offspring · ${label}</summary>
    <p>Shown in fertilization order. The tables and graphs use all ${trial.n} offspring.</p>
    <ol>${trial.preview.map(name => "<li>"+illustration(name)+"</li>").join("")}</ol></details>`;
}

// The display, trial log and CSV use the same numerical rows.
function outcomes(t) {
  const rows = [];
  for (const group of ["Phenotype","Genotype"]) {
    const project = values => group === "Phenotype" ? ABO.phenotypes(values) : values;
    const counts = t.counts && project(t.counts);
    for (const [name,p] of Object.entries(project(t.model.expected))) {
      const count = counts?.[name];
      rows.push({group,name,expected:p,count,observed:counts ? count/t.n : null});
    }
  }
  return rows;
}
const fmt = p => p == null ? "—" : percent(p);
function graph(t) {
  const rows = outcomes(t);
  const bar = p => `<div><i style="width:${percent(p || 0)}"></i></div>`;
  return ["Phenotype","Genotype"].map(group => {
    const data = rows.filter(x => x.group === group);
    if (!data.length) return "";
    return scrollTable(group + " frequencies", `<thead><tr><th scope="col">${group}</th><th scope="col">Expected</th>
      <th scope="col">Observed</th><th scope="col">Count</th><th scope="col">0–100% · Expected above, observed below</th></tr></thead><tbody>` +
      data.map(x => `<tr><th scope="row">${group === "Phenotype" ? illustration(x.name) : x.name}</th>
        <td>${fmt(x.expected)}</td><td>${fmt(x.observed)}</td><td>${x.count ?? "—"}</td>
        <td class="bars" aria-hidden="true">${bar(x.expected)}${bar(x.observed)}</td></tr>`).join("") + "</tbody>");
  }).join("");
}

function render(message = "") {
  const s = state;
  const show = s.ready;
  const model = ABO.cross(s.a,s.b);
  options("a",ABO.genes,s.a);
  for (const [id,g,list] of [["pa",s.a,model.rows],["pb",s.b,model.cols]]) {
    $(id).innerHTML = (show ? illustration(ABO.trait(g)) : "") + (show ? "<p>Gametes · " +
      list.map(([x,p]) => x+" "+percent(p)).join(" · ") + "</p>" : "");
  }
  $("gate").hidden = !guided;
  $("reveal").hidden = s.ready || !!s.draft;
  $("reveal").textContent = s.builder ? "Build Punnett square" : "Reveal Punnett square";
  $("prediction").readOnly = s.ready || !!s.draft;
  $("prediction").setCustomValidity("");
  $("square").innerHTML = show ? square(model,s.order) : "";
  if (s.draft && !s.ready) buildSquare(model);
  $("run").disabled = !s.ready;
  $("run").textContent = s.trial ? "Repeat trial" : "Run trial";
  $("save").disabled = !s.trial || records.includes(s.trial);
  $("reset").disabled = !s.trial;
  $("message").textContent = message;
  $("results").hidden = !s.ready;
  $("results").innerHTML = !s.ready ? "" : "<h2>Expected and observed frequencies</h2><p>" +
    (s.trial ? "Latest trial · "+s.trial.n+" offspring" : "Run a trial to add observations.") +
    " · A dash means unavailable.</p>" + graph(s.trial || {model,owner:s});
  if (s.trial) {
    $("results").insertAdjacentHTML("afterbegin",offspringView(s.trial));
    const view = $("results").querySelector("details");
    view.open = !!s.showOffspring;
    view.ontoggle = () => { s.showOffspring = view.open; };
  }
  logTrials();
}

function trialRow(t,i) {
  const s = t.owner;
  return [i+1,s.mode,t.model.a,t.model.b,t.n];
}
const headings = ["Trial","Activity","Parent A","Parent B","Sample size"];
function logTrials() {
  $("download").disabled = $("clear").disabled = !records.length;
  $("log").innerHTML = records.length ? scrollTable("Recorded trials · Expand a row for frequencies and graphs",
    "<thead><tr>"+headings.concat("Data").map(h => '<th scope="col">'+h+'</th>').join("")+"</tr></thead><tbody>"+
    records.map((t,i) => "<tr>"+trialRow(t,i).map(v => "<td>"+v+"</td>").join("")+
      `<td><button class="secondary" data-view="${i}" aria-expanded="false">View trial ${i+1}</button></td></tr>
       <tr hidden><td colspan="6"></td></tr>`).join("")+"</tbody>") : "No recorded trials yet.";
}
$("log").onclick = e => {
  const i = e.target.dataset.view;
  if (i == null) return;
  const row = e.target.closest("tr").nextElementSibling;
  row.hidden = !row.hidden;
  e.target.setAttribute("aria-expanded", !row.hidden);
  row.cells[0].innerHTML = row.hidden ? "" : offspringView(records[i]) + graph(records[i]);
};
function csv() {
  const lines = [headings.concat("Category","Outcome","Expected %","Observed count","Observed %")];
  const number = p => p == null ? "" : Number((100*p).toFixed(2));
  records.forEach((t,i) => outcomes(t).forEach(x => lines.push(trialRow(t,i).concat(
    x.group,x.group==="Phenotype" ? bloodType(x.name) : x.name,number(x.expected),x.count,number(x.observed)))));
  return lines.map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(",")).join("\r\n");
}
$("download").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF",csv()], {type:"text/csv;charset=utf-8"}));
  link.download = "abo-trials.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
$("clear").onclick = () => {
  if (confirm("Clear all recorded trials across learning modes? Current results and notes will remain.")) {
    records.length = 0;
    logTrials();
    if (!$("lab").hidden) render("Trial log cleared.");
  }
};

document.querySelectorAll('input[name=mode]').forEach(input => input.onchange = () => {
  mode = input.value;
  openSpace();
});
$("activity").onchange = e => { step = Number(e.target.value); openSpace(); };
for (const id of ["a","b"]) $(id).onchange = () => {
  state.predictions.set(state.a+state.b,state.prediction);
  state[id] = $(id).value;
  state.trial = null;
  state.ready = !guided;
  state.draft = state.order = null;
  state.prediction = $("prediction").value = state.predictions.get(state.a+state.b) || "";
  render("Parents changed. Recorded trials remain in the log.");
};
options("size",ABO.sizes,100);
$("size").onchange = () => { state.n = Number($("size").value); };
for (const id of ["prediction","notes"]) $(id).oninput = () => {
  state[id] = $(id).value;
  $(id).setCustomValidity("");
};
$("reveal").onclick = () => {
  if (!state.prediction.trim()) {
    $("prediction").setCustomValidity("Enter your prediction first.");
    return $("prediction").reportValidity();
  }
  if (state.builder) state.draft = {};
  else state.ready = true;
  render(state.builder ? "Prediction recorded. Complete the square before running a trial." : "Prediction recorded. You can now run a trial.");
  $("square").tabIndex = -1;
  $("square").focus();
};
$("run").onclick = () => {
  const model = ABO.cross(state.a,state.b);
  const n = state.n;
  const preview = [];
  const counts = ABO.sample(model,n,(g,i) => {
    if (i < previewLimit) preview.push(ABO.trait(g));
  });
  state.trial = {owner:state,model,n,counts,preview};
  render("Generated "+n+" offspring. Compare the results below.");
};
$("save").onclick = () => {
  records.push(state.trial);
  render("Recorded trial "+records.length+".");
  $("run").focus({preventScroll:true});
};
$("reset").onclick = () => {
  state.trial = null;
  render("Current result cleared.");
  $("run").focus();
};

// Fictional families. Derive compatibility from all possible allele pairs.
const unknowns = [
  ["A Type A parent and a Type O parent have a Type O child. Which genotype is possible for the Type A parent?", "A","O"],
  ["A Type A parent and a Type O parent have three Type A children. Which genotypes remain possible for the Type A parent?", "A","A"]
];
const families = [["A","B","O"],["AB","O","O"],["A","A","B"]];
const claims = [
  ["An individual needs all three ABO alleles to express Type AB.",false],
  ["Two Type A parents can have a Type O child in this model.",true],
  ["A perfect ABO match is enough to identify the source of a blood sample.",false],
  ["A trial of four offspring must give one of each blood type if all four types are equally likely.",false]
];
function reasoningForm(index,items) {
  const form = document.createElement("form");
  form.id = "task"+index;
  form.innerHTML = items.map(([question,choices],i) =>
    `<fieldset><legend>${i+1}. ${question}</legend>
      <label>Your prediction<select required><option value="">Choose an answer</option>
      ${choices.map(x=>"<option>"+x+"</option>").join("")}</select></label>
      <label>Explain your reasoning and cite an observation or possible genotype.
        <textarea required rows="2"></textarea></label><p class="response"></p></fieldset>`).join("") +
    '<button>Check responses</button><p role="status"></p>';
  form.oninput = e => {
    e.target.setCustomValidity("");
    e.target.closest("fieldset").querySelector(".response").textContent = "";
    form.lastElementChild.textContent = "";
  };
  form.onsubmit = e => {
    e.preventDefault();
    if (!written(form)) return;
    let correct = 0;
    [...form.querySelectorAll("fieldset")].forEach((field,i) => {
      const [,choices,answer,hint] = items[i];
      const ok = field.querySelector("select").value===choices[answer];
      if (ok) correct++;
      field.querySelector(".response").textContent = (ok ? "Correct. " : "Reconsider. ")+hint;
    });
    form.lastElementChild.textContent = correct+" of "+items.length+
      " selections correct. Review your explanations with a partner. Compatibility alone cannot prove identity or biological parentage.";
  };
  $("reasoning").append(form);
}
function written(form) {
  for (const field of form.querySelectorAll("textarea")) {
    if (!field.value.trim()) {
      field.setCustomValidity("Enter your reasoning first.");
      field.reportValidity();
      return false;
    }
  }
  return true;
}
reasoningForm(4,unknowns.map(([q,parent,child])=>{
  const candidates = ABO.possibleParents(parent,"ii",child);
  return [q,["IᴬIᴬ only","Iᴬi only","Both IᴬIᴬ and Iᴬi"],candidates.length===2 ? 2 : ABO.genes.indexOf(candidates[0]),
    "Trace the allele from the Type O parent. A finite sample may miss a possible outcome."];
}));
reasoningForm(5,families.map(([a,b,c])=>[
  `Could parents with ${bloodType(a)} and ${bloodType(b)} blood have a ${bloodType(c)} child?`,
  ["Compatible","Excluded under the model"],ABO.compatible(a,b,c) ? 0 : 1,
  "List every parental genotype consistent with the reported blood types. A single possible cross is enough for compatibility."
]));
reasoningForm(7,claims.map(([q,valid],i)=>[q,["Supported","Unsupported"],valid ? 0 : 1,
  ["Count the copies at one locus.","Try two heterozygous parents.","How many people might share a phenotype?","Each fertilization is independent."][i]]));

// Unknowns remain unlabelled until a student submits both reactions.
const labels = ["Window sample","Reference 1 · Ari","Reference 2 · Blake","Reference 3 · Cam","Reference 4 · Devon","Extra practice · Unrelated sample"];
let samples, selected, caseId;
const reportFields = [...$("report").querySelectorAll("textarea")];
const decisions = () => [...$("decisions").querySelectorAll("select")];
function clearEvaluation() {
  $("verdict").textContent = "";
  $("decisions").querySelectorAll("small").forEach(node=>node.textContent="");
}
function startCase() {
  const next = ABO.makeCase();
  samples = next.samples;
  caseId = next.id;
  $("caseId").textContent = "Case "+caseId;
  selected = 0;
  options("sample",labels,labels[0]);
  $("conclusion").reset();
  clearEvaluation();
  reportFields.forEach(field=>field.value="");
  printSheet.replaceChildren();
  renderTray();
}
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
const verified = (s,r) => ABO.reacts(s.group,r) ? "Positive" : "Negative";
function evidenceTable() {
  const headers = ["Sample","Your anti-A","Your anti-B","Verified anti-A","Verified anti-B","Your blood type","Verified blood type"];
  return scrollTable("Observations and blood type identification",
    '<thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
    samples.map((s,i)=>{
      const cells = s.submitted ? [s.observations.A,s.observations.B,verified(s,"A"),verified(s,"B"),bloodType(s.guess),bloodType(s.group)] :
        Array(6).fill("—");
      return '<tr><th scope="row">'+labels[i]+'</th>'+cells.map(v=>"<td>"+v+"</td>").join("")+"</tr>";
    }).join("")+"</tbody>");
}
function renderTray(message="") {
  const s = samples[selected];
  $("tray").innerHTML = ["A","B"].map(r=>{
    const points = s.wells[r];
    return `<div><button class="secondary" data-reagent="${r}" ${points?"disabled":""}>
      ${bottle(r)}${points?"Applied":"Apply"} anti-${r}</button>
      ${reactionWell(points)}
      <label>Anti-${r} observation<select data-observe="${r}" ${!points||s.submitted?"disabled":""}>
        <option value="">Choose</option><option>Positive</option><option>Negative</option>
      </select></label></div>`;
  }).join("");
  $("tray").querySelectorAll("select").forEach(field=>field.value=s.observations[field.dataset.observe]);
  options("guess",["",...ABO.groups],s.guess);
  for (const option of $("guess").options) {
    if (option.value) option.textContent = bloodType(option.value);
  }
  $("guess").disabled = $("identify").disabled = !s.wells.A || !s.wells.B || s.submitted;
  $("feedback").textContent = message;
  if (s.submitted) {
    const checks = ["A","B"].map(r=>{
      const correct = s.observations[r]===verified(s,r);
      const reason = ABO.reacts(s.group,r) ? "Clusters indicate the "+r+" antigen." :
        "Separate cells indicate no detectable "+r+" antigen.";
      return "Anti-"+r+" · "+(correct?"Correct. ":"Review your observation. ")+reason;
    });
    const identification = s.guess===s.group ? "Correct blood type." : "You predicted "+bloodType(s.guess)+". Use both verified reactions to identify the blood type.";
    $("feedback").textContent = checks.join(" ")+" "+identification;
    $("feedback").insertAdjacentHTML("beforeend",illustration(s.group));
  }
  $("observations").innerHTML = evidenceTable();
  const done = samples.slice(0,5).filter(v=>v.submitted).length;
  $("progress").textContent = done+" of 5 case samples recorded. "+(done===5?"You can now evaluate the suspects.":"Submit all five to evaluate the suspects. Practice is optional.");
  $("conclusion").hidden = $("report").hidden = done!==5;
}
$("sample").onchange = e => { selected = e.target.selectedIndex; renderTray(); };
$("tray").onclick = e => {
  const button = e.target.closest("button");
  if (!button || button.disabled) return;
  const r = button.dataset.reagent, s = samples[selected];
  s.wells[r] = cellPositions(ABO.reacts(s.group,r));
  renderTray("Anti-"+r+" applied. Inspect the cells and record your observation.");
  $("tray").querySelector('[data-observe="'+r+'"]').focus();
};
$("tray").onchange = e => {
  const r = e.target.dataset.observe;
  if (r) samples[selected].observations[r] = e.target.value;
};
$("guess").onchange = () => { samples[selected].guess = $("guess").value; };
$("identify").onclick = () => {
  if (!ABO.submitSample(samples[selected])) {
    $("feedback").textContent = "Choose both reactions and a predicted blood type before submitting.";
    [...$("tray").querySelectorAll("select"),$("guess")].find(field=>!field.value)?.focus();
    return;
  }
  renderTray();
};
$("retry").onclick = () => {
  const s = samples[selected];
  if (Object.keys(s.wells).length && !confirm("Clear this sample’s observations and repeat both tests?")) return;
  samples[selected] = ABO.freshSample(s.group);
  if (selected<5) clearEvaluation();
  renderTray("Same sample ready for testing.");
};
$("restart").onclick = () => {
  const dirty = samples.some(s=>Object.keys(s.wells).length) || [...decisions(),...reportFields].some(field=>field.value);
  if (!dirty || confirm("Generate a new case? This clears all forensic observations, decisions and written responses. Inheritance trials will remain.")) startCase();
};
$("decisions").innerHTML = labels.slice(1,5).map(name =>
  `<div><label>${name}<select required><option value="">Choose</option><option value="yes">Cannot Exclude</option><option value="no">Exclude as Source</option></select></label><small></small></div>`).join("");
$("conclusion").onchange = clearEvaluation;
$("conclusion").onsubmit = e => {
  e.preventDefault();
  const results = ABO.evaluate(samples,decisions().map(field=>field.value));
  if (!results) return;
  const messages = [...$("decisions").querySelectorAll("small")];
  results.forEach(({correct,match},i)=>{
    const group = samples[i+1].group;
    const reason = match ? "Both samples are "+bloodType(group)+". This person cannot be excluded." :
      bloodType(group)+" differs from the window sample ("+bloodType(samples[0].group)+"). Exclude this person as the source.";
    messages[i].textContent = (correct?"Correct. ":"Review this decision. ")+reason;
  });
  const errors = results.filter(x=>!x.correct).length;
  $("verdict").textContent = (errors ? "Review the marked decisions above. " : "All four decisions fit the evidence. ")+
    "Even a single compatible suspect cannot be identified as the source by ABO typing alone. A match cannot establish guilt.";
};

// Print a text snapshot so paragraphs are never clipped by textarea height.
const printSheet = document.createElement("article");
printSheet.id = "casePrint";
document.body.append(printSheet);
function prepareReport() {
  printSheet.replaceChildren();
  if (mode!=="forensic" || $("report").hidden) return;
  function add(tag,text) {
    const node = document.createElement(tag);
    node.textContent = text;
    printSheet.append(node);
  }
  add("strong","SAC Science · SBI3U Genetics · Fictional investigation");
  add("h1","The Genetic Evidence");
  add("p","Case "+caseId);
  printSheet.append($("observations").querySelector("table").cloneNode(true));
  add("h2","Suspect evaluations");
  decisions().forEach((field,i)=>add("p",labels[i+1]+" — "+(field.value ? field.selectedOptions[0].textContent : "No decision recorded")));
  for (const field of reportFields) {
    add("h2",field.parentElement.firstChild.textContent);
    add("p",field.value || "No response recorded");
  }
  document.body.classList.add("printingCase");
}
window.addEventListener("beforeprint",prepareReport);
window.addEventListener("afterprint",()=>document.body.classList.remove("printingCase"));
$("printReport").onclick = () => {
  if (!$("conclusion").reportValidity()) return;
  prepareReport();
  window.print();
};
openSpace();
startCase();
