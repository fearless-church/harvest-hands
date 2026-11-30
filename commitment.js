'use strict';
const form=document.querySelector('#commitment');
const loan=document.querySelector('#loan');
const donation=document.querySelector('#donation');
const signature=document.querySelector('#signature');
const submit=document.querySelector('#submit');
const error=document.querySelector('#error');
const terms=document.querySelector('#terms').innerText;
const consent=form.querySelector('[name=electronic_consent]').parentElement.innerText;
const agreement=form.querySelector('[name=terms_agreed]').parentElement.innerText;
const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(value)||0);
const normalize=value=>value.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');
let submitted=false;
function validate(){
 loan.setCustomValidity(Number(loan.value)+Number(donation.value)>0?'':'Enter a loan or donation amount greater than zero.');
 const name=`${form.elements.first_name.value} ${form.elements.last_name.value}`;
 signature.setCustomValidity(normalize(signature.value)===normalize(name)?'':'Your signature must match your first and last name.');
 document.querySelector('#total').textContent=money(Number(loan.value)+Number(donation.value));
}
form.addEventListener('input',validate);
const print=()=>window.print();
document.querySelector('#print-draft').addEventListener('click',print);
document.querySelector('#print-receipt').addEventListener('click',print);
form.addEventListener('submit',async event=>{
 event.preventDefault();if(submitted||submit.disabled)return;
 validate();if(!form.reportValidity())return;
 error.hidden=true;submit.disabled=true;submit.textContent='Submitting…';
 document.querySelector('#terms-text').value=[terms,agreement,consent].join('\n\n');
 document.querySelector('#signed-at').value=new Date().toISOString();
 document.querySelector('#reference').value ||= crypto.randomUUID();
 const data=new FormData(form);
 try{
  const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()});
  if(!response.ok)throw new Error('submission');
  submitted=true;
  const receipt=document.querySelector('#receipt');const dl=document.createElement('dl');
  const rows=[['Name',`${data.get('first_name')} ${data.get('last_name')}`],['Email',data.get('email')],['Loan commitment',money(data.get('loan_amount'))],['Donation',money(data.get('donation_amount'))],['Electronic signature',data.get('signature')],['Signed at',data.get('signed_at')],['Reference',data.get('reference')],['Terms version',data.get('terms_version')]];
  rows.forEach(([key,value])=>{const dt=document.createElement('dt');dt.textContent=key;const dd=document.createElement('dd');dd.textContent=value;dl.append(dt,dd)});receipt.append(dl);
  const signedTerms=document.createElement('div');signedTerms.className='terms';
  [terms,agreement,consent].forEach(text=>{const p=document.createElement('p');p.textContent=text;p.style.whiteSpace='pre-line';signedTerms.append(p)});receipt.append(signedTerms);
  form.hidden=true;const success=document.querySelector('#success');success.hidden=false;success.focus();success.scrollIntoView({behavior:'smooth',block:'start'});
 }catch{
  error.textContent='We could not confirm your submission. Your entries are still here. Please check your connection and try again. If you already submitted, contact the Fearless team before sending again.';error.hidden=false;
 }finally{submit.disabled=false;submit.textContent='Sign & submit commitment'}
});
validate();

submit.disabled=false;
