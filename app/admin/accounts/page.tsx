"use client";
import { useCallback,useEffect,useMemo,useState } from "react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";

type Product={id:string;name:string;price_ngn:number;pack_size:string|null;category_id:string|null};
type Category={id:string;name:string};
type Sale={id:string;sale_date:string;product_name:string;category_name:string|null;quantity:number;unit_price_ngn:number;total_ngn:number;payment_method:string;note:string|null};
type PaidOrder={id:string;order_number:string|null;customer_name:string|null;amount_paid_ngn:number;created_at:string};
const supabase=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
const localDate=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};

export default function DailyAccountsPage(){
 const [date,setDate]=useState(localDate());const [products,setProducts]=useState<Product[]>([]);const [categories,setCategories]=useState<Category[]>([]);
 const [sales,setSales]=useState<Sale[]>([]);const [paidOrders,setPaidOrders]=useState<PaidOrder[]>([]);
 const [productId,setProductId]=useState("");const [quantity,setQuantity]=useState("1");const [unitPrice,setUnitPrice]=useState("");const [method,setMethod]=useState("cash");const [note,setNote]=useState("");
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  const [pr,cr,sr,or]=await Promise.all([
   supabase.from("products").select("id,name,price_ngn,pack_size,category_id").order("name"),
   supabase.from("product_categories").select("id,name"),
   supabase.from("sales_ledger").select("*").eq("sale_date",date).order("created_at",{ascending:false}),
   supabase.from("orders").select("id,order_number,customer_name,amount_paid_ngn,created_at").eq("payment_status","paid").gte("created_at",date+"T00:00:00").lte("created_at",date+"T23:59:59.999").order("created_at",{ascending:false})
  ]);
  if(pr.error||cr.error||sr.error||or.error){setError(pr.error?.message||cr.error?.message||sr.error?.message||or.error?.message||"Unable to load accounts.");}
  setProducts((pr.data||[]) as Product[]);setCategories((cr.data||[]) as Category[]);setSales((sr.data||[]) as Sale[]);setPaidOrders((or.data||[]) as PaidOrder[]);setLoading(false);
 },[date]);
 useEffect(()=>{void load()},[load]);
 const selected=products.find(p=>p.id===productId);
 const manualTotal=sales.reduce((s,x)=>s+Number(x.total_ngn),0);
 const onlineTotal=paidOrders.reduce((s,x)=>s+Number(x.amount_paid_ngn),0);
 const total=manualTotal+onlineTotal;
 async function addSale(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setSaving(true);setError("");setMessage("");
  try{
   if(!selected)throw new Error("Choose a product.");
   const qty=Math.floor(Number(quantity));const price=Number(unitPrice);
   if(!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0)throw new Error("Enter a valid quantity and price.");
   const category=categories.find(c=>c.id===selected.category_id);
   const {error:e1}=await supabase.from("sales_ledger").insert({sale_date:date,product_id:selected.id,product_name:selected.name,category_name:category?.name||null,quantity:qty,unit_price_ngn:price,payment_method:method,note:note.trim()||null,sale_source:"manual"});
   if(e1)throw e1;
   setMessage("Sale added to the daily account book.");setProductId("");setQuantity("1");setUnitPrice("");setNote("");await load();
  }catch(e){setError(e instanceof Error?e.message:"Unable to save sale.");}finally{setSaving(false);}
 }
 const grouped=useMemo(()=>{const map=new Map<string,Sale[]>();for(const sale of sales){const k=sale.category_name||"Other";map.set(k,[...(map.get(k)||[]),sale]);}return [...map.entries()]},[sales]);
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">STORE BOOKKEEPING</p><h1>Daily accounts</h1><p className="admin-subtitle">Record counter sales and see the day's takings in one simple account book.</p></div><button className="admin-button secondary" onClick={()=>void load()}>Refresh</button></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel" style={{marginBottom:18}}><label className="admin-field" style={{maxWidth:240}}>Account date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
   <div className="admin-grid" style={{marginTop:16}}>
    <div className="admin-stat"><span>Manual / counter sales</span><strong>{money(manualTotal)}</strong><small>{sales.length} entries</small></div>
    <div className="admin-stat"><span>Online paid orders</span><strong>{money(onlineTotal)}</strong><small>{paidOrders.length} paid orders</small></div>
    <div className="admin-stat"><span>Total recorded takings</span><strong>{money(total)}</strong><small>Manual sales + paid online orders</small></div>
   </div>
  </section>
  <section className="admin-panel" style={{marginBottom:18}}><h2 style={{marginTop:0}}>＋ Record a sale</h2><p className="admin-muted">For sales received directly in the shop or by transfer. Online paid orders are listed separately and are not entered again here.</p>
   <form onSubmit={addSale}><div className="admin-form-grid">
    <label className="admin-field">Product<select required value={productId} onChange={e=>{const id=e.target.value;setProductId(id);const p=products.find(x=>x.id===id);if(p)setUnitPrice(String(p.price_ngn));}}><option value="">Select product</option>{categories.map(c=><optgroup key={c.id} label={c.name}>{products.filter(p=>p.category_id===c.id).map(p=><option key={p.id} value={p.id}>{p.name}{p.pack_size?" · "+p.pack_size:""}</option>)}</optgroup>)}</select></label>
    <label className="admin-field">Quantity sold<input required type="number" min="1" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
    <label className="admin-field">Selling price per unit (₦)<input required type="number" min="0" step="0.01" value={unitPrice} onChange={e=>setUnitPrice(e.target.value)}/></label>
    <label className="admin-field">Payment received by<select value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="pos">POS</option><option value="other">Other</option></select></label>
    <label className="admin-field" style={{gridColumn:"1/-1"}}>Note (optional)<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional note"/></label>
   </div><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginTop:14}}><b>Line total: {money(Math.max(0,Number(quantity)||0)*Math.max(0,Number(unitPrice)||0))}</b><button className="admin-button" disabled={saving||!productId}>{saving?"Saving…":"Add sale to account book"}</button></div></form>
  </section>
  <section className="admin-panel"><h2 style={{marginTop:0}}>Sales recorded for {date}</h2>{loading?<p className="admin-muted">Loading account book…</p>:<>{grouped.map(([category,items])=><div key={category} style={{marginBottom:20}}><h3>{category}</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>QTY</th><th>UNIT PRICE</th><th>TOTAL</th><th>METHOD</th></tr></thead><tbody>{items.map(s=><tr key={s.id}><td><b>{s.product_name}</b>{s.note&&<div className="admin-muted">{s.note}</div>}</td><td>{s.quantity}</td><td>{money(Number(s.unit_price_ngn))}</td><td>{money(Number(s.total_ngn))}</td><td>{s.payment_method.replace("_"," ")}</td></tr>)}</tbody></table></div></div>)}
   <h3>Online payments verified</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>AMOUNT PAID</th><th>STATUS</th></tr></thead><tbody>{paidOrders.map(o=><tr key={o.id}><td>{o.order_number||o.id.slice(0,8)}</td><td>{o.customer_name||"Customer"}</td><td>{money(Number(o.amount_paid_ngn))}</td><td>Paid</td></tr>)}{!paidOrders.length&&<tr><td colSpan={4} className="admin-muted">No paid online orders recorded for this date.</td></tr>}</tbody></table></div>
   {!sales.length&&!paidOrders.length&&<p className="admin-muted">No sales recorded for this date yet.</p>}
  </>}</section>
 </div>;
}
