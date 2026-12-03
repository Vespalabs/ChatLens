const STATES=[['01','Jammu and Kashmir'],['02','Himachal Pradesh'],['03','Punjab'],['04','Chandigarh'],['05','Uttarakhand'],['06','Haryana'],['07','Delhi'],['08','Rajasthan'],['09','Uttar Pradesh'],['10','Bihar'],['11','Sikkim'],['12','Arunachal Pradesh'],['13','Nagaland'],['14','Manipur'],['15','Mizoram'],['16','Tripura'],['17','Meghalaya'],['18','Assam'],['19','West Bengal'],['20','Jharkhand'],['21','Odisha'],['22','Chhattisgarh'],['23','Madhya Pradesh'],['24','Gujarat'],['26','Dadra and Nagar Haveli and Daman and Diu'],['27','Maharashtra'],['29','Karnataka'],['30','Goa'],['31','Lakshadweep'],['32','Kerala'],['33','Tamil Nadu'],['34','Puducherry'],['35','Andaman and Nicobar Islands'],['36','Telangana'],['37','Andhra Pradesh'],['38','Ladakh']];
export function collectBilling(){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');
  Object.assign(d.style,{width:'min(92vw,440px)',maxHeight:'85vh',overflow:'auto',borderRadius:'16px',padding:'20px',background:'Canvas',color:'CanvasText',border:'1px solid #999'});
  const f=document.createElement('form');
  Object.assign(f.style,{display:'grid',gap:'12px'});
  const addText=(tag,s)=>{const x=document.createElement(tag);x.textContent=s;f.append(x);return x;};
  addText('h2','Billing details');
  addText('p','3 Detailed Reports · ₹249 including ₹37.98 GST. Indian billing addresses only. These details appear on your tax invoice.');
  const field=(name,label,max,required=true,pattern='')=>{
   const l=document.createElement('label');l.textContent=label;l.style.display='grid';l.style.gap='5px';const x=document.createElement('input');x.name=name;x.maxLength=max;x.required=required;if(pattern)x.pattern=pattern;Object.assign(x.style,{padding:'10px',border:'1px solid #999',borderRadius:'8px',fontSize:'16px',width:'100%'});l.append(x);f.append(l);return x;
  };
  field('name','Billing name / legal business name',120);
  field('address','Billing address',300);
  const pin=field('pin','PIN code',6,true,'[0-9]{6}');pin.inputMode='numeric';
  const l=document.createElement('label');l.textContent='State / Union territory';l.style.display='grid';const select=document.createElement('select');select.name='state_code';select.required=true;select.add(new Option('Select state',''));for(const [code,name] of STATES)select.add(new Option(name,code));Object.assign(select.style,{padding:'10px',border:'1px solid #999',borderRadius:'8px',fontSize:'16px'});l.append(select);f.append(l);
  const gst=field('gstin','GSTIN (optional, for registered businesses)',15,false);
  const note=addText('p','');note.setAttribute('role','alert');
  const next=addText('button','Continue to Razorpay');next.type='submit';
  const cancel=addText('button','Cancel');cancel.type='button';
  let result=null;
  cancel.onclick=()=>d.close();
  f.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(f));data.gstin=data.gstin.trim().toUpperCase();if(data.gstin&&(!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(data.gstin)||data.gstin.slice(0,2)!==data.state_code)){note.textContent='Enter a valid GSTIN matching the selected state.';return;}result=data;d.close();};
  d.addEventListener('close',()=>{d.remove();resolve(result)},{once:true});
  d.append(f);document.body.append(d);d.showModal();
 });
}
const money=n=>'INR '+(Number(n)/100).toFixed(2);
export function invoiceText(i){
 const b=i.billing,s=i.supplier;
 return ['TAX INVOICE','Original for recipient','Invoice: '+i.invoice_number,'Issued: '+new Date(i.issued_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'}),'Supplier: '+s.name,s.address,'GSTIN: '+s.gstin,'Bill to: '+b.name,b.address+', '+b.state+' '+b.pin+', India','Email: '+b.email,'Recipient GSTIN: '+(b.gstin||'Unregistered'),'Place of supply: '+b.state+' ('+b.state_code+')','Service: ChatLens — 3 Detailed Reports','SAC: '+s.sac,'Taxable value: '+money(i.taxable_paise),'CGST (9% where applicable): '+money(i.cgst_paise),'SGST (9% where applicable): '+money(i.sgst_paise),'IGST (18% where applicable): '+money(i.igst_paise),'Total paid: '+money(i.total_paise),'Reverse charge: No','Payment reference: '+i.payment_id,'Support: hey@evergrowglobal.com'].join('\n');
}
export function printInvoice(i){
 const win=window.open('','_blank');
 if(!win){alert('Allow pop-ups to print or save the invoice as PDF.');return;}
 win.opener=null;
 const doc=win.document;doc.title='Tax invoice '+i.invoice_number;
 const main=doc.createElement('main');Object.assign(main.style,{maxWidth:'720px',margin:'40px auto',padding:'20px',font:'15px/1.7 system-ui,sans-serif',color:'#111'});
 const lines=invoiceText(i).split('\n');for(const [index,line] of lines.entries()){const node=doc.createElement(index===0?'h1':'p');node.textContent=line;node.style.margin=index===0?'0 0 18px':'5px 0';if(line.startsWith('Total paid:')){node.style.fontWeight='bold';node.style.borderTop='1px solid #bbb';node.style.paddingTop='12px';}main.append(node);}
 const print=doc.createElement('button');print.textContent='Print / Save PDF';print.onclick=()=>win.print();main.append(print);const style=doc.createElement('style');style.textContent='@media print {button{display:none} main{margin:0!important;padding:0!important}}';doc.head.append(style);doc.body.append(main);win.focus();
}
