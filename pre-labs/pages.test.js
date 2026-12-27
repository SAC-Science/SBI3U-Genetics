"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.dirname(__dirname);
const read=file=>fs.readFileSync(file,"utf8");
const home=read(path.join(root,"index.html"));
const pages=[...home.matchAll(/href="((?:pre-labs|simulations)\/[^"]+\/index.html)"/g)].map(m=>m[1]);
assert.equal(new Set(pages.filter(p=>p.startsWith("simulations/"))).size,4);
assert.equal(new Set(pages.filter(p=>p.startsWith("pre-labs/"))).size,2);
for(const name of ["index.html",...pages]){
  const file=path.join(root,name),html=read(file);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size,name+" duplicate ID");
  for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if (/^https?:/.test(link)) continue;
    const [relative,fragment]=link.split("#");
    const target=relative?path.resolve(path.dirname(file),relative):file;
    assert.ok(fs.existsSync(target),name+" → "+link);
    if(fragment) assert.ok(read(target).includes('id="'+fragment+'"'),name+" → "+link);
  }
  if(name.startsWith("pre-labs/")) assert.ok(html.includes("../../index.html#library"));
}
for(const [simulation,lab] of [["abo-blood-group-inheritance","virtual-blood-typing"],["sex-linked-inheritance","pigeon-breeder"]]){
  const html=read(path.join(root,"simulations",simulation,"index.html"));
  assert.ok(html.includes("../../pre-labs/"+lab+"/index.html"));
  assert.ok(!html.includes('value="typing"'));
}
console.log("Passed library, four simulations, two pre-labs, local assets, links and anchors.");
