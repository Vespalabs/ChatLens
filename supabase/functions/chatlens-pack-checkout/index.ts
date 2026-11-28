import {createClient} from "npm:@supabase/supabase-js@2";
const headers={"Access-Control-Allow-Origin":"https://vespalabs.github.io","Access-Control-Allow-Headers":"authorization,apikey,x-client-info,content-type","Content-Type":"application/json","Cache-Control":"no-store"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return reply({});
 if(req.method!=="POST")return reply({},405);
 try{
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
 const {data:{user},error}=await db.auth.getUser((req.headers.get("authorization")||"").replace(/^Bearer /i,""));
 if(error||!user)return reply({error:"Sign in first."},401);
 const key=Deno.env.get("RAZORPAY_KEY_ID")||"",secret=Deno.env.get("RAZORPAY_KEY_SECRET")||"";
 const live=key.startsWith("rzp_live_")&&!!secret;
 const {action}=await req.json();if(action==="availability")return reply({live});
 if(!live)return reply({live:false,message:"Live checkout is awaiting merchant activation."});
 const api=async(path:string,body?:unknown)=>{
 const response=await fetch("https://api.razorpay.com/v1/"+path,{method:body?"POST":"GET",headers:{Authorization:"Basic "+btoa(key+":"+secret),"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
 if(!response.ok)throw Error("provider");return response.json()};
 const orders=db.from("chatlens_pack_orders");
 const existing=await orders.select("*").eq("user_id",user.id).eq("status","pending").maybeSingle();if(existing.error)throw existing.error;
 let order=existing.data;
 if(!order&&action==="sync")return reply({live});
 if(!["sync","buy"].includes(action))return reply({},400);
 if(!order){const created=await orders.insert({user_id:user.id}).select().single();if(created.error)throw created.error;order=created.data}
 let link=order.link_id?await api("payment_links/"+encodeURIComponent(order.link_id)):(await api("payment_links?reference_id="+order.id)).payment_links?.find((l:any)=>l.reference_id===order.id);
 if(!link&&action==="sync")return reply({live});
 if(!link)link=await api("payment_links",{reference_id:order.id,amount:29900,currency:"INR",accept_partial:false,description:"10 ChatLens Detailed Analyses",callback_url:"https://vespalabs.github.io/ChatLens/",callback_method:"get"});
 if(link.reference_id!==order.id||link.amount!==29900||link.currency!=="INR")throw Error("mismatch");
 const updates:Record<string,string>={link_id:link.id};
 if(link.status==="paid"&&link.amount_paid===29900){
 const id=link.payments?.find((p:any)=>p.status==="captured"||p.status==="paid")?.payment_id;
 if(!id)throw Error("unconfirmed");const payment=await api("payments/"+encodeURIComponent(id));
 if(payment.status!=="captured"||payment.amount!==29900||payment.currency!=="INR"||payment.amount_refunded!==0)throw Error("unconfirmed");
 updates.status="paid";updates.payment_id=id;
 }else if(["expired","cancelled"].includes(link.status))updates.status="expired";
 const updated=await orders.update(updates).eq("id",order.id).eq("status","pending");if(updated.error)throw updated.error;
 return reply({live,paid:updates.status==="paid",url:action==="buy"&&link.status==="created"?link.short_url:null});
 }catch{return reply({error:"Unable to confirm checkout. Please try again."},503)}
});