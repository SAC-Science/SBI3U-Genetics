"use strict";
const $ = id => document.getElementById(id);
const percent = x => Number((100*x).toFixed(2)) + "%";
const typeName = k => k === "mono" ? "Monohybrid" : "Dihybrid";
const sampleTask = ["Sample size and probability",
  "Predict which sample size will give more variable percentages. Keep the parents fixed. Record three trials each at 10 and 1,000 offspring.",
  "Compare the range of observed percentages for one phenotype at each size. How far were they from theory? Why might a larger sample sometimes be further away?"];
const mystery = ["Test-cross challenge",
  "Predict the offspring for each possible unknown crossed with the recessive tester. Give your reasoning, then repeat trials with this same unknown.",
  "Cite observed counts and sample size. Which candidates can you rule out and why? An absent phenotype in a finite sample cannot prove homozygosity. What evidence would change your inference?"];
const tasks = {
  mono: [
    ["Predicting inheritance · Build a Punnett square", "Predict the genotype and flower colour proportions. Build the square below, then run and record a trial.",
     "Which counts differed from your prediction? Explain why a genotype ratio can differ from a phenotype ratio."],
    ["Parental genotypes", "Hold parent A at Pp. Predict how changing B from PP to Pp to pp affects white flowers. Record each cross at the same sample size.",
     "Compare the three genotype distributions. Which parental alleles must a white offspring receive? Support your claim with trial numbers."],
    sampleTask,
    ["Scientific communication", "Predict how close a repeated cross will come to its expected ratio. Record two trials and use the graph to select a comparison.",
     "Write a claim with two measured percentages and a theoretical value. Explain segregation using genotype and phenotype. What limitation should a reader know?"],
    mystery
  ],
  di: [
    ["Predicting gametes", "List possible gametes and their probabilities for both parents. After checking, change one locus to homozygous and repeat.",
     "How did the number of gametes change? Explain using segregation at each locus."],
    ["Building a Punnett square", "Predict how many cells represent each phenotype. Build the square below, starting with RrYy × RrYy. Try other parents after recording a trial.",
     "Which different cells give the same genotype? Use cell probabilities to justify a phenotype prediction."],
    ["Independent assortment", "Predict the four offspring categories for RrYy × rryy. Record two large trials.",
     "Compare the fraction yellow among round seeds with the fraction yellow among wrinkled seeds. How does your evidence fit independent assortment?", "rryy"],
    sampleTask,
    ["Product rule", "For RrYy × RrYy, calculate the separate chances of wrinkled and green. Multiply them to predict both together. Record a large trial.",
     "Compare your product with the square and observed frequency. What assumption allows multiplication?"],
    mystery,
    ["Genetic variation", "Predict which trait combinations will occur when RrYy is crossed with RrYy versus RRYY. Record both trials.",
     "Count distinct genotypes and phenotypes. How does independent assortment produce new combinations? Explain why a rare combination might be missing."]
  ]
};

function illustration(name) {
  const flower = name.includes("flowers");
  const wrinkled = name.startsWith("Wrinkled");
  const fill = flower ? (name.startsWith("Purple") ? "#aa74da" : "#fff")
    : (name.endsWith("green") ? "#8ac869" : "#ffd365");
  const paths = flower ? `
    <path fill="#438265" d="M30 39Q35 50 29 59H25L28 49Q12 53 8 42Q24 41 28 48Z"/>
    <path d="M30 35C-8 21 13 -4 30 9C49 -5 66 23 30 35Z"/>
    <path d="M30 40C-6 38 4 12 30 30C55 12 66 38 30 40Z"/>
    <path d="M20 32Q30 25 40 32Q31 57 20 32Z"/>
    <path stroke="currentColor" fill="none" d="M30 28L22 16M30 28L38 16"/>`
    : wrinkled ? `<path d="M9 32Q2 17 17 15Q24 1 35 10Q52 6 50 23Q60 32 49 39Q49 53 35 49Q22 57 17 46Q1 46 9 32Z"/>
      <path fill="none" d="M17 15Q13 26 24 25T35 10M17 46Q27 45 24 36T41 37T50 23"/>`
    : '<circle cx="30" cy="30" r="23"/><path fill="none" stroke="#fff" stroke-width="4" d="M15 29Q17 17 28 15"/>';
  return `<span class="trait"><svg aria-hidden="true" viewBox="0 0 60 60" fill="${fill}" stroke="#374759" stroke-width="1.6">${paths}</svg>${name}</span>`;
}

// A workspace holds the latest trial and notes for one activity.
// Recorded snapshots are shared across all workspaces.
const spaces = new Map();
let kind = "mono", guided = false, state;
const step = {mono:0, di:0};
const records = [];
function candidates() {
  return Peas[kind].filter(g => Peas.trait(g) === Peas.trait(Peas[kind][0]));
}
function options(id, values, selected) {
  $(id).replaceChildren(...values.map(v => new Option(v,v)));
  $(id).value = selected;
}
function openSpace() {
  const index = step[kind];
  const task = tasks[kind][index];
  const secret = guided && task === mystery;
  const key = kind + (guided ? index : "free");
  const genes = Peas[kind];
  if (!spaces.has(key)) {
    const middle = genes[Math.floor(genes.length/2)];
    spaces.set(key, {
      kind, secret, unlocked:false, ready:!guided, predictions:new Map(), prediction:"", notes:"", guess:"", n:100,
      a:secret ? candidates()[Math.floor(Math.random()*candidates().length)] : middle,
      b:secret ? genes.at(-1) : guided && task[3] || middle,
      builder:guided && index === (kind === "mono" ? 0 : 1),
      mode:guided ? task[0] : "Explore"
    });
  }
  state = spaces.get(key);
  $("guide").hidden = $("analysis").hidden = !guided;
  $("challenge").hidden = !secret;
  $("activity").replaceChildren(...tasks[kind].map(([title],i) => new Option((i+1)+". "+title,i)));
  $("activity").value = index;
  $("prompt").textContent = task[1];
  $("question").textContent = task[2];
  $("prediction").value = state.prediction;
  $("notes").value = state.notes;
  options("guess", ["",...candidates()], state.guess);
  options("evidence",Object.keys(Peas.phenotypes(Peas.cross(state.a,state.b).expected)),state.evidence || "");
  $("count").value = state.count || "";
  $("feedback").textContent = state.feedback || "";
  $("size").value = state.n;
  $("key").textContent = kind === "mono"
    ? "Flower colour · P (purple) is dominant to p (white)."
    : "Seed shape · R (round) is dominant to r (wrinkled). Seed colour · Y (yellow) is dominant to y (green). The genes assort independently in this model.";
  $("a").disabled = $("b").disabled = secret;
  options("b",genes,state.b);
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
      `<td>${g}${illustration(Peas.trait(g))}<small>${percent(weight)}</small></td>`).join("") + "</tr>").join("") + "</tbody>");
}

function buildSquare(model) {
  const field = (id,label) => `<input data-answer="${id}" aria-label="${label}" aria-describedby="mark-${id}"
    autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12"><small id="mark-${id}"></small>`;
  const top = model.cols.map((_,j) => `<th scope="col">B${j+1}${field("b"+j,"Parent B gamete "+(j+1))}</th>`);
  const rows = model.rows.map((_,i) => `<tr><th scope="row">A${i+1}${field("a"+i,"Parent A gamete "+(i+1))}</th>` +
    model.cols.map((_,j) => `<td>${field("g"+i+j,`Offspring A${i+1} by B${j+1}`)}</td>`).join("") + "</tr>");
  $("square").innerHTML = "<h3>Build your Punnett square</h3>" +
    scrollTable("Enter each distinct gamete once per parent in any order. Combine the row and column alleles in each cell. Uppercase and lowercase matter.",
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
    const result = Peas.grade(model,state.draft);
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
// Blind trials omit all information that would disclose the hidden genotype.
function outcomes(t) {
  const blind = t.owner.secret && !t.owner.unlocked;
  const rows = [];
  for (const group of blind ? ["Phenotype"] : ["Phenotype","Genotype"]) {
    const project = values => group === "Phenotype" ? Peas.phenotypes(values) : values;
    const counts = t.counts && project(t.counts);
    for (const [name,p] of Object.entries(project(t.model.expected))) {
      const count = counts?.[name];
      rows.push({group,name,expected:blind ? null : p,count,observed:counts ? count/t.n : null});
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
  const blind = s.secret && !s.unlocked;
  const show = s.ready && !blind;
  const model = Peas.cross(s.a,s.b);
  options("a",blind ? ["Unknown"] : Peas[kind],blind ? "Unknown" : s.a);
  for (const [id,g,list] of [["pa",s.a,model.rows],["pb",s.b,model.cols]]) {
    $(id).innerHTML = illustration(Peas.trait(g)) + (show ? "<p>Gametes · " +
      list.map(([x,p]) => x+" "+percent(p)).join(" · ") + "</p>" : "");
  }
  $("gate").hidden = !guided;
  $("reveal").hidden = s.ready || !!s.draft;
  $("reveal").textContent = blind ? "Begin test cross" : s.builder ? "Build Punnett square" : "Reveal Punnett square";
  $("prediction").readOnly = s.ready || !!s.draft;
  $("prediction").setCustomValidity("");
  $("square").innerHTML = show ? square(model,s.order) : blind ?
    '<p class="info">Possible genotypes of A: ' + candidates().join(", ") +
    '. Only observed phenotypes are available until you submit an inference. This also applies to the log and CSV.</p>' : "";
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
  $("check").disabled = s.unlocked || !s.trial;
  for (const id of ["guess","count","evidence"]) $(id).disabled = s.unlocked;
  logTrials();
}

function trialRow(t,i) {
  const s = t.owner;
  return [i+1,typeName(s.kind),s.mode,s.secret && !s.unlocked ? "Unknown" : t.model.a,t.model.b,t.n];
}
const headings = ["Trial","Cross","Activity","Parent A","Parent B","Sample size"];
function logTrials() {
  $("download").disabled = $("clear").disabled = !records.length;
  $("log").innerHTML = records.length ? scrollTable("Recorded trials · Expand a row for frequencies and graphs",
    "<thead><tr>"+headings.concat("Data").map(h => '<th scope="col">'+h+'</th>').join("")+"</tr></thead><tbody>"+
    records.map((t,i) => "<tr>"+trialRow(t,i).map(v => "<td>"+v+"</td>").join("")+
      `<td><button class="secondary" data-view="${i}" aria-expanded="false">View trial ${i+1}</button></td></tr>
       <tr hidden><td colspan="7"></td></tr>`).join("")+"</tbody>") : "No recorded trials yet.";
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
  const lines = [headings.concat("Group","Outcome","Expected %","Observed count","Observed %")];
  const number = p => p == null ? "" : Number((100*p).toFixed(2));
  records.forEach((t,i) => outcomes(t).forEach(x => lines.push(trialRow(t,i).concat(
    x.group,x.name,number(x.expected),x.count,number(x.observed)))));
  return lines.map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(",")).join("\r\n");
}
$("download").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv()], {type:"text/csv;charset=utf-8"}));
  link.download = "pea-trials.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
$("clear").onclick = () => {
  if (confirm("Clear all recorded trials across both cross types? Current results and notes will remain.")) {
    records.length = 0;
    render("Trial log cleared.");
  }
};

document.querySelectorAll('input[type=radio]').forEach(input => input.onchange = () => {
  if (input.name === "cross") kind = input.value;
  else guided = input.value === "guided";
  openSpace();
});
$("activity").onchange = e => { step[kind] = Number(e.target.value); openSpace(); };
for (const id of ["a","b"]) $(id).onchange = () => {
  state.predictions.set(state.a+state.b,state.prediction);
  state[id] = $(id).value;
  state.trial = null;
  state.ready = !guided;
  state.draft = state.order = null;
  state.prediction = $("prediction").value = state.predictions.get(state.a+state.b) || "";
  render("Parents changed. Recorded trials remain in the log.");
};
options("size",Peas.sizes,100);
$("size").onchange = () => { state.n = Number($("size").value); };
for (const id of ["prediction","notes","guess","count","evidence"]) $(id).oninput = () => {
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
  const model = Peas.cross(state.a,state.b);
  const n = state.n;
  const preview = [];
  const counts = Peas.sample(model,n,(g,i) => {
    if (i < previewLimit) preview.push(Peas.trait(g));
  });
  state.trial = {owner:state,model,n,counts,preview};
  if (state.secret && !state.unlocked) {
    state.count = $("count").value = "";
    $("feedback").textContent = "";
  }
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
$("check").onclick = () => {
  const observed = Peas.phenotypes(state.trial.counts);
  if (!state.count || Number(state.count) !== observed[state.evidence]) {
    $("feedback").textContent = "Choose a phenotype and enter its count from the latest trial. Use the Count column, not the percentage.";
    return;
  }
  if (!state.guess || !state.notes.trim()) {
    $("feedback").textContent = "Select a genotype and explain your inference using the observed counts.";
    return;
  }
  state.unlocked = true;
  state.feedback = "Evidence at submission: "+state.count+" of "+state.trial.n+" ("+state.evidence+"). Your inference: "+state.guess+". The simulated parent was "+state.a+
    ". Compare the revealed square with your evidence. Even an all-dominant sample can arise by chance from a heterozygote.";
  $("feedback").textContent = state.feedback;
  render();
};
openSpace();
