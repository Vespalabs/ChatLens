const el=id=>document.getElementById(id);
const status=msg=>el('account-status').textContent=msg;
try {
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.89.0');
 const client=createClient('https://jncvvbaaazwrjklaxzts.supabase.co','sb_publishable_yMW55RrzHiYe9kR-9uG-tQ_Rjccs6nL',{auth:{storage:{getItem(k){return sessionStorage.getItem(k)??localStorage.getItem(k)},setItem(k,v){const persistent=el('remember-login')?.checked||!!localStorage.getItem('chatlens-remember-email');const target=persistent?localStorage:sessionStorage,other=persistent?sessionStorage:localStorage;target.setItem(k,v);other.removeItem(k)},removeItem(k){sessionStorage.removeItem(k);localStorage.removeItem(k)}}}});
 const form=el('account-form'), logout=el('account-logout');const remember=el('remember-login');try{const saved=localStorage.getItem('chatlens-remember-email');if(saved){el('account-email').value=saved;remember.checked=true}}catch{}remember.onchange=()=>{if(!remember.checked)try{localStorage.removeItem('chatlens-remember-email')}catch{}};
 const passwordValid=p=>/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9]{6,8}$/.test(p);
 const passwordRule="Password must contain 6–8 characters, using uppercase and lowercase letters and at least one number. No spaces or special characters.";
 const field=el('account-password'),hint=el('password-check');
 if(hint)hint.hidden=true;
 const reset=document.createElement('form');
 reset.hidden=true;
 reset.innerHTML='<label>New password <input type="password" id="new-password" autocomplete="new-password" minlength="6" maxlength="8" required aria-describedby="reset-password-rule"></label><label>Confirm new password <input type="password" id="confirm-password" autocomplete="new-password" minlength="6" maxlength="8" required></label><small id="reset-password-rule">Password must contain 6–8 characters, using uppercase and lowercase letters and at least one number. No spaces or special characters.</small><button type="submit">Reset password</button>';
 logout.before(reset);
 const forgot=document.createElement('button');
 forgot.type='button';forgot.className='forgot-link';forgot.textContent='Forgot password?';form.append(forgot);
 let recovery=false,planRequest=0;
 function showPlan(session){
  const target=el('account-plan');if(!target)return;
  const ticket=++planRequest;target.textContent=session?'Checking account plan…':'';
  if(!session)return;
  setTimeout(async()=>{try{const founder=await client.rpc('chatlens_is_founder');if(!founder.error&&founder.data===true){if(ticket===planRequest)target.textContent='Current plan: Founder · Unlimited access';return;}const {data,error}=await client.from('entitlements').select('plan').eq('user_id',session.user.id).maybeSingle();if(error)throw error;if(ticket===planRequest)target.textContent=data?.plan==='premium'?'Current plan: Free (paid features locked)':'Current plan: Free';}catch{if(ticket===planRequest)target.textContent='Account plan temporarily unavailable. Please try again later.';}},0);
 }

 const dashboard=document.createElement('section');
 dashboard.hidden=true;
 dashboard.innerHTML='<label class="account-switch">Dashboard section<select></select></label><div class="account-panel"></div>';
 logout.before(dashboard);
 const tabs=dashboard.querySelector('select'),panel=dashboard.querySelector('.account-panel');
 let accountUser=null,activeTab='Overview';
 const prefKey=()=> 'chatlens-prefs:'+accountUser;
 window.chatlensReportPrefs=()=>{try{const p=JSON.parse(localStorage.getItem(prefKey())||'{}');return {context:p.context||'Auto-detect conversation',astrology:p.astrology!==false,analytics:p.analytics===true,country:p.country||''}}catch{return {context:'Auto-detect conversation',astrology:true}}};
 window.chatlensRecordAnalytics=async(context,owner)=>{const p=window.chatlensReportPrefs();if(!p.analytics||!owner||owner!==accountUser||recovery)return;const category=({'Personal / relationship':'personal','Couple / romantic relationship':'romantic','Professional':'work','Family':'family','Friendship':'friends','Mixed / unclear':'mixed'})[context];if(!category)return;try{await client.from('chatlens_analytics_events').insert({id:crypto.randomUUID(),category,country:p.country||null});}catch{}};
 function savePrefs(p){if(!accountUser||recovery)return false;try{localStorage.setItem(prefKey(),JSON.stringify({...window.chatlensReportPrefs(),...p}));return true}catch{return false}}
 const storageKey=()=> 'chatlens-reports:'+accountUser;
 const readReports=()=>{try{return JSON.parse(localStorage.getItem(storageKey())||'[]')}catch{return []}};
 const encode=b=>{let x='';for(const v of new Uint8Array(b))x+=String.fromCharCode(v);return btoa(x)};
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 async function derive(pass,salt){const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
 async function encryptReport(file,pass){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await derive(pass,salt);return {v:1,salt:encode(salt),iv:encode(iv),cipher:encode(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,await file.arrayBuffer()))}}
function reportPassphrase(title,create=false){
return new Promise(resolve=>{
const d=document.createElement('dialog');d.setAttribute('aria-label',title);d.style.cssText='width:min(420px,calc(100% - 32px));max-height:85dvh;overflow:auto;box-sizing:border-box;border:1px solid var(--line,#aaa);border-radius:22px;padding:24px;background:var(--card,#fff);color:var(--text,#171727);box-shadow:0 18px 70px #0004';
const style=document.createElement('style');style.textContent='dialog::backdrop{background:rgba(15,20,35,.55);backdrop-filter:blur(4px)}';d.append(style);
const f=document.createElement('form');f.style.cssText='display:grid;gap:12px';d.append(f);
const h=document.createElement('h2');h.textContent=title;f.append(h);
const p=document.createElement('p');p.textContent=create?'Protect this saved report with a separate passphrase. Use at least 12 characters. It cannot be recovered.':'Enter the passphrase you chose when saving this report.';f.append(p);
const field=(label)=>{const l=document.createElement('label');l.textContent=label;l.style.cssText='display:grid;gap:6px';const i=document.createElement('input');i.type='password';i.required=true;i.autocomplete=create?'new-password':'current-password';if(create)i.minLength=12;i.style.cssText='width:100%;box-sizing:border-box;font-size:16px';l.append(i);f.append(l);return i};
const a=field('Passphrase'),b=create?field('Confirm passphrase'):null;
const show=document.createElement('label'),check=document.createElement('input');check.type='checkbox';show.append(check,document.createTextNode(' Show passphrase'));check.onchange=()=>{a.type=check.checked?'text':'password';if(b)b.type=a.type};f.append(show);
const error=document.createElement('p');error.setAttribute('role','alert');error.style.color='#d14b55';f.append(error);
const submit=document.createElement('button');submit.type='submit';submit.textContent=create?'Encrypt and save':'Unlock report';f.append(submit);
const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';f.append(cancel);
let result=null;cancel.onclick=()=>d.close();f.onsubmit=e=>{e.preventDefault();if(create&&a.value.length<12){error.textContent='Use at least 12 characters.';return}if(b&&b.value!==a.value){error.textContent='Passphrases do not match.';return}result=a.value;d.close()};
d.addEventListener('close',()=>{a.value='';if(b)b.value='';d.remove();resolve(result)},{once:true});document.body.append(d);d.showModal();
});
}
 async function unlockSnapshot(record,user){if(!record.snapshot||accountUser!==user)return null;const pass=await reportPassphrase('Unlock comparison');if(!pass)return null;try{const x=record.snapshot,key=await derive(pass,decode(x.salt));const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(x.iv)},key,decode(x.cipher));return accountUser===user?JSON.parse(new TextDecoder().decode(bytes)):null}catch{alert('Unable to unlock comparison data.');return null}}
 async function downloadReport(record,user){if(accountUser!==user)return;if(!record.cipher){alert('This older report is unencrypted. Download it only on a trusted device.');const a=document.createElement('a');a.href=record.pdf;a.download='ChatLens-report.pdf';a.click();return}const pass=await reportPassphrase('Unlock report');if(!pass)return;try{const key=await derive(pass,decode(record.salt));const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)},key,decode(record.cipher));if(accountUser!==user)return;const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download='ChatLens-report.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch{alert('Unable to unlock report. Check your passphrase.')}}
 let adminEpoch=0;
 const adminButton=new Option('Founder Console','Founder Console');
 window.chatlensUploadLimit=async()=>{const owner=accountUser;if(!owner||recovery)return 200000000;try{const {data,error}=await client.rpc('chatlens_is_founder');return !error&&data===true&&owner===accountUser&&!recovery?1000000000:200000000}catch{return 200000000}};
 async function refreshAdmin(){const epoch=++adminEpoch,user=accountUser;adminButton.remove();if(!user||recovery)return;try{const {data,error}=await client.rpc('chatlens_is_founder');if(!error&&data===true&&epoch===adminEpoch&&user===accountUser&&!recovery){tabs.add(adminButton);tabs.value=activeTab;}}catch{}}
 function drawAccount(){
  dashboard.hidden=!accountUser||recovery;
  if(dashboard.hidden){panel.replaceChildren();return;}
  tabs.value=activeTab;
  panel.replaceChildren();
  const p=t=>{const x=document.createElement('p');x.textContent=t;panel.append(x);return x};
  const button=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;panel.append(b);return b};
  if(activeTab==='Founder Console'){const owner=accountUser;const analyticsBox=document.createElement('section');analyticsBox.className='saved-report-card';panel.append(analyticsBox);const line=(t,tag='p')=>{const x=document.createElement(tag);x.textContent=t;analyticsBox.append(x);return x};line('Business analytics','h3');const pending=line('Loading aggregate metrics…');setTimeout(async()=>{try{const {data:d,error}=await client.rpc('chatlens_founder_analytics');if(!analyticsBox.isConnected||owner!==accountUser||recovery)return;if(error)throw error;pending.remove();line('Usage metrics include opted-in reports only. Categories and countries require at least five distinct accounts. Revenue excludes test payments.');const metrics=document.createElement('div');metrics.className='grid founder-metrics';for(const [label,value] of [['Reports generated',d.reports],['Returning reporters · 30 days',d.returning30],['Registered accounts',d.registered],['New accounts · 30 days',d.new30],['New accounts · previous 30 days',d.prior30],['Paying accounts',d.paying],['Free-to-paid conversion',Number(d.conversion_eligible)>0?(100*d.converted/d.conversion_eligible).toFixed(1)+'%':'No eligible users']]){const c=document.createElement('div');c.className='card';const l=document.createElement('small');l.textContent=label;const v=document.createElement('h3');v.textContent=value;c.append(l,v);metrics.append(c)}analyticsBox.append(metrics);line('Popular conversation categories','h3');if(!d.categories.length)line('Not enough opted-in accounts yet.');for(const x of d.categories)line(x.category+' · '+x.reports+' reports');line('Country usage · 30 days','h3');if(!d.countries.length)line('Not enough opted-in accounts yet.');for(const x of d.countries)line(x.country+' · '+x.users+' accounts');line('Gross recorded live revenue','h3');if(!d.revenue.length)line('No recorded live paid transactions.');for(const x of d.revenue)line(x.currency+' '+(Number(x.gross_minor)/100).toFixed(2)+' total · '+(Number(x.gross30_minor||0)/100).toFixed(2)+' verified in last 30 days');}catch{if(pending.isConnected)pending.textContent='Analytics unavailable.'}},0);const loading=p('Loading protected founder metrics…');button('Refresh dashboard',()=>drawAccount());setTimeout(async()=>{try{const {data,error}=await client.rpc('chatlens_admin_dashboard');if(!loading.isConnected||owner!==accountUser||recovery)return;if(error)throw error;loading.textContent='Account activity';const grid=document.createElement('div');grid.className='grid founder-metrics';for(const [label,value] of [['Registered users',data.registered],['Verified emails',data.verified],['Signed in within 7 days',data.active7],['Analysis credits used',data.credits],['Allowance exhausted',data.exhausted],['Feedback received',data.feedback_count],['Average rating',data.rating],['Recommend %',data.recommendation],['Open tickets',data.open_tickets],['Sandbox payments',data.test_paid],['Live paid transactions',data.live_paid]]){const c=document.createElement('div');c.className='card';const t=document.createElement('small');t.textContent=label;const v=document.createElement('h3');v.textContent=value??'—';c.append(t,v);grid.append(c)}panel.append(grid);for(const [label,rows] of [['Registered users',data.users],['Beta feedback',data.feedback],['Support tickets',data.tickets]]){const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent=label;d.className='founder-list';summary.textContent=label+' ('+rows.length+')';d.append(summary);if(!rows.length){const empty=document.createElement('p');empty.textContent='Nothing to show yet.';d.append(empty)}for(const row of rows){const x=document.createElement('div');x.className='founder-record';const heading=document.createElement('strong');heading.textContent=row.email||row.subject||('Rating: '+row.rating+'/5');x.append(heading);const fields=label==='Registered users'?[['Email verified',row.email_confirmed_at?'Yes':'No'],['Credits used',row.used+' / 3'],['Registered',row.created_at],['Last sign-in',row.last_sign_in_at]]:label==='Beta feedback'?[['Would recommend',row.recommend?'Yes':'No'],['Comments',row.comments],['Submitted',row.created_at]]:[['Category',row.category],['Status',row.status],['Message',row.message],['Submitted',row.created_at]];for(const [key,value] of fields){const line=document.createElement('div');line.className='founder-field';const k=document.createElement('span'),v=document.createElement('span');k.textContent=key;v.textContent=['Registered','Last sign-in','Submitted'].includes(key)&&value?new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):value??'—';line.append(k,v);x.append(line)}d.append(x)}panel.append(d)}}catch{if(loading.isConnected)loading.textContent='Founder access unavailable or not authorised.'}},0);}
  if(activeTab==='Beta Feedback'){
   const owner=accountUser;
   const form=document.createElement('form');
   form.className='beta-survey';
   form.innerHTML='<h3>How was ChatLens?</h3><label>How useful was your report?<select name="rating" required><option value="">Choose a rating</option><option value="1">1 · Not useful</option><option value="2">2 · Slightly useful</option><option value="3">3 · Moderately useful</option><option value="4">4 · Useful</option><option value="5">5 · Very useful</option></select></label><label>Would you recommend ChatLens?<select name="recommend" required><option value="">Choose an answer</option><option value="yes">Yes</option><option value="no">No</option></select></label><label>What worked or could be clearer? (optional)<textarea name="comments" rows="3" maxlength="2000" placeholder="Leave out names and private messages."></textarea></label><small>One response per account.</small><button type="submit">Send feedback</button><p role="status" aria-live="polite"></p>';
   panel.append(form);
   form.onsubmit=async event=>{
     event.preventDefault();
     const send=form.querySelector('button'),status=form.querySelector('[role=status]');
     if(send.disabled||owner!==accountUser)return;
     send.disabled=true;
     const values=new FormData(form);
     status.textContent='Sending…';
     try{
       const {error}=await client.from('chatlens_feedback').insert({rating:Number(values.get('rating')),recommend:values.get('recommend')==='yes',comments:values.get('comments').trim()});
       if(error&&error.code!=='23505')throw error;
       form.replaceChildren(status);
       status.textContent=error?'You’ve already sent feedback for this beta.':'Thank you. Your feedback has been saved.';
     }catch{status.textContent='Your feedback could not be saved. Try again.';send.disabled=false;}
   };
 }
  if(activeTab==='Overview'){
    button('Analyse a chat',()=>{el('intro').scrollIntoView({behavior:'smooth'});el('context-type').focus({preventScroll:true});});
    const count=readReports().length;
    button('Saved reports ('+count+')',()=>{activeTab='My Reports';drawAccount();});
  }
  if(activeTab==='My Reports'){
   p('Reports are saved only when you choose Save to My Reports. New reports are encrypted with a passphrase on this browser, not in the cloud. Older reports may be unencrypted; delete and recreate them if needed. Lost passphrases cannot be recovered.');
   const records=readReports();if(!records.length)p('No saved reports on this device.');
   const selected=new Set(),owner=accountUser;
   for(const record of records){const box=document.createElement('section');box.className='saved-report-card';const title=document.createElement('strong');title.textContent=record.label?'Legacy title · '+record.label:'Report · '+new Date(record.date).toLocaleString();box.append(title);const caption=document.createElement('p');caption.textContent=new Date(record.date).toLocaleString()+' · '+(record.cipher?'Encrypted':'Legacy unencrypted');box.append(caption);const add=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;box.append(b)};if(record.snapshot){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.onchange=()=>{if(check.checked)selected.add(record.id);else selected.delete(record.id)};label.append(check,document.createTextNode(' Select for comparison'));box.append(label)}add('Open / Download PDF',()=>downloadReport(record,owner));if(record.cipher){if(record.privateTitle)add('Unlock report title',async()=>{if(accountUser!==owner||!record.privateTitle)return;const pass=await reportPassphrase('Unlock report title');if(!pass)return;try{const x=record.privateTitle,key=await derive(pass,decode(x.salt));const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(x.iv)},key,decode(x.cipher));if(accountUser!==owner||!title.isConnected)return;title.textContent=new TextDecoder().decode(bytes);setTimeout(()=>{title.textContent='Report · '+new Date(record.date).toLocaleString()},60000)}catch{alert('Unable to unlock title.')}});add('Rename securely',async()=>{const pass=await reportPassphrase('Unlock report');if(!pass||accountUser!==owner)return;try{const key=await derive(pass,decode(record.salt));await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)},key,decode(record.cipher));if(accountUser!==owner||recovery)return;const label=prompt('Choose an encrypted report title');if(!label?.trim())return;const privateTitle=await encryptReport(new Blob([label.trim().slice(0,100)]),pass);if(accountUser!==owner||recovery)return;localStorage.setItem(storageKey(),JSON.stringify(readReports().map(x=>{if(x.id!==record.id)return x;const {label,...rest}=x;return {...rest,privateTitle}})));drawAccount()}catch{alert('Unable to rename. Check your passphrase or available storage.')}});}else add('Legacy report protection',()=>alert('Download and recreate this older report with encryption, then delete the original.'));add('Delete report',()=>{if(accountUser!==owner||!confirm('Delete this saved report?'))return;try{localStorage.setItem(storageKey(),JSON.stringify(readReports().filter(x=>x.id!==record.id)));drawAccount()}catch{alert('Unable to delete report.')}});panel.append(box)}
   if(records.filter(x=>x.snapshot).length>=2)button('Compare two selected reports',async()=>{if(selected.size!==2){alert('Select exactly two reports.');return}const pair=records.filter(x=>selected.has(x.id)),left=await unlockSnapshot(pair[0],owner);if(!left)return;const right=await unlockSnapshot(pair[1],owner);if(!right||accountUser!==owner)return;if(JSON.stringify([...left.participants].sort())!==JSON.stringify([...right.participants].sort())||left.context!==right.context){alert('Select reports from the same participants and conversation type.');return}const block=document.createElement('section');block.className='saved-report-card private-comparison';const heading=document.createElement('h3');heading.textContent='Report comparison';block.append(heading);for(const item of [left,right]){const line=document.createElement('p');line.textContent=item.from+' to '+item.to+' · '+item.messages+' messages · '+item.activeDays+' active days';block.append(line);for(const person of item.people){const row=document.createElement('p');row.textContent=person.name+': '+(100*person.messages/item.messages).toFixed(1)+'% of messages · '+person.starts+' starts · median reply '+(person.reply===null?'unavailable':person.reply.toFixed(1)+' min');block.append(row)}}const note=document.createElement('p');note.textContent='Compare date ranges and overlapping exports carefully. Reply intervals are not performance or intent measures.';block.append(note);panel.append(block);block.scrollIntoView({behavior:'smooth'});setTimeout(()=>block.remove(),120000)});
  }
  if(activeTab==='Payment History'){
   p('Payment history · Test transactions are not real charges.');const user=accountUser;const loading=p('Loading transactions…');
   setTimeout(async()=>{try{const {data,error}=await client.from('chatlens_payments').select('razorpay_order_id,razorpay_payment_id,amount,currency,status,test_mode,created_at').eq('user_id',user).order('created_at',{ascending:false}).limit(100);if(!loading.isConnected||accountUser!==user)return;if(error)throw error;loading.textContent=data.length?data.length+' recent transaction'+(data.length===1?'':'s'):'No transactions yet.';for(const item of data){const box=document.createElement('article');box.className='payment-record';const header=document.createElement('div');header.className='payment-header';const amount=document.createElement('span');amount.className='payment-amount';try{amount.textContent=new Intl.NumberFormat('en-IN',{style:'currency',currency:item.currency||'INR'}).format(item.amount/100)}catch{amount.textContent=(item.amount/100).toFixed(2)+' '+item.currency}const state=document.createElement('span');state.className='payment-status';state.textContent=({paid:'Paid',created:'Order created',failed:'Failed',refunded:'Refunded',pending:'Pending'})[item.status]||String(item.status||'Unknown');header.append(amount,state);box.append(header);const meta=document.createElement('p');meta.className='payment-meta';meta.textContent=new Date(item.created_at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})+' · '+(item.test_mode?'TEST — no charge':'LIVE');box.append(meta);const field=(label,value)=>{const row=document.createElement('div');row.className='payment-field';const title=document.createElement('small');title.textContent=label;const id=document.createElement('span');id.className='payment-id';id.textContent=value||'Not assigned';row.append(title,id);return row};box.append(field(item.razorpay_payment_id?'Payment ID':'Order ID',item.razorpay_payment_id||item.razorpay_order_id));if(item.razorpay_payment_id&&item.razorpay_order_id){const details=document.createElement('details');details.className='payment-details';const summary=document.createElement('summary');summary.textContent='Transaction details';details.append(summary,field('Order ID',item.razorpay_order_id));box.append(details)}panel.append(box);}}catch{if(loading.isConnected)loading.textContent='Unable to load transactions. Try again later.';}},0);
  }
  if(activeTab==='Help & Support'){p('File upload: export WhatsApp without media, accept privacy consent, and choose TXT or ZIP. If ZIP fails, extract it in Files first.');p('PDF: use Download PDF or Share PDF after analysis.');p('Billing: paid plans and checkout are currently disabled.');p('Do not include private chats, passwords or payment secrets in support requests.');
   const user=accountUser;
   const subject=document.createElement('input');subject.placeholder='Subject';subject.maxLength=150;subject.setAttribute('aria-label','Support subject');
   const category=document.createElement('select');category.setAttribute('aria-label','Support category');for(const name of ['general','technical','billing','refund','privacy'])category.add(new Option(name,name));
   const message=document.createElement('textarea');message.placeholder='Describe your issue';message.maxLength=3000;message.rows=4;message.setAttribute('aria-label','Support message');
   panel.append(subject,category,message);
   const feedback=p('');
   const send=button('Submit support ticket',async()=>{if(accountUser!==user||!subject.value.trim()||!message.value.trim()){feedback.textContent='Enter a subject and message.';return;}send.disabled=true;try{const {error}=await client.from('chatlens_support').insert({subject:subject.value.trim(),category:category.value,message:message.value.trim()});if(error)throw error;if(accountUser===user&&feedback.isConnected){drawAccount();p('Support ticket submitted.');}}catch{feedback.textContent='Unable to submit ticket. Try again later.';}finally{send.disabled=false;}});
   const loading=p('Loading your tickets…');
   setTimeout(async()=>{try{const {data,error}=await client.from('chatlens_support').select('id,subject,category,status,admin_reply,created_at').eq('user_id',user).order('created_at',{ascending:false}).limit(50);if(!loading.isConnected||accountUser!==user)return;if(error)throw error;loading.textContent=data.length?'Your support tickets':'No support tickets yet.';for(const t of data){p(t.subject+' · '+t.status+' · '+new Date(t.created_at).toLocaleString());if(t.admin_reply)p('Support reply: '+t.admin_reply);}}catch{if(loading.isConnected)loading.textContent='Unable to load tickets.';}},0);}
  if(activeTab==='Security'){p('Connection: '+(location.protocol==='https:'?'HTTPS':'Not HTTPS'));p('Chat analysis stays on your device. New saved reports use AES-256-GCM with a passphrase. Older reports may be unencrypted.');p('New report titles can be encrypted; legacy titles and report dates may remain visible. Unlocked titles hide after one minute and comparisons after two minutes or when leaving the app. Downloaded and shared PDFs are not encrypted. MFA and self-service account deletion are not yet enabled.');button('Request account deletion',()=>{activeTab='Help & Support';drawAccount();p('Choose privacy and request account deletion. Do not include passwords.');}).classList.add('danger-action');}if(activeTab==='Settings'){
 const owner=accountUser;
 const section=(title)=>{const d=document.createElement('details');d.className='settings-section';const s=document.createElement('summary');s.textContent=title;d.append(s);panel.append(d);return d};
 const note=(parent,t)=>{const x=document.createElement('p');x.textContent=t;parent.append(x);return x};
 const action=(parent,t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;parent.append(b);return b};
 const choice=(parent,label,values,value,onchange)=>{const l=document.createElement('label'),s=document.createElement('select');l.textContent=label;for(const [name,v] of values)s.add(new Option(name,v));s.value=value;s.onchange=()=>onchange(s.value);l.append(s);parent.append(l);return s};
 const prefs=window.chatlensReportPrefs();
 const account=section('Account & profile');account.open=true;
 note(account,el('account-email-display').textContent);
 const name=document.createElement('input');name.maxLength=100;name.placeholder='Display name';name.setAttribute('aria-label','Display name');account.append(name);
 client.auth.getUser().then(({data})=>{if(owner===accountUser&&name.isConnected)name.value=data.user?.user_metadata?.display_name||''}).catch(()=>{});
 const feedback=note(account,'');action(account,'Save display name',async()=>{if(owner!==accountUser||recovery)return;try{const {error}=await client.auth.updateUser({data:{display_name:name.value.trim()}});if(error)throw error;feedback.textContent='Display name saved.';if(owner===accountUser){welcomeName=name.value.trim();refreshWelcome()}}catch{feedback.textContent='Unable to save display name.'}});
 const security=section('Password & security');note(security,'Send a secure password reset link to your registered email. Two-factor authentication is not yet available.');
 action(security,'Send password reset link',async()=>{if(owner!==accountUser||recovery)return;const email=el('account-email-display').textContent;try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo});if(error)throw error;alert('Password reset link requested. Check your email.')}catch{alert('Unable to request a reset link.')}});
 note(security,'Sign out of all sessions if you suspect another person has access. Existing access tokens may remain valid until expiry.');
 action(security,'Sign out of all sessions',async()=>{if(owner!==accountUser||!confirm('Sign out of all devices?'))return;try{const {error}=await client.auth.signOut({scope:'global'});if(error)throw error;render(null)}catch{alert('Unable to sign out of all sessions.')}});
 const appearance=section('Appearance');choice(appearance,'Colour theme',["Automatic (local time)","Terracotta","Slate Blue","Berry","Midnight Violet"].map(x=>[x,x]),window.chatlensTheme?.get()||'Automatic (local time)',v=>{if(!window.chatlensTheme?.set(v))note(appearance,'Theme applied for this visit only.')});
 const analysis=section('Analysis & report preferences');choice(analysis,'Default conversation type',[['Automatic','Auto-detect conversation'],['Personal','Personal / relationship'],['Romantic','Couple / romantic relationship'],['Work','Professional'],['Family','Family'],['Friends','Friendship']],prefs.context,v=>{if(savePrefs({context:v}))el('context-type').value=v;else alert('Unable to save preference.')});
 choice(analysis,'Optional astrology (Personal and Romantic only)',[['Show','on'],['Hide','off']],prefs.astrology?'on':'off',v=>{if(!savePrefs({astrology:v==='on'}))alert('Unable to save preference.')});note(analysis,'Preferences apply to new analyses. Report language: English. Additional languages and PDF styles are not yet available.');
 const storage=section('Reports & storage');const records=readReports();note(storage,records.length+' saved report'+(records.length===1?'':'s')+' · approximately '+(new Blob([JSON.stringify(records)]).size/1048576).toFixed(2)+' MB of report data on this browser.');note(storage,'Reports are encrypted with your own passphrase. Downloaded PDFs are not encrypted. Lost passphrases cannot be recovered.');
 action(storage,'Manage saved reports',()=>{activeTab='My Reports';drawAccount()});
 action(storage,'Delete all saved reports on this device',()=>{if(owner!==accountUser||!confirm('Permanently delete all saved reports from this browser?'))return;try{localStorage.removeItem(storageKey());drawAccount()}catch{alert('Unable to delete reports.')}}).classList.add('danger-action');
 const analytics=section('Optional usage analytics');note(analytics,'Off by default. If enabled, we record completed report category, account identifier and date for aggregate business statistics. Optional country is self-reported. No chat text, names in chats, or report contents are sent. Small country and category groups are hidden in the Founder Console. Turning off stops future collection; request deletion of prior data through support.');choice(analytics,'Share usage statistics',[['Off','off'],['On','on']],prefs.analytics?'on':'off',v=>{if(!savePrefs({analytics:v==='on'}))alert('Unable to save preference.')});choice(analytics,'Country (optional)',[['Not specified',''],['India','IN'],['United States','US'],['United Kingdom','GB'],['United Arab Emirates','AE'],['Canada','CA'],['Australia','AU'],['Singapore','SG'],['Other','OTHER']],prefs.country||'',v=>{if(!savePrefs({country:v}))alert('Unable to save preference.')});
 const privacy=section('Data & privacy');note(privacy,'Request a copy of your account data or account deletion through support. This beta does not yet provide automated account exports or deletion.');action(privacy,'Request account data export',()=>{activeTab='Help & Support';drawAccount();const fields=panel.querySelectorAll('input,select,textarea');if(fields.length>=3){fields[0].value='Account data export request';fields[1].value='privacy';fields[2].value='Please provide a copy of my account data.'}});action(privacy,'Request account deletion',()=>{activeTab='Help & Support';drawAccount();const fields=panel.querySelectorAll('input,select,textarea');if(fields.length>=3){fields[0].value='Account deletion request';fields[1].value='privacy';fields[2].value='Please delete my account and associated data.'}}).classList.add('danger-action');
 const about=section('About ChatLens');note(about,'Beta V48 · Evergrow Global Solutions Private Limited');note(about,'Chat analysis is performed locally. Contact support for technical questions.');
 }
 }
 for(const name of ['Overview','My Reports','Beta Feedback','Help & Support','Payment History','Settings','Security']){
   tabs.add(new Option(name,name));
 }
 tabs.onchange=()=>{activeTab=tabs.value;drawAccount();};

 document.addEventListener('visibilitychange',()=>{if(document.hidden){panel.querySelectorAll('.private-comparison').forEach(x=>x.remove());if(activeTab==='My Reports'&&accountUser&&!recovery)drawAccount();}});
 window.addEventListener('chatlens-save-report',async e=>{
  const user=accountUser,notify=e.detail.notify;if(!user||recovery){notify('Sign in to save a report.');return;}
  const pass=await reportPassphrase('Protect your report',true);if(!pass||accountUser!==user||recovery)return;
  try{const encrypted=await encryptReport(e.detail.file,pass);if(accountUser!==user)return;const snapshot=e.detail.snapshot?await encryptReport(new Blob([JSON.stringify(e.detail.snapshot)]),pass):null;if(accountUser!==user||recovery)return;const records=readReports();records.unshift({id:crypto.randomUUID(),date:Date.now(),...encrypted,snapshot});localStorage.setItem(storageKey(),JSON.stringify(records));activeTab='My Reports';drawAccount();notify('Saved to My Reports on this device.');dashboard.scrollIntoView({behavior:'smooth'});}catch{notify('Unable to save report. Browser storage may be full.');}
 });
 const redirectTo='https://vespalabs.github.io/ChatLens/';
 forgot.addEventListener('click',async()=>{
  const field=el('account-email');
  if(!field.reportValidity()){field.focus();status('Enter your account email to receive a password reset link.');return;}
  forgot.disabled=true;
  try{
   const {error}=await client.auth.resetPasswordForEmail(field.value.trim(),{redirectTo});
   if(error)throw error;
   status('If an account exists for this email, a reset link will be sent.');
  }catch{status('Unable to request a reset right now. Please try again later.');}
  finally{forgot.disabled=false;}
 });
 reset.addEventListener('submit',async e=>{
  e.preventDefault();
  const p=el('new-password').value;
  if(!passwordValid(p)){status(passwordRule);return;}
  if(p!==el('confirm-password').value){status('Passwords do not match.');return;}
  const b=reset.querySelector('button');b.disabled=true;
  try{
   const {error}=await client.auth.updateUser({password:p});
   if(error)throw error;
   reset.reset();recovery=false;
   const result=await client.auth.signOut();
   if(result.error)throw result.error;
   render(null);status('Password updated. Sign in with your new password.');
  }catch(err){status(err.message||'Unable to reset password.');}
  finally{b.disabled=false;}
 });
 window.chatlensBetaEvent=async kind=>{
   if(!accountUser||recovery)throw Error('Sign in first.');
   const {error}=await client.from('chatlens_beta_events').insert({kind});
   if(error && error.code!=='23505')throw error;
 };
 for(const button of document.querySelectorAll('[data-beta-event]')){
   button.onclick=async()=>{
     const owner=accountUser, parent=button.parentElement;
     button.disabled=true;
     try{await window.chatlensBetaEvent(button.dataset.betaEvent);if(owner===accountUser){parent.querySelector('[role=status]').textContent='Response recorded.';}}
     catch{if(owner===accountUser)parent.querySelector('[role=status]').textContent='Could not record your response. Try again.';}
     finally{button.disabled=false;}
   };
 }
 let quotaEpoch=0;
 async function refreshQuota(){const epoch=++quotaEpoch,user=accountUser,target=el('quota-status');el('price-question').hidden=true;if(!user||recovery){target.textContent='Sign in to unlock three free analyses.';return;}target.textContent='Checking allowance…';try{if(await window.chatlensOwnerPreview?.()){if(epoch===quotaEpoch)target.textContent='Unlimited analyses · Founder access';return;}const {data,error}=await client.from('chatlens_usage').select('used').eq('user_id',user).maybeSingle();if(error)throw error;if(epoch===quotaEpoch && (data?.used||0)>=3 && !(await window.chatlensOwnerPreview?.()) && epoch===quotaEpoch)el('price-question').hidden=false;if(epoch===quotaEpoch)target.textContent=(3-(data?.used||0))+' of 3 free analyses remaining';}catch{if(epoch===quotaEpoch)target.textContent='Allowance unavailable. Please try again later.';}}
 window.chatlensOwnerPreview=async()=>{
   const owner=accountUser;
   if(!owner||recovery)return false;
   try {
     const {data,error}=await client.auth.getUser();
     if(error||data.user?.id!==owner)return false;
     const permission=await client.rpc('chatlens_is_founder');
     return !permission.error&&permission.data===true&&accountUser===owner&&!recovery;
   }catch{return false;}
 };
 window.chatlensAnalysisOwner=()=>recovery?null:accountUser;
 window.chatlensCanAnalyse=()=>!!accountUser&&!recovery;
 window.chatlensConsumeAnalysis=async()=>{const user=accountUser;if(!user||recovery)throw Error('Sign in to analyse your chat.');if(await window.chatlensOwnerPreview()){if(user!==accountUser||recovery)throw Error('Account changed.');await refreshQuota();return 0;}const {data,error}=await client.rpc('chatlens_consume_analysis');if(error)throw Error('Unable to verify analysis allowance. Try again later.');if(user!==accountUser||recovery)throw Error('Account changed. Sign in again.');await refreshQuota();if(data===-1)throw Error('Your three free analyses are used. Detailed Analysis is not available yet.');if(!Number.isInteger(data)||data<0||data>2)throw Error('Invalid allowance response.');return data;};
 const greetingForHour=h=>h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 let welcomeName='',welcomeActive=false;
 function refreshWelcome(){const welcome=el('home-welcome');if(!welcome)return;welcome.hidden=!welcomeActive;welcome.textContent=welcomeActive?greetingForHour(new Date().getHours())+(welcomeName?', '+welcomeName:'!'):'';}
 setInterval(refreshWelcome,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshWelcome()});
 function render(session){
  const name=session?.user?.user_metadata?.display_name;welcomeName=typeof name==='string'?name.trim():'';welcomeActive=!!session&&!recovery;refreshWelcome();

  form.hidden=!!session||recovery||signupMode;el('signup-form').hidden=!!session||recovery||!signupMode; logout.hidden=!session||recovery; reset.hidden=!session||!recovery;
  const nextUser=session?.user?.id||null;if(accountUser!==nextUser){activeTab='Overview';adminButton.remove();el('out')?.replaceChildren();if(el('file'))el('file').value='';if(el('file-info'))el('file-info').textContent='';if(el('status'))el('status').textContent='';}accountUser=nextUser;if(el('context-type'))el('context-type').value=window.chatlensReportPrefs().context;window.refreshWeekly?.(recovery?null:accountUser);for(const box of document.querySelectorAll('#price-question [role=status], #weekly-box span[role=status]'))box.textContent='';drawAccount();setTimeout(()=>{void refreshQuota();void refreshAdmin()},0);
  showPlan(recovery?null:session);
  if(recovery&&session){status('Enter and confirm your new password.');return;}
  el('account-email-display').textContent=session?.user?.email||'';
  el('account').querySelector('h2').textContent=session?'Your dashboard':signupMode?'Create account':'Sign in';status('');
 }
 let signupMode=false;
 client.auth.onAuthStateChange((event,session)=>{if(session)signupMode=false;if(event==='PASSWORD_RECOVERY')recovery=true;if(event==='SIGNED_OUT')recovery=false;render(session);});
 const {data,error}=await client.auth.getSession();
 if(error) throw error;
 render(data.session);

 let authBusy=false;
 const formStatus=msg=>{status(msg);const target=el('registration-status');if(target){target.hidden=!msg;target.textContent=msg;}};
 async function authenticate(signup){
  if(authBusy)return;
  if(!form.reportValidity())return;
  formStatus('');
  const email=el('account-email').value.trim(),password=el('account-password').value;
  if(signup&&!passwordValid(password)){formStatus(passwordRule);return;}
  const buttons=form.querySelectorAll('button');authBusy=true;buttons.forEach(b=>b.disabled=true);formStatus(signup?'Creating account…':'Signing in…');
  try {
   try{if(remember.checked)localStorage.setItem('chatlens-remember-email',email);else localStorage.removeItem('chatlens-remember-email')}catch{}
   const result=signup?await client.auth.signUp({email,password,options:{emailRedirectTo:'https://vespalabs.github.io/ChatLens/'}}):await client.auth.signInWithPassword({email,password});
   if(result.error) throw result.error;
   el('account-password').value='';
   if(signup&&!result.data.session)formStatus('Check your email for a confirmation link. If you already registered, sign in or reset your password. Check spam if needed.');
   else render(result.data.session);
  }catch(err){formStatus(err.message||'Authentication failed. Try again.');}
  finally{authBusy=false;buttons.forEach(b=>b.disabled=false);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();void authenticate(false);});
 const signupForm=el('signup-form'),signupStatus=msg=>{const s=el('signup-status');s.hidden=!msg;s.textContent=msg;};
 function switchAuthMode(on){signupMode=on;form.hidden=on;signupForm.hidden=!on;el('account').querySelector('h2').textContent=on?'Create account':'Sign in';formStatus('');signupStatus('');if(on)el('signup-email').value=el('account-email').value;else el('account-email').value=el('signup-email').value;}
 const createAccount=el('create-account');if(createAccount.tagName==='BUTTON')createAccount.addEventListener('click',()=>location.assign('./register.html'));
 el('back-to-login').addEventListener('click',()=>switchAuthMode(false));
 el('signup-show').addEventListener('change',e=>{for(const id of ['signup-password','signup-confirm'])el(id).type=e.target.checked?'text':'password'});
 signupForm.addEventListener('submit',async e=>{e.preventDefault();if(authBusy||!signupForm.reportValidity())return;const password=el('signup-password').value,email=el('signup-email').value.trim(),name=el('signup-name').value.trim();if(!name){signupStatus('Enter your full name.');return}if(!passwordValid(password)){signupStatus(passwordRule);return}if(password!==el('signup-confirm').value){signupStatus('Passwords do not match.');return}authBusy=true;const buttons=signupForm.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);signupStatus('Creating account…');try{const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name:name},emailRedirectTo:'https://vespalabs.github.io/ChatLens/'}});if(error)throw error;el('signup-password').value='';el('signup-confirm').value='';if(data.session){signupMode=false;render(data.session)}else signupStatus('Check your inbox and spam folder for a confirmation email. Confirm your email, then sign in. If you already have an account, use Sign in or Forgot password.');}catch(err){signupStatus(err.message||'Unable to register. Try again.');}finally{authBusy=false;buttons.forEach(b=>b.disabled=false)}});

 logout.addEventListener('click',async()=>{try{const {error}=await client.auth.signOut();if(error)throw error;render(null);}catch(err){status(err.message||'Sign out failed.');}});
}catch{status('Account service unavailable. Sign in is required for analysis.');}

