const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function harness(ok=true){
 const nodes={};const events={};
 const node=(value='')=>({value,innerText:'Recorded terms',textContent:'',hidden:false,disabled:false,parentElement:{innerText:'Consent'},setCustomValidity(v){this.validationMessage=v},addEventListener(n,f){this[n]=f},append(){},style:{},focus(){},scrollIntoView(){}});
 for(const id of ['commitment','loan','donation','signature','submit','error','terms','total','print-draft','print-receipt','terms-text','signed-at','reference','receipt','success'])nodes['#'+id]=node();
 const form=nodes['#commitment'];form.elements={first_name:node('Test'),last_name:node('Void')};form.querySelector=()=>node();form.reportValidity=()=>!nodes['#loan'].validationMessage&&!nodes['#signature'].validationMessage;
 nodes['#signature'].value='Test Void';
 let calls=0;let body;
 class FormData {constructor(){return new Map([['first_name','Test'],['last_name','Void'],['signature',nodes['#signature'].value],['loan_amount',nodes['#loan'].value],['donation_amount',nodes['#donation'].value],['terms_version','2026.11.30.1'],['signed_at',nodes['#signed-at'].value],['reference',nodes['#reference'].value]])}}
 const document={querySelector:s=>nodes[s],createElement:()=>node()};
 vm.runInNewContext(fs.readFileSync('commitment.js','utf8'),{document,window:{print(){}},Intl,Number,FormData,URLSearchParams,Date,crypto:{randomUUID:()=> 'test-reference'},fetch:async(u,r)=>{calls++;body=r.body;return {ok}}});
 return {nodes,form,calls:()=>calls,body:()=>body,submit:()=>form.submit({preventDefault(){}})};
}
test('zero commitments and signature mismatch cannot submit',async()=>{const h=harness();await h.submit();assert.equal(h.calls(),0);h.nodes['#loan'].value='100';h.nodes['#signature'].value='Wrong';await h.submit();assert.equal(h.calls(),0)});
test('successful submission retains terms and blocks duplicate submit',async()=>{const h=harness();h.nodes['#donation'].value='100';await h.submit();assert.equal(h.calls(),1);assert.equal(h.form.hidden,true);assert.equal(h.nodes['#success'].hidden,false);assert.match(h.nodes['#terms-text'].value,/Recorded terms/);assert.ok(h.nodes['#signed-at'].value);await h.submit();assert.equal(h.calls(),1)});
test('failed response preserves form and permits retry',async()=>{const h=harness(false);h.nodes['#loan'].value='100';await h.submit();assert.equal(h.nodes['#error'].hidden,false);assert.equal(h.form.hidden,false);assert.equal(h.nodes['#loan'].value,'100');assert.equal(h.nodes['#submit'].disabled,false);await h.submit();assert.equal(h.calls(),2)});
