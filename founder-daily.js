export function mountDailyReport(container,client,isCurrent){
 const add=(parent,tag,label)=>{const x=document.createElement(tag);x.textContent=label;parent.append(x);return x;};
 const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(Number(n||0)/100);
 const today=()=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day;};
 add(container,'h3','Daily business report');
 add(container,'p','India time · verified payments only · excludes test transactions. Gross sales are before refunds, fees and settlement adjustments.');
 const tools=document.createElement('div');tools.className='daily-report-tools';container.append(tools);
 const label=add(tools,'label','Report date');const date=document.createElement('input');date.type='date';date.max=today();date.value=today();label.append(date);
 const refresh=add(tools,'button','Refresh');refresh.type='button';
 const download=add(tools,'button','Export daily CSV');download.type='button';download.disabled=true;
 const status=add(container,'p','Loading daily report…');status.setAttribute('role','status');
 const body=document.createElement('div');container.append(body);
 let epoch=0,current=null;
 const rows=[['Gross collections','gross_paise',money],['Paid transactions','paid_transactions'],['Paying customers','paying_customers'],['Report credits sold','credits_sold'],['Taxable invoiced sales','taxable_paise',money],['Output GST','gst_paise',money],['CGST','cgst_paise',money],['SGST','sgst_paise',money],['IGST','igst_paise',money],['Invoices issued','invoices'],['Orders started','orders_started'],['Orders still pending','pending_orders'],['New accounts','new_accounts'],['Confirmed new accounts','confirmed_new_accounts'],['Free report receipts','free_receipts'],['Detailed report receipts','detailed_receipts'],['Opt-in completed analyses','opt_in_analyses'],['Payment emails pending','alerts_pending']];
 const value=(r,k,formatter)=>formatter?formatter(r[k]):String(r[k]??0);
 async function load(){
  const request=++epoch;current=null;download.disabled=true;body.replaceChildren();status.textContent='Loading daily report…';
  try{const {data,error}=await client.rpc('chatlens_founder_daily_report',{p_day:date.value});if(request!==epoch||!isCurrent()||!container.isConnected)return;if(error||!data)throw Error('Report unavailable');
   current=data;download.disabled=false;status.textContent='Updated '+new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'});
   const grid=document.createElement('div');grid.className='founder-metrics';body.append(grid);
   for(const [label,key,formatter] of rows){const card=document.createElement('div');card.className='card';add(card,'small',label);add(card,'h3',value(data,key,formatter));grid.append(card);}
   add(body,'p','Report receipts are recorded from the date this tracking was enabled; older report counts cannot be reconstructed. Opt-in analyses are a separate measure, not added to receipts. Standalone support contributions are not included until reconciled with Razorpay.');
   add(body,'h3','Seven-day collections');const max=Math.max(1,...data.last_7_days.map(x=>x.gross_paise));for(const x of data.last_7_days){const row=document.createElement('div');row.className='daily-report-bar';add(row,'span',x.day);add(row,'b',money(x.gross_paise));const track=document.createElement('div');track.className='daily-report-track';const fill=document.createElement('div');fill.style.width=(100*x.gross_paise/max)+'%';track.append(fill);row.append(track);body.append(row);}
   add(body,'h3','Verified payments');if(!data.payments.length)add(body,'p','No verified payments for this date.');
   for(const x of data.payments){const box=document.createElement('div');box.className='saved-report-card';add(box,'b',money(x.amount_paise)+' · '+new Date(x.confirmed_at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'}));add(box,'p','Payment: '+x.payment_id);add(box,'p','Invoice: '+(x.invoice_number||'Not issued')+' · Email: '+(x.emailed?'Sent':'Pending'));body.append(box);}
  }catch{if(request===epoch&&isCurrent())status.textContent='Daily report unavailable. Refresh to retry.';}
 }
 const csvCell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
 download.onclick=()=>{if(!current||!isCurrent())return;const r=current;const lines=[['Date',r.date],['Metric','Value'],...rows.map(([label,key,formatter])=>[label,formatter?(Number(r[key]||0)/100).toFixed(2):r[key]]),[],['Payment ID','Confirmed at','Amount INR','Invoice','Email status'],...r.payments.map(x=>[x.payment_id,x.confirmed_at,(x.amount_paise/100).toFixed(2),x.invoice_number||'',x.emailed?'Sent':'Pending'])];const url=URL.createObjectURL(new Blob([lines.map(x=>x.map(csvCell).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ChatLens-Daily-'+r.date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 refresh.onclick=load;date.onchange=load;void load();
}
