"use client";
import {useCallback,useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
type Entry={entry_id:string;sale_date:string;created_at:string;source:"online"|"offline";source_label:string;reference:string;customer_name:string|null;items_summary:string;amount_ngn:number;payment_method:string|null;payment_status:string;item_count:number};
type Closing={sale_date:string;total_amount_ngn:number;online_total_ngn:number;offline_total_ngn:number;online_count:number;offline_count:number;total_count:number;closed_at:string};
type Line={id:string;product_name:string;quantity:number;quantity_label:string|null;unit_price_ngn:number;total_ngn:number;unit_label:string};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
const lagosDate=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export default function DailyAccountsPage(){
 const [date,setDate]=useState(lagosDate());
 const [entries,setEntries]=useState<Entry[]>([]);const [lines,setLines]=useState<Record<string,Line[]>>({});const [closing,setClosing]=useState<Closing|null>(null);
 const [loading,setLoading]=useState(true);const [closingBusy,setClosingBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  const [er,cl]=await Promise.all([
   db.from("sales_book_entries").select("*").eq("sale_date",date).order("created_at",{ascending:true}),
   db.from("daily_sales_closings").select("*").eq("sale_date",date).maybeSingle()
  ]);
  const issue=er.error||cl.error;
  if(issue)setError(issue.message);
  const rows=(er.data||[]) as Entry[];setEntries(rows);setClosing((cl.data||null) as Closing|null);
  const next:Record<string,Line[]>={};
  const onlineIds=rows.filter(x=>x.source==="online").map(x=>x.entry_id);
  const offlineIds=rows.filter(x=>x.source==="offline").map(x=>x.entry_id);
  const [oi,sl]=await Promise.all([
   onlineIds.length?db.from("order_items").select("id,order_id,product_name,quantity,unit_price_ngn,line_total_ngn").in("order_id",onlineIds):Promise.resolve({data:[],error:null} as any),
   offlineIds.length?db.from("sales_ledger").select("id,sale_group_id,product_name,quantity,quantity_label,unit_price_ngn,total_ngn").eq("sale_date",date):Promise.resolve({data:[],error:null} as any)
  ]);
  if(oi.error||sl.error)setError(oi.error?.message||sl.error?.message||"Could not load product lines.");
  for(const item of (oi.data||[]) as any[]){(next[item.order_id] ||= []).push({id:item.id,product_name:item.product_name,quantity:Number(item.quantity),quantity_label:null,unit_price_ngn:Number(item.unit_price_ngn),total_ngn:Number(item.line_total_ngn),unit_label:"units"});}
  for(const item of (sl.data||[]) as any[]){const key=item.sale_group_id||item.id;(next[key] ||= []).push({id:item.id,product_name:item.product_name,quantity:Number(item.quantity),quantity_label:item.quantity_label||null,unit_price_ngn:Number(item.unit_price_ngn),total_ngn:Number(item.total_ngn),unit_label:""});}
  setLines(next);setLoading(false);
 },[date]);
 useEffect(()=>{void load()},[load]);
 const online=entries.filter(x=>x.source==="online");const offline=entries.filter(x=>x.source==="offline");
 const onlineTotal=online.reduce((a,x)=>a+Number(x.amount_ngn||0),0);const offlineTotal=offline.reduce((a,x)=>a+Number(x.amount_ngn||0),0);const total=onlineTotal+offlineTotal;
 async function closeDay(){setClosingBusy(true);setError("");setMessage("");try{const {error}=await db.rpc("close_daily_sales",{p_sale_date:date});if(error)throw error;setMessage("Daily closing saved for "+date+".");await load()}catch(e){setError(e instanceof Error?e.message:"Could not save daily closing.")}finally{setClosingBusy(false)}}
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">STORE BOOKKEEPING</p><h1>Daily Sales Book</h1><p className="admin-subtitle">One simple register for every paid online order and every sale received in person.</p></div><button className="admin-button secondary" onClick={()=>void load()}>↻ Refresh</button></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel" style={{marginBottom:18}}>
   <div style={{display:"flex",justifyContent:"space-between",gap:14,alignItems:"end",flexWrap:"wrap"}}><label className="admin-field" style={{maxWidth:230}}>Sales date (Abuja)<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><span className="admin-muted">Daily close is scheduled for 10:00 p.m. West Africa Time.</span></div>
   <div className="admin-grid" style={{marginTop:18}}>
    <div className="admin-stat"><span>Online paid orders</span><strong>{money(onlineTotal)}</strong><small>{online.length} transactions</small></div>
    <div className="admin-stat"><span>Offline sales</span><strong>{money(offlineTotal)}</strong><small>{offline.length} transactions</small></div>
    <div className="admin-stat"><span>Total paid sales</span><strong>{money(total)}</strong><small>{entries.length} transactions today</small></div>
   </div>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap",marginTop:16,paddingTop:14,borderTop:"1px solid #edf1f4"}}>
    <div><b>{closing?"Daily summary saved":"Daily summary pending"}</b><div className="admin-muted">{closing?"Closed "+new Date(closing.closed_at).toLocaleString("en-NG",{timeZone:"Africa/Lagos"}):"The system will save this day's total at 10 p.m."}</div></div>
    <button className="admin-button secondary" disabled={closingBusy||loading} onClick={()=>void closeDay()}>{closingBusy?"Saving…":"Save / update daily closing"}</button>
   </div>
   {closing&&<div className="admin-muted" style={{marginTop:12}}>Saved closing: {money(Number(closing.total_amount_ngn))} · Online {money(Number(closing.online_total_ngn))} · Offline {money(Number(closing.offline_total_ngn))} · {closing.total_count} sales</div>}
  </section>
  <section className="admin-panel">
   <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><h2 style={{marginTop:0}}>All sales · {date}</h2><span className="admin-muted">Serial numbers are shared by online and offline sales.</span></div>
   {loading?<p className="admin-muted">Loading sales register…</p>:entries.length===0?<p className="admin-muted">No paid sales recorded for this date yet.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>NO.</th><th>TIME</th><th>SALE / CUSTOMER</th><th>TYPE</th><th>PAYMENT</th><th>PRODUCT</th><th>QUANTITY</th><th>UNIT PRICE</th><th>LINE TOTAL</th><th>SALE TOTAL</th></tr></thead><tbody>{entries.map((entry,index)=>{const productLines=lines[entry.entry_id]||[];return productLines.length?productLines.map((line,lineIndex)=><tr key={line.id}><td>{lineIndex===0?<b>{String(index+1).padStart(3,"0")}</b>:null}</td><td>{lineIndex===0?new Date(entry.created_at).toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Lagos"}):null}</td><td>{lineIndex===0?<><b>{entry.reference}</b>{entry.customer_name&&<div className="admin-muted">{entry.customer_name}</div>}</>:null}</td><td>{lineIndex===0?<span style={{display:"inline-block",padding:"5px 8px",borderRadius:20,background:entry.source==="online"?"#e9f4fa":"#eef7ee",color:entry.source==="online"?"#12618a":"#27643a",fontSize:11,fontWeight:700}}>{entry.source==="online"?"Online":"Offline"}</span>:null}</td><td>{lineIndex===0?(entry.payment_method||"Paystack").replace("_"," "):null}</td><td>{line.product_name}</td><td>{line.quantity_label||`${line.quantity.toLocaleString("en-NG",{maximumFractionDigits:3})} ${line.unit_label}`}</td><td>{money(line.unit_price_ngn)}</td><td><b>{money(line.total_ngn)}</b></td><td>{lineIndex===0?<b>{money(Number(entry.amount_ngn))}</b>:null}</td></tr>):<tr key={entry.entry_id}><td><b>{String(index+1).padStart(3,"0")}</b></td><td>{new Date(entry.created_at).toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Lagos"})}</td><td><b>{entry.reference}</b><div className="admin-muted">{entry.items_summary}</div></td><td>{entry.source==="online"?"Online":"Offline"}</td><td>{entry.payment_method||"Paystack"}</td><td colSpan={4}>Product details unavailable</td><td><b>{money(Number(entry.amount_ngn))}</b></td></tr>})}</tbody><tfoot><tr><th colSpan={9}>TOTAL PAID SALES</th><th>{money(total)}</th></tr></tfoot></table></div>}
  </section>
 </div>;
}
