"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
type Product={id:string;name:string;price_ngn:number;pack_size:string|null;category_id:string|null};
type Category={id:string;name:string};
type Entry={entry_id:string;sale_date:string;created_at:string;source:"online"|"offline";source_label:string;reference:string;customer_name:string|null;items_summary:string;amount_ngn:number;payment_method:string|null;payment_status:string;item_count:number};
type Closing={sale_date:string;total_amount_ngn:number;online_total_ngn:number;offline_total_ngn:number;online_count:number;offline_count:number;total_count:number;closed_at:string};
type Line={product_id:string;quantity:string;unit_price_ngn:string};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
const lagosDate=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const blankLine=():Line=>({product_id:"",quantity:"1",unit_price_ngn:""});
export default function DailyAccountsPage(){
 const [date,setDate]=useState(lagosDate());const [products,setProducts]=useState<Product[]>([]);const [categories,setCategories]=useState<Category[]>([]);
 const [entries,setEntries]=useState<Entry[]>([]);const [closing,setClosing]=useState<Closing|null>(null);
 const [lines,setLines]=useState<Line[]>([blankLine()]);const [method,setMethod]=useState("cash");const [customer,setCustomer]=useState("");const [phone,setPhone]=useState("");const [note,setNote]=useState("");
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [closingBusy,setClosingBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  const [pr,cr,er,cl]=await Promise.all([
   db.from("products").select("id,name,price_ngn,pack_size,category_id").order("name"),
   db.from("product_categories").select("id,name").order("sort_order"),
   db.from("sales_book_entries").select("*").eq("sale_date",date).order("created_at",{ascending:true}),
   db.from("daily_sales_closings").select("*").eq("sale_date",date).maybeSingle()
  ]);
  const issue=pr.error||cr.error||er.error||cl.error;
  if(issue)setError(issue.message);
  setProducts((pr.data||[]) as Product[]);setCategories((cr.data||[]) as Category[]);setEntries((er.data||[]) as Entry[]);setClosing((cl.data||null) as Closing|null);setLoading(false);
 },[date]);
 useEffect(()=>{void load()},[load]);
 const online=entries.filter(x=>x.source==="online");const offline=entries.filter(x=>x.source==="offline");
 const onlineTotal=online.reduce((a,x)=>a+Number(x.amount_ngn||0),0);const offlineTotal=offline.reduce((a,x)=>a+Number(x.amount_ngn||0),0);const total=onlineTotal+offlineTotal;
 const lineTotal=useMemo(()=>lines.reduce((sum,line)=>sum+(Math.max(0,Number(line.quantity)||0)*Math.max(0,Number(line.unit_price_ngn)||0)),0),[lines]);
 function updateLine(index:number,patch:Partial<Line>){setLines(old=>old.map((line,i)=>i===index?{...line,...patch}:line))}
 function chooseProduct(index:number,id:string){const p=products.find(x=>x.id===id);updateLine(index,{product_id:id,unit_price_ngn:p?String(p.price_ngn):""})}
 async function addSale(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setSaving(true);setError("");setMessage("");
  try{
   const valid=lines.filter(x=>x.product_id);
   if(!valid.length)throw new Error("Add at least one product.");
   const payload=valid.map(line=>{const p=products.find(x=>x.id===line.product_id);const qty=Math.floor(Number(line.quantity));const price=Number(line.unit_price_ngn);if(!p||qty<1||!Number.isInteger(qty)||!Number.isFinite(price)||price<0)throw new Error("Check each product, quantity and selling price.");const category=categories.find(c=>c.id===p.category_id);return {product_id:p.id,product_name:p.name,category_name:category?.name||null,quantity:qty,unit_price_ngn:price,total_ngn:qty*price,payment_method:method,sale_source:"manual",sale_date:date,note:note.trim()||null,customer_name:customer.trim()||null,customer_phone:phone.trim()||null,sale_group_id:""}});
   const groupId=crypto.randomUUID();const {data:{user}}=await db.auth.getUser();
   const rows=payload.map(x=>({...x,sale_group_id:groupId,created_by:user?.id||null}));
   const {error}=await db.from("sales_ledger").insert(rows);if(error)throw error;
   setMessage("Offline sale added. It is now included in the same daily sales register.");setLines([blankLine()]);setCustomer("");setPhone("");setNote("");await load();
  }catch(e){setError(e instanceof Error?e.message:"Unable to save this sale.");}finally{setSaving(false)}
 }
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
  <section className="admin-panel" style={{marginBottom:18}}>
   <h2 style={{marginTop:0}}>＋ Add an offline sale</h2><p className="admin-muted">Add everything sold to one customer in one entry. The system calculates each line and the full sale automatically.</p>
   <form onSubmit={addSale}>
    {lines.map((line,index)=><div key={index} style={{display:"grid",gridTemplateColumns:"minmax(0,2fr) minmax(75px,.7fr) minmax(115px,1fr) auto",gap:10,alignItems:"end",padding:"12px 0",borderBottom:"1px solid #edf1f4"}}>
     <label className="admin-field">Product<select required value={line.product_id} onChange={e=>chooseProduct(index,e.target.value)}><option value="">Choose product</option>{categories.map(c=><optgroup key={c.id} label={c.name}>{products.filter(p=>p.category_id===c.id).map(p=><option key={p.id} value={p.id}>{p.name}{p.pack_size?" · "+p.pack_size:""}</option>)}</optgroup>)}{products.filter(p=>!p.category_id).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
     <label className="admin-field">Qty<input required type="number" min="1" step="1" value={line.quantity} onChange={e=>updateLine(index,{quantity:e.target.value})}/></label>
     <label className="admin-field">Unit price (₦)<input required type="number" min="0" step="0.01" value={line.unit_price_ngn} onChange={e=>updateLine(index,{unit_price_ngn:e.target.value})}/></label>
     <button type="button" className="admin-button danger" disabled={lines.length===1} onClick={()=>setLines(old=>old.filter((_,i)=>i!==index))}>Remove</button>
    </div>)}
    <button type="button" className="admin-button secondary" style={{marginTop:12}} onClick={()=>setLines(old=>[...old,blankLine()])}>＋ Add another product</button>
    <div className="admin-form-grid" style={{marginTop:16}}>
     <label className="admin-field">Payment received by<select value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="pos">POS</option><option value="other">Other</option></select></label>
     <label className="admin-field">Customer name (optional)<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Customer name"/></label>
     <label className="admin-field">Customer phone (optional)<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number"/></label>
     <label className="admin-field">Note (optional)<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Receipt or sale note"/></label>
    </div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginTop:18}}><div><span className="admin-muted">Sale total</span><div style={{fontSize:25,fontWeight:800}}>{money(lineTotal)}</div></div><button className="admin-button" disabled={saving||!lines.some(x=>x.product_id)}>{saving?"Saving sale…":"Save offline sale"}</button></div>
   </form>
  </section>
  <section className="admin-panel">
   <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><h2 style={{marginTop:0}}>All sales · {date}</h2><span className="admin-muted">Serial numbers are shared by online and offline sales.</span></div>
   {loading?<p className="admin-muted">Loading sales register…</p>:entries.length===0?<p className="admin-muted">No paid sales recorded for this date yet.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>NO.</th><th>TIME</th><th>SALE / CUSTOMER</th><th>TYPE</th><th>PAYMENT</th><th>AMOUNT</th></tr></thead><tbody>{entries.map((entry,index)=><tr key={entry.entry_id}><td><b>{String(index+1).padStart(3,"0")}</b></td><td>{new Date(entry.created_at).toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Lagos"})}</td><td><b>{entry.reference}</b><div className="admin-muted">{entry.items_summary}</div>{entry.customer_name&&<div className="admin-muted">{entry.customer_name}</div>}</td><td><span style={{display:"inline-block",padding:"5px 8px",borderRadius:20,background:entry.source==="online"?"#e9f4fa":"#eef7ee",color:entry.source==="online"?"#12618a":"#27643a",fontSize:11,fontWeight:700}}>{entry.source==="online"?"Online":"Offline"}</span></td><td>{(entry.payment_method||"Paystack").replace("_"," ")}</td><td><b>{money(Number(entry.amount_ngn))}</b><div className="admin-muted">Paid</div></td></tr>)}</tbody><tfoot><tr><th colSpan={5}>TOTAL PAID SALES</th><th>{money(total)}</th></tr></tfoot></table></div>}
  </section>
 </div>;
}
