"use strict";
const $ = id => document.getElementById(id);
const percent = x => Number((100*x).toFixed(2)) + "%";
const typeName = k => ({flower:"Incomplete dominance",coat:"Codominance",complete:"Complete dominance"})[k];
const tasks = [
  ["Predicting incomplete dominance",
    "Predict red × white, pink × pink and pink × white snapdragons in turn. Change the parents below and record each cross.",
    "Compare your observations with your predictions. Which colours reappear when two pink plants reproduce? What does this imply about the alleles?"],
  ["Constructing Punnett squares",
    "Predict the possible offspring. Then enter each parent’s distinct gametes and combine them in the square. Try another cross after recording a trial.",
    "Which cells give the same genotype? Explain how the gamete probabilities account for the recorded frequencies."],
  ["Investigating codominance",
    "Predict the coat of offspring from red × white cattle. Record a trial. Then cross two roan cattle and record their offspring.",
    "Compare the individual hairs with the colour of a pink snapdragon. How do the observations support different explanations of heterozygous expression?"],
  ["Experimental probability",
    "Use two heterozygotes. Predict how sample size affects the spread of percentages. Record three trials of 10 and three of 1,000 without changing the parents.",
    "Calculate the range of observed heterozygote percentages at each size. Compare with theory. Why could one large trial still depart from its prediction?"],
  ["Comparing inheritance patterns","Start with two heterozygotes, then change one parent. Compare each pair of genotype and phenotype ratios."],
  ["Identifying an unknown pattern","Use both breeding counts and heterozygote observations to infer the best model. Explain what a finite sample leaves uncertain."],
  ["Evaluating misconceptions","Review the trial log and your completed squares. Decide whether each claim fits the evidence."]
];

// Original schematic flower spikes and magnified coat samples.
// Use a deterministic weave of individual hairs, independent of trial randomness.
function coat(name) {
  const strokes = ["","","",""];
  for (let row=0; row<10; row++) for (let col=0; col<15; col++) {
    const x=4+col*4+(row%2)*2, y=4+row*5;
    const pale = name === "White coat" || (name === "Roan coat" && (row*7+col*3+col*row)%11 < 5);
    const shade = (row + 2*col) % 3 === 0 ? 1 : 0;
    strokes[(pale ? 2 : 0)+shade] += `M${x} ${y}q-2 4 1 10`;
  }
  return `<rect x="1" y="1" width="66" height="60" rx="5" fill="${name === "White coat" ? "#c7c3b6" : "#76321c"}" stroke="#514336"/>
    <g stroke-width="2.6" stroke-linecap="round" fill="none">
      ${["#98371b","#c25831","#fffdf4","#e6e1d4"].map((colour,i) =>
        `<path stroke="${colour}" d="${strokes[i]}"/>`).join("")}
    </g>`;
}
function flower(name) {
  const colour = name.startsWith("Red") ? "#cd2739" : name.startsWith("Pink") ? "#f49aad" : "white";
  const blooms = [[32,13,-1],[36,22,1],[30,28,-1],[36,36,1],[30,43,-1]];
  return `<g stroke="#34634b" fill="#51865e"><path d="M33 61V8h2v53M33 56Q16 57 13 48Q26 47 33 56M35 55Q55 52 57 43Q43 45 35 55"/><ellipse cx="34" cy="7" rx="3" ry="5"/></g>
    ${blooms.map(([x,y,d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)" fill="${colour}" stroke="#723949" stroke-width="1">
      <path d="M0 0Q8 0 11 -6C15 -17 20 -10 20 -9C29 -12 26 0 19 2L9 5Z"/>
      <path d="M4 2Q13 -2 18 -1C28 -2 24 7 19 6Q15 11 4 2Z"/>
      <path d="M14 0l5 -1" stroke="#fbc651" stroke-width="2"/></g>`).join("")}`;
}
// A single, face-on fictional bloom distinguishes this model from snapdragon spikes.
function hypotheticalFlower(name) {
  const petals = Array.from({length:8}, (_,i) =>
    `<ellipse transform="rotate(${45*i} 34 32)" cx="34" cy="15" rx="7" ry="13"/>`);
  return `<g fill="${name === "Red" ? "#cc263b" : "#ffffff"}" stroke="#663548" stroke-width="1.5">
    ${petals.join("")}
    <circle cx="34" cy="32" r="9" fill="#ffca48"/>
  </g>`;
}
function illustration(name, pattern) {
  const art = pattern === "complete" ? hypotheticalFlower(name) :
    name.endsWith("coat") ? coat(name) : flower(name);
  return `<span class="trait"><svg aria-hidden="true" viewBox="0 0 68 64">${art}</svg>${name}</span>`;
}

const spaces = new Map(), records = [];
let kind = "flower", mode = "explore", guided = false, step = 0, state;
function options(id, values, selected) {
  $(id).replaceChildren(...values.map(v => new Option(v,v)));
  $(id).value = selected;
}
$("activity").replaceChildren(...tasks.map(([title],i) => new Option((i+1)+". "+title,i)));
function openSpace() {
  guided = mode === "guided";
  const activity = guided ? step : -1;
  const comparison = mode === "compare" || activity === 4;
  $("guide").hidden = !guided;
  $("compare").hidden = !comparison;
  $("cases").hidden = activity !== 5;
  $("claims").hidden = activity !== 6;
  $("lab").hidden = comparison || activity >= 5;
  $("analysis").hidden = !guided || activity >= 4;
  $("results").hidden = true;
  $("patterns").hidden = comparison || activity >= 5;
  $("activity").value = step;
  $("prompt").textContent = tasks[step][1];
  if (comparison) return compare();
  if (activity >= 5) return;
  const key = kind+activity;
  const target = activity === 0 || activity === 2;
  if (!spaces.has(key)) spaces.set(key,{
    kind, mode:guided ? tasks[step][0] : "Explore", ready:!guided, builder:activity === 1,
    a:Colour.genes[target ? 0 : 1], b:Colour.genes[target ? 2 : 1], n:100,
    predictions:new Map(), prediction:"", notes:""
  });
  state = spaces.get(key);
  $("question").textContent = tasks[step][2] || "";
  $("prediction").value = state.prediction;
  $("notes").value = state.notes;
  $("size").value = state.n;
  $("context").textContent = kind === "flower" ? "Snapdragon flower colour" : "Cattle coat colour";
  $("key").textContent = "Cᴿ represents the red allele and Cᵂ the white allele. " +
    (kind === "coat" ? "The diagrams show magnified samples of coat hairs. Real cattle coat colour is more complex." : "Each illustration represents one flowering plant.");
  options("b",Colour.genes,state.b);
  render();
}

function scrollTable(label, body) {
  return `<div class="scroll" role="region" aria-label="${label}" tabindex="0"><table><caption>${label}</caption>${body}</table></div>`;
}

function square(model, order, pattern = kind) {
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
      `<td>${g}${illustration(Colour.trait(g,pattern),pattern)}<small>${percent(weight)}</small></td>`).join("") + "</tr>").join("") + "</tbody>");
}

function buildSquare(model) {
  const field = (id,label) => `<input data-answer="${id}" aria-label="${label}" aria-describedby="mark-${id}"
    autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12"><small id="mark-${id}"></small>`;
  const top = model.cols.map((_,j) => `<th scope="col">B${j+1}${field("b"+j,"Parent B gamete "+(j+1))}</th>`);
  const rows = model.rows.map((_,i) => `<tr><th scope="row">A${i+1}${field("a"+i,"Parent A gamete "+(i+1))}</th>` +
    model.cols.map((_,j) => `<td>${field("g"+i+j,`Offspring A${i+1} by B${j+1}`)}</td>`).join("") + "</tr>");
  $("square").innerHTML = "<h3>Build your Punnett square</h3>" +
    scrollTable("Type CR or CW for a gamete and two allele codes together for a genotype. Enter each distinct gamete once per parent in any order. Combine the row and column alleles in each cell. Superscripts and either allele order are accepted.",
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
      const normal = Colour.normalize(input.value);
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
    const result = Colour.grade(model,state.draft);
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
    const project = values => group === "Phenotype" ? Colour.phenotypes(values,t.owner.kind) : values;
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
  const model = Colour.cross(s.a,s.b);
  options("a",Colour.genes,s.a);
  for (const [id,g,list] of [["pa",s.a,model.rows],["pb",s.b,model.cols]]) {
    $(id).innerHTML = (show ? illustration(Colour.trait(g,kind)) : "") + (show ? "<p>Gametes · " +
      list.map(([x,p]) => x+" "+percent(p)).join(" · ") + "</p>" : "");
  }
  $("gate").hidden = !guided;
  $("reveal").hidden = s.ready || !!s.draft;
  $("reveal").textContent = s.builder ? "Build Punnett square" : "Reveal Punnett square";
  $("prediction").readOnly = s.ready || !!s.draft;
  $("prediction").setCustomValidity("");
  $("square").innerHTML = show ? square(model,s.order) + explanation(kind) : "";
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
  return [i+1,typeName(s.kind),s.mode,t.model.a,t.model.b,t.n];
}
const headings = ["Trial","Inheritance pattern","Activity","Parent A","Parent B","Sample size"];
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
  link.href = URL.createObjectURL(new Blob(["\uFEFF",csv()], {type:"text/csv;charset=utf-8"}));
  link.download = "colour-trials.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
$("clear").onclick = () => {
  if (confirm("Clear all recorded trials across both inheritance patterns? Current results and notes will remain.")) {
    records.length = 0;
    render("Trial log cleared.");
  }
};

document.querySelectorAll('input[type=radio]').forEach(input => input.onchange = () => {
  if (input.name === "cross") {
    kind = input.value;
    if (guided && (step === 0 || step === 2)) step = kind === "flower" ? 0 : 2;
  } else {
    mode = input.value;
    if (mode === "guided" && (step === 0 || step === 2)) step = kind === "flower" ? 0 : 2;
  }
  syncActivity();
});
function syncActivity() {
  if (mode === "guided" && (step === 0 || step === 2)) {
    kind = step === 0 ? "flower" : "coat";
    document.querySelector('input[value="'+kind+'"]').checked = true;
  }
  openSpace();
}
$("activity").onchange = e => { step = Number(e.target.value); syncActivity(); };
for (const id of ["a","b"]) $(id).onchange = () => {
  state.predictions.set(state.a+state.b,state.prediction);
  state[id] = $(id).value;
  state.trial = null;
  state.ready = !guided;
  state.draft = state.order = null;
  state.prediction = $("prediction").value = state.predictions.get(state.a+state.b) || "";
  render("Parents changed. Recorded trials remain in the log.");
};
options("size",Colour.sizes,100);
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
  const model = Colour.cross(state.a,state.b);
  const n = state.n;
  const preview = [];
  const counts = Colour.sample(model,n,(g,i) => {
    if (i < previewLimit) preview.push(Colour.trait(g,kind));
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

function explanation(pattern) {
  const text = {
    complete:"In this hypothetical flower-colour model, Cᴿ is completely dominant over Cᵂ. Both CᴿCᴿ and CᴿCᵂ produce red flowers.",
    flower:"Pink is intermediate between red and white. The alleles remain distinct. They separate into gametes, so red and white can reappear in the next generation.",
    coat:"Both alleles are expressed in a roan coat. Look for separate red and white hairs together. Each hair retains its own colour."
  };
  return '<p class="info">'+text[pattern]+'</p>';
}

// Ratios follow the displayed category order and include zero outcomes.
function distribution(title,values) {
  return "<h3>"+title+"</h3><p>"+Object.entries(values).map(([name,p]) =>
    name+" · "+percent(p)).join("<br>")+"</p><strong>Expected ratio "+Colour.ratio(values)+"</strong>";
}
for (const id of ["left","right"]) {
  options(id,Colour.genes,Colour.genes[1]);
  $(id).onchange = compare;
}
const comparisonNotes = new Map();
function pairKey() { return $("left").value+$("right").value; }
$("comparePrediction").oninput = () => {
  $("comparePrediction").setCustomValidity("");
  comparisonNotes.set(pairKey(),$("comparePrediction").value);
};
$("showComparison").onclick = () => {
  if (!$("comparePrediction").value.trim()) {
    $("comparePrediction").setCustomValidity("Make a prediction before comparing.");
    return $("comparePrediction").reportValidity();
  }
  compare(true);
};
function compare(reveal = false) {
  $("comparePrediction").value = comparisonNotes.get(pairKey()) || "";
  $("comparePrediction").setCustomValidity("");
  $("compareGate").hidden = !guided || reveal === true;
  $("models").innerHTML = "";
  if (!$("compareGate").hidden) return;
  const model = Colour.cross($("left").value,$("right").value);
  $("models").innerHTML = ["complete","flower","coat"].map(pattern =>
    '<article><h3>'+typeName(pattern)+'</h3>'+square(model,null,pattern)+
    distribution("Genotypes",model.expected)+"<hr>"+
    distribution("Phenotypes",Colour.phenotypes(model.expected,pattern))+
    explanation(pattern)+"</article>").join("");
}

// These fictional data are fixed so students can discuss the same evidence.
const cases = [
  ["Ember finch","23 red, 51 rose, 26 white","Every heterozygous feather is uniformly rose, intermediate in pigment intensity.","flower"],
  ["Frost hare","23 red, 51 mixed, 26 white","Magnification reveals distinct red and white hairs throughout each heterozygous animal’s coat.","coat"],
  ["Ruby bell","78 red, 22 white","The heterozygous petals look as red as those of the red parent.","complete"]
];
const claims = [
  "Alleles permanently blend during incomplete dominance.",
  "Codominance produces a single intermediate phenotype.",
  "Non-Mendelian inheritance always violates Mendel’s law of segregation.",
  "A 1:2:1 phenotypic ratio alone distinguishes incomplete dominance from codominance."
];
function questions(id,items) {
  const form = $(id+"Form");
  const identify = id === "case";
  form.innerHTML = items.map((item,i) => {
    const choices = identify ? ["complete","flower","coat"] : ["Supported","Unsupported"];
    return `<fieldset><legend>${i+1}. ${identify ? item[0] : item}</legend>
      ${identify ? '<p>'+item[1]+'</p><details><summary>Inspect the heterozygote</summary><p>'+item[2]+'</p></details>' : ""}
      <label>${identify ? "Best explanation" : "Judgement"}<select required><option value="">Choose</option>
      ${choices.map(x => '<option value="'+x+'">'+(identify ? typeName(x) : x)+'</option>').join("")}</select></label>
      <label>${identify ? "Cite a count and a visible feature. What uncertainty remains?" : "Justify your decision with biological evidence."}
      <textarea required rows="2"></textarea></label><p class="response"></p></fieldset>`;
  }).join("")+'<button>Review explanations</button>';
  form.oninput = e => {
    e.target.setCustomValidity("");
    e.target.closest("fieldset").querySelector(".response").textContent = "";
    $(id+"Feedback").textContent = "";
  };
  form.onsubmit = e => {
    e.preventDefault();
    const fields = [...form.querySelectorAll("fieldset")];
    for (const field of fields) {
      const note = field.querySelector("textarea");
      if (!note.value.trim()) {
        note.setCustomValidity("Include your reasoning.");
        return note.reportValidity();
      }
    }
    fields.forEach((field,i) => {
      const choice = field.querySelector("select").value;
      const fits = identify ? choice === cases[i][3] : choice === "Unsupported";
      field.querySelector(".response").textContent = fits ? "Your selection fits the model. Discuss your reasoning with a partner." :
        identify ? "Reconsider the appearance of the heterozygote. Could the same counts fit another model?" :
        "Try to find a counterexample in Comparison. What happens to each allele during gamete formation?";
    });
    $(id+"Feedback").textContent = "Review the feedback beside each response. Only selections are checked automatically. Finite samples can support a model without proving it.";
  };
}
questions("case",cases);
questions("claim",claims);
openSpace();
