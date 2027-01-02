// Fixed visual examples only. No live fly records, crosses or prediction data.
export const traits={
  eyes:["Eye colour","head",["Red","White","Sepia"],["Scarlet facets","Nearly unpigmented facets","Dark chestnut facets"]],
  wings:["Wings","wing",["Normal","Vestigial","Curly"],["Long flat blades","Short wing remnants","Tips roll upward"]],
  body:["Body colour","abdomen",["Tan","Yellow","Ebony","Brown (combined)"],["Golden beige","Pale gold with faint markings","Deep charcoal","Medium chestnut with subdued bands"]],
  bristles:["Bristles","thorax",["Normal","Singed","Forked"],["Gently curved shafts","Kinked and twisted shafts","Short shafts with split tips"]]
};
export const specimen=(sex,changes={})=>({sex,phenotype:{eyes:"red",wings:"normal",body:"tan",bristles:"normal",...changes}});
// The renderer uses an internal key for this combined appearance.
export const appearance=name=>name==="Brown (combined)"?"brown double mutant":name.toLowerCase();
export const cycle=[
  ["Egg","Day 0–1","An embryo develops inside each tiny egg on the food surface. Hatching releases a larva."],
  ["Larva","Days 1–5","The pale, worm-like larva feeds and grows. It moults as it develops."],
  ["Pupa","Days 5–9","The larva forms a case. Inside, metamorphosis reorganizes the body into the adult form."],
  ["Adult","Around day 9","A winged adult emerges. Check its individual emergence time before selecting it to breed."]
];
const question=(prompt,options,answer,why)=>({prompt,options,answer,why});
const sequence=(prompt,order,why)=>({prompt,order,why});
function sexItem(sex,changes){
  return {...question("Which sex best fits this specimen?",["Female","Male"],sex==="male"?1:0,
    sex==="male"?"The row of stout foreleg teeth and rounded abdomen support identification as male.":"The pointed abdomen and absence of a sex comb on the visible foreleg support identification as female."),
    fly:specimen(sex,changes),views:["dorsal","foreleg"]};
}
function traitItem(key,i){
  const [name,view,options,cues]=traits[key];
  return {...question("Which label fits the "+name.toLowerCase()+" shown?",options,i,
    cues[i]+" distinguish this example. Compare the same structure in the wild-type reference."),
    fly:specimen("female",{[key]:appearance(options[i])}),views:[view]};
}
export const practice={
  order:[sequence("Beginning with fertilization, put the four stages in order.",cycle.map(s=>s[0]),"An embryo hatches into a feeding larva. Metamorphosis inside the pupal case comes before adult emergence.")],
  identify:[sexItem("female",{body:"ebony"}),sexItem("male",{body:"yellow"}),sexItem("male",{wings:"vestigial"}),sexItem("female",{eyes:"sepia"})],
  recognize:[traitItem("eyes",2),traitItem("wings",1),traitItem("body",2),traitItem("bristles",1),traitItem("bristles",2)],
  procedure:[
    question("A pair has been together for two virtual days. The vial still says “Ready to mate”. What was missed?",["Removing the parents","Selecting Establish cross","Waiting for a pupa"],1,"Sharing a vial does not initiate a simulated mating. Only an established cross starts development."),
    question("A student chooses a mature female from an earlier mating. What threatens the experiment?",["Her size may change","The vial number will change","Stored sperm could make paternity uncertain"],2,"An earlier mating can affect later offspring. The virtual laboratory prevents reuse of mated females."),
    question("Parents are still present just before emergence. What should you do?",["Remove both parents","Add a second pair","Wait until all offspring are adults"],0,"Separating generations helps prevent parent counting errors and unintended mating.")
  ],
  pedigree:[
    question("V8 and V9 each received a different starting pair. How should you label the first offspring in each?",["F₈ and F₉","Both F₁","F₁ and F₂"],1,"A vial ID tracks location. Each starting pair begins a separate family history."),
    question("An F₁ adult is paired with a member of its original parental line. What relationship is certain?",["Sibling intercross","Reciprocal cross","Backcross"],2,"Returning to a parental line defines a backcross. You need more evidence to call it a test cross.")
  ],
  audit:[
    question("In the notebook example, how many adults contribute to the eye and wing frequencies?",["20 eyes, 20 wings","14 eyes, 12 wings","12 eyes, 12 wings"],1,"All 14 recorded adults have eye observations. Two lack scorable wings, so only 12 contribute to the wing calculation."),
    question("A student records only the first large adults to emerge. What should change?",["Sample across the cohort as development finishes","Increase the number of early large adults","Count developing flies as adults"],0,"Selection by size and emergence time can bias the sample even if you increase its size."),
    question("The tally differs from a prediction. What is a sound response?",["Omit unusual flies","Change the prediction and call it original","Check IDs and observations, then report discrepancies"],2,"Correct documented errors. Preserve unexpected evidence and consider sampling variation or other explanations.")
  ],
  readiness:[
    question("Why can fruit flies help you study several generations in a term?",["They have only one chromosome","They develop quickly and produce many offspring","All adults look identical"],1,"Rapid development and large cohorts allow repeated observations over a short time."),
    question("How many chromosomes are in a typical diploid fruit fly body cell?",["Four","Sixteen","Eight"],2,"Four pairs contain eight chromosomes. Morgan’s research connected inheritance with chromosomes."),
    sequence("Starting at egg laying, sequence the developmental stages.",["Egg","Larva","Pupa","Adult"],"The larva feeds before entering the pupal stage. The adult then emerges."),
    question("An adult emerged at 09:00 on day 9. When does it first meet the virtual age requirement?",["09:00 on day 10","Immediately","At midnight at the start of day 10"],0,"The laboratory measures 24 hours from that individual’s emergence, not from a shared calendar date."),
    sexItem("male",{body:"ebony",eyes:"white"}),
    sexItem("female",{body:"yellow",wings:"curly"}),
    traitItem("wings",2),
    traitItem("eyes",1),
    question("Two traits affect the same structure and you cannot interpret the bristles. What should you record?",["Normal bristles","Cannot score for bristles, with other visible traits recorded","Discard the specimen"],1,"Uncertainty belongs to the observation. The specimen still provides other evidence."),
    sequence("Sequence a controlled cross, starting with isolated parents.",["Confirm maturity and female virginity","Transfer the pair","Establish cross","Remove parents before emergence","Classify adult offspring"],"Confirm eligibility first. Establish the cross manually and keep parents out of the emerging cohort."),
    question("The first vial pairs an A female with a B male. Which second pairing is reciprocal?",["A female × A male","A female × B male","B female × A male"],2,"A reciprocal design reverses the sex associated with each line."),
    question("Two F₂ siblings from V6 become the parents in V12. What is their offspring generation?",["F₃","F₁₂","F₂"],0,"The sibling cross advances this family by one generation. The number on the vial does not determine ancestry."),
    question("V3 has 24 adults. Six are unclassified. Three of the remaining flies have unscorable wings. Five have the wing appearance of interest. Which observed frequency should you report?",["5/24","5/15","5/18"],1,"Subtract six unclassified adults and three unscorable wings. Report the 15 scored adults and explain both exclusions."),
    question("Specimen 42 moves from V1 to V5 after being recorded. How should its original observation be handled?",["Add a new V5 offspring record","Delete the V1 record","Keep one V1 record and note the transfer"],2,"Location can change. Count each individual once in its original cohort and revise that entry only when warranted.")
  ]
};
