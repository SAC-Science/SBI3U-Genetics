"use strict";
// Canonical order: two homozygous extremes around the heterozygote,
// then the two hemizygotes. The first allele is dominant in every example.
const XLink = (() => {
  const examples = [
    {name:"Red–green colour vision deficiency", symbols:["N","n"], supers:["ᴺ","ⁿ"]},
    {name:"Hemophilia A", symbols:["H","h"], supers:["ᴴ","ʰ"]},
    {name:"Drosophila eye colour", symbols:["w+","w"], supers:["ʷ⁺","ʷ"], fly:true},
    {name:"Conceptual X-linked dominant trait", symbols:["D","d"], supers:["ᴰ","ᵈ"], dominant:true}
  ];
  const sizes = [10,100,1000,10000];
  const pairs = [[0,0],[0,1],[1,1],[0,2],[1,2]];
  // Keep the Z-linked example exclusive to the counsellor activity.
  const pigeon={name:"Pigeon plumage dilution", symbols:["D","d"], supers:["ᴰ","ᵈ"]};
  const bird=i=>i===examples.length;
  const example=i=>bird(i)?pigeon:examples[i];
  const sex=(i,g)=>(g>=3)===bird(i)?"Female":"Male";
  function label(i,a) {
    if (a===2) return bird(i)?"W":"Y";
    return (bird(i)?"Z":"X")+example(i).supers[a];
  }
  const genotype = (i,g) => pairs[g].map(a=>label(i,a)).join("");
  function affected(i,g) {
    return example(i).dominant ? [0,1,3].includes(g) : [2,4].includes(g);
  }
  function phenotype(i,g) {
    const carrier = !example(i).dominant && g===1;
    if (bird(i)) return affected(i,g)?"Dilute":carrier?"Non-dilute carrier":"Non-dilute";
    if (example(i).fly) return affected(i,g) ? "White-eyed" : carrier ? "Red-eyed carrier" : "Red-eyed";
    return affected(i,g) ? "Affected" : carrier ? "Unaffected carrier" : "Unaffected";
  }
  function gametes(g) {
    const [a,b] = pairs[g];
    return a===b ? [[a,1]] : [[a,.5],[b,.5]];
  }
  function combine(a,b) {
    return a===2 ? 3+b : b===2 ? 3+a : a+b;
  }
  function cross(f,m,i=0) {
    const [paired,single]=bird(i)?[m,f]:[f,m];
    if (![0,1,2].includes(paired) || ![3,4].includes(single)) throw RangeError("Invalid parental genotypes");
    const rows=gametes(f), cols=gametes(m), expected=Array(5).fill(0);
    const cells=rows.map(([a,p])=>cols.map(([b,q])=>{
      const g=combine(a,b);
      expected[g]+=p*q;
      return {g,p:p*q};
    }));
    return {f,m,rows,cols,cells,expected};
  }
  // Caller supplies a random source. Draw one copy from each parent per trial member.
  function sample(model,n,random) {
    if (!sizes.includes(n)) throw RangeError("Invalid sample size");
    const counts=Array(5).fill(0);
    for (let k=0;k<n;k++) {
      const a=pairs[model.f][Math.floor(2*random())];
      const b=pairs[model.m][Math.floor(2*random())];
      counts[combine(a,b)]++;
    }
    return counts;
  }
  const sum = xs => xs.reduce((a,b)=>a+b,0);
  const fraction = (n,d) => d ? n/d : null;
  // Accept counts or exact weights. Never divide a subgroup count by an assumed half.
  function summary(i,values) {
    const total=sum(values);
    const bySex=(list,name)=>sum(list.filter((_,g)=>sex(i,g)===name));
    const female=bySex(values,"Female"), male=bySex(values,"Male");
    const hits=values.map((n,g)=>affected(i,g)?n:0);
    const girls=bySex(hits,"Female"), boys=bySex(hits,"Male");
    const rows=[];
    function add(base,key,n,d) {
      rows.push({base,key,n,d,p:fraction(n,d)});
    }
    add("all","trait",girls+boys,total);
    add("all","males",boys,total);
    add("all","females",girls,total);
    if (!example(i).dominant) add("all","carriers",values[1],total);
    add("male","trait",boys,male);
    add("female","trait",girls,female);
    if (bird(i)) add("male","carriers",values[1],male);
    else if (!example(i).dominant) add("female","carriers",values[1],female);
    return rows;
  }
  function ratio(values) {
    const unit=Math.min(...values.filter(Boolean));
    return values.map(v=>v/unit).join(":");
  }
  // Format only allele glyphs. Never reorder, infer or repair student genotypes.
  // Prefix lengths also map a selection across removal of optional caret notation.
  function format(text) {
    const glyphs={N:"ᴺ",n:"ⁿ",H:"ᴴ",h:"ʰ",D:"ᴰ",d:"ᵈ",w:"ʷ"};
    return text.replace(/Z\^?([Dd])/g,(_,a)=>"Z"+glyphs[a]).replace(/X\^?([NnHhDdw])/g,(_,a)=>"X"+glyphs[a]).replace(/Xʷ\+/g,"Xʷ⁺");
  }
  function percentage(text) {
    const raw=text.trim();
    if (!/^(?:\d+\.?\d*|\.\d+)\s*%?$/.test(raw)) return null;
    const n=Number(raw.replace(/%$/,""));
    return n<=100 ? n : null;
  }
  // Consume complete chromosome tokens, preserving the case of each allele.
  function parse(i,text) {
    let raw=format(text.trim().replace(/\s+/g,""));
    const tokens=[0,1].map(a=>[label(i,a),a]);
    tokens.push([label(i,2),2]);
    tokens.sort((a,b)=>b[0].length-a[0].length);
    const result=[];
    while(raw) {
      const token=tokens.find(([t])=>raw.startsWith(t));
      if (!token || result.length===2) return [];
      result.push(token[1]);
      raw=raw.slice(token[0].length);
    }
    return result.sort();
  }
  function grade(i,model,answers) {
    const marks={};
    function axis(list,prefix) {
      const used=new Set();
      return list.map((entry,k)=>{
        const id=prefix+k, value=parse(i,answers[id]||"");
        const j=list.findIndex(([a])=>value.length===1 && a===value[0]);
        marks[id]=j<0 ? "Enter one chromosome this parent carries." :
          used.has(j) ? "Duplicate. Use each distinct gamete once." : "Correct";
        used.add(j);
        return marks[id]==="Correct"?j:-1;
      });
    }
    const rows=axis(model.rows,"r"),cols=axis(model.cols,"c");
    rows.forEach((r,x)=>cols.forEach((c,y)=>{
      const id="g"+x+y;
      const v=parse(i,answers[id]||"");
      marks[id]=r<0||c<0 ? "Check both gametes first." :
        v.length!==2 ? "Enter two chromosomes. Check allele case." :
        v.join()===pairs[model.cells[r][c].g].join() ? "Correct" :
        bird(i) ? "Combine the egg’s Z or W with the sperm’s Z. Check each allele." :
        v.includes(2)!==(model.cols[c][0]===2) ? "Check whether the sperm contributes X or Y." :
        "Combine the X allele in this row with the chromosome above.";
    }));
    return {marks,rows,cols,ok:Object.values(marks).every(v=>v==="Correct")};
  }
  // Each required task is distinct, even when two generations use the same cross.
  const cases=[
    {name:"The Carrier",i:0,story:"A fictional female is an unaffected carrier of red–green colour vision deficiency. The male is unaffected. Predict which offspring could express the trait.",
      parts:[{title:"Carrier female × unaffected male",f:1,m:3,
        question:"How does the percentage of affected males among all offspring differ from the percentage affected among males? Explain the two denominators.",
        hint:"A carrier has two different X alleles. Check the male’s single X."}]},
    {name:"The Affected Father",i:1,story:"A fictional father has hemophilia A. The mother is homozygous unaffected. Predict the outcomes and explain which offspring inherit the father’s X.",
      parts:[{title:"Homozygous unaffected female × affected male",f:0,m:4,
        question:"Although none of the offspring are expected to express the condition, why will all daughters inherit the recessive allele while none of the sons inherit it?",
        detail:"State the percentages affected and unaffected carriers among all offspring, the percentage of daughters who are carriers and the phenotype of every son.",
        hint:"The mother has two copies of the same typical allele. The father expresses the recessive trait."}]},
    {name:"The Unexpected Daughter",i:0,story:"In the simplified model, an unaffected mother and an affected father have an affected daughter. Infer the parental genotypes. Predict the next offspring independently.",
      parts:[{title:"Trace the daughter’s two X chromosomes",f:1,m:4,
        question:"How can a female express this X-linked recessive trait? Trace the recessive allele to each parent and explain why both copies matter.",
        hint:"An affected daughter needs the recessive allele from each parent. Can the unaffected mother supply it?"}]},
    {name:"The Unknown Genotype",i:1,story:"Both parents are unaffected by hemophilia A in this model. They have two children: one unaffected son and one unaffected daughter. The mother's genotype is unknown.\n\nInvestigate both possible maternal genotypes to determine whether the children's phenotypes provide sufficient evidence to establish the mother's genotype. Could the daughter be a carrier of the recessive allele? Explain how this could influence the inheritance of hemophilia A in future generations.",
      parts:[
        {title:"Part A · Homozygous mother",f:0,m:3,
          question:"Could this cross produce both observed phenotypes? Can this mother pass a recessive allele to her daughter? Explain.",
          hint:"Use two copies of the typical allele for this maternal hypothesis and an unaffected father."},
        {title:"Part A · Heterozygous mother",f:1,m:3,
          question:"Compare both hypotheses. What is the chance of a carrier among daughters under each? Explain why the two children cannot establish the mother’s genotype or a single carrier probability for the daughter without further information.",
          hint:"Test a mother with two different alleles and an unaffected father."},
        {title:"Part B · The next generation",f:1,m:3,
          scenario:"Assume the daughter is a carrier of hemophilia A and has children with an unaffected male. What percentage of her offspring would be expected to express hemophilia A? Could she transmit the recessive allele to her daughters?",
          question:"Explain how an unaffected individual can transmit a recessive allele that is expressed in a later generation. Cite the probability for all offspring and the carrier probability among daughters.",
          hint:"The daughter is now the female parent. She carries one copy of each allele."}
      ]},
    {name:"The Fruit Fly Experiment",i:2,story:"In 1910, Thomas Hunt Morgan investigated the inheritance of eye colour in fruit flies. While most fruit flies possessed red eyes, some exhibited a white-eyed phenotype.\n\nRecreate two reciprocal crosses to investigate the inheritance of eye colour. Construct Punnett squares, calculate the expected offspring percentages, and compare the results. Use your findings to explain why eye colour in these fruit flies follows an X-linked inheritance pattern.",
      parts:[
        {title:"Cross 1 · White-eyed female × red-eyed male",f:2,m:3,
          question:"Which flies are red-eyed carriers and which are white-eyed? Trace each parent’s contribution.",
          hint:"White eyes are recessive. Check both maternal X alleles and the red-eyed male’s X."},
        {title:"Cross 2 · Homozygous red-eyed female × white-eyed male",f:0,m:4,
          question:"Why does reversing the parental phenotypes produce different results? How do these results support the hypothesis that the gene responsible for eye colour is located on the X chromosome rather than an autosome?",
          hint:"The homozygous red-eyed female carries two wild-type alleles. Check the white-eyed male’s X."}
      ]}
  ];
  const pigeonCase={name:"The Pigeon Breeder",i:4,
      story:"A breeder crosses a heterozygous non-dilute male pigeon with a non-dilute female. Dilute is a recessive Z-linked trait. Predict the offspring genotypes and phenotypes by sex.",
      parts:[{title:"Build-a-Bird · Plumage dilution",f:3,m:1,
        hint:"Which parent has two copies of this locus? Check the meaning of heterozygous and the phenotype of each parent.",
        question:"Why can a female pigeon express dilution with just one dilute allele?",
        followUps:[
          "Why can a male pigeon carry the dilute allele without expressing it?",
          "Why can recessive sex-linked traits appear more readily in male humans but female pigeons?",
          "Which parent contributes the chromosome that determines offspring sex in pigeons? Compare this with humans."
        ]}]};
  return {pigeonCase,bird,example,sex,format,percentage,examples,sizes,pairs,label,genotype,phenotype,affected,cross,sample,summary,ratio,parse,grade,cases};
})();
if (typeof module!=="undefined") module.exports=XLink;
