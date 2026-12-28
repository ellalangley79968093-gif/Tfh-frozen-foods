"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
type Sale={id:string;sale_date:string;product_id:string|null;product_name:string;quantity:number;total_ngn:number;unit_cost_ngn:number};
type OnlineOrder={id:string;order_number:string;created_at:string;product_subtotal_ngn:number;delivery_fee_ngn:number};
type OrderItem={id:string;order_id:string;product_id:string|null;product_name:string;quantity:number;line_total_ngn:number};
type Purchase={id:string;product_id:string|null;purchase_date:string;product_name:string;quantity:number;unit:string;unit_weight_kg:number|null;total_cost_ngn:number};
type Expense={id:string;expense_date:string;description:string;category:string;amount_ngn:number};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
const currentMonth=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit"}).format(new Date());
const lagosDay=(v:string)=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(v));
export default function MonthlyReportsPage(){
 const [month,setMonth]=useState(currentMonth());
 const [sales,setSales]=useState<Sale[]>([]);const [orders,setOrders]=useState<OnlineOrder[]>([]);
 const [items,setItems]=useState<OrderItem[]>([]);const [purchases,setPurchases]=useState<Purchase[]>([]);const [expenses,setExpenses]=useState<Expense[]>([]);
 const [description,setDescription]=useState("");const [category,setCategory]=useState("other");const [amount,setAmount]=useState("");
 const [expenseDate,setExpenseDate]=useState(new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"}));
 const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [message,setMessage]=useState("");
 const [from,to]=useMemo(()=>{const [y,m]=month.split("-").map(Number);return [month+"-01",new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)]},[month]);
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  const [s,o,p,e]=await Promise.all([
   db.from("sales_ledger").select("id,sale_date,product_id,product_name,quantity,total_ngn,unit_cost_ngn").gte("sale_date",from).lte("sale_date",to).is("order_id",null).is("archived_at",null).order("sale_date"),
   db.from("orders").select("id,order_number,created_at,product_subtotal_ngn,delivery_fee_ngn").eq("payment_status","verified").is("archived_at",null).gte("created_at",from+"T00:00:00+01:00").lte("created_at",to+"T23:59:59+01:00").order("created_at"),
   db.from("stock_purchases").select("id,product_id,purchase_date,product_name,quantity,unit,unit_weight_kg,total_cost_ngn").lte("purchase_date",to).is("archived_at",null).order("purchase_date"),
   db.from("business_expenses").select("id,expense_date,description,category,amount_ngn").gte("expense_date",from).lte("expense_date",to).is("archived_at",null).order("expense_date")
  ]);
  const issue=s.error||o.error||p.error||e.error;
  if(issue)setError(issue.message);
  const orderRows=(o.data||[]) as OnlineOrder[];setSales((s.data||[]) as Sale[]);setOrders(orderRows);setPurchases((p.data||[]) as Purchase[]);setExpenses((e.data||[]) as Expense[]);
  if(orderRows.length){const {data:oi,error:oiError}=await db.from("order_items").select("id,order_id,product_id,product_name,quantity,line_total_ngn").in("order_id",orderRows.map(x=>x.id));if(oiError)setError(oiError.message);setItems((oi||[]) as OrderItem[])}else setItems([]);
  setLoading(false);
 },[from,to]);
 useEffect(()=>{void load()},[load]);
 const purchaseSpend=purchases.filter(p=>p.purchase_date>=from&&p.purchase_date<=to).reduce((n,x)=>n+Number(x.total_cost_ngn||0),0);
 const expenseSpend=expenses.reduce((n,x)=>n+Number(x.amount_ngn||0),0);
 const onlineRevenue=orders.reduce((n,x)=>n+Number(x.product_subtotal_ngn||0),0);
 const offlineRevenue=sales.reduce((n,x)=>n+Number(x.total_ngn||0),0);
 const revenue=onlineRevenue+offlineRevenue;
 const costFor=(productId:string|null,day:string)=>{if(!productId)return null;const rows=purchases.filter(p=>p.product_id===productId&&p.purchase_date<=day);const kg=rows.reduce((n,p)=>n+Number(p.quantity||0)*(p.unit==="carton"?Number(p.unit_weight_kg||0):1),0);const cost=rows.reduce((n,p)=>n+Number(p.total_cost_ngn||0),0);return kg>0?cost/kg:null};
 const offlineCogs=sales.reduce((n,s)=>n+Number(s.unit_cost_ngn||0)*Number(s.quantity||0),0);
 const onlineCogs=items.reduce((n,i)=>{const order=orders.find(o=>o.id===i.order_id);if(!order)return n;const c=costFor(i.product_id,lagosDay(order.created_at));return n+(c===null?0:c*Number(i.quantity||0))},0);
 const cogs=offlineCogs+onlineCogs;const grossProfit=revenue-cogs;const netProfit=grossProfit-expenseSpend;
 const missingCost=[...sales.filter(s=>costFor(s.product_id,s.sale_date)===null),...items.filter(i=>{const o=orders.find(x=>x.id===i.order_id);return !o||costFor(i.product_id,lagosDay(o.created_at))===null})].length;
 async function addExpense(ev:React.FormEvent<HTMLFormElement>){ev.preventDefault();setBusy(true);setError("");setMessage("");try{if(!description.trim()||!(Number(amount)>0))throw new Error("Enter an expense description and a valid amount.");const {data:{user}}=await db.auth.getUser();const {error}=await db.from("business_expenses").insert({expense_date:expenseDate,description:description.trim(),category,amount_ngn:Number(amount),created_by:user?.id||null});if(error)throw error;setDescription("");setAmount("");setMessage("Business expense saved.");await load()}catch(e){setError(e instanceof Error?e.message:"Could not save expense.")}finally{setBusy(false)}}
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">TFH BUSINESS MANAGER</p><h1>Monthly performance</h1><p className="admin-subtitle">See what the business sold, spent buying products and earned after costs.</p></div><button className="admin-button secondary" onClick={()=>void load()}>↻ Refresh</button></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel" style={{marginBottom:18}}>
   <label className="admin-field" style={{maxWidth:240}}>Choose month<input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label>
   <div className="admin-grid" style={{marginTop:18}}>
    <div className="admin-stat"><span>Total sales revenue</span><strong>{money(revenue)}</strong><small>Online {money(onlineRevenue)} · Offline {money(offlineRevenue)}</small></div>
    <div className="admin-stat"><span>Cost of products sold</span><strong>{money(cogs)}</strong><small>Estimated from recorded purchases</small></div>
    <div className="admin-stat"><span>Gross profit</span><strong>{money(grossProfit)}</strong><small>Sales less cost of products sold</small></div>
    <div className="admin-stat"><span>Business expenses</span><strong>{money(expenseSpend)}</strong><small>{expenses.length} expense records</small></div>
    <div className="admin-stat"><span>Estimated net profit</span><strong style={{color:netProfit>=0?"#16804a":"#b42318"}}>{money(netProfit)}</strong><small>Gross profit less expenses</small></div>
    <div className="admin-stat"><span>Stock purchases this month</span><strong>{money(purchaseSpend)}</strong><small>Shown separately from cost of goods sold</small></div>
   </div>
   <p className="admin-muted" style={{marginTop:16}}>Offline sale costs are saved at the time each sale is entered. Online order costs are estimated using the weighted average recorded purchase cost up to each order date. Carton quantities are converted to kilograms automatically. Record every new purchase to keep the estimates useful. {missingCost>0?missingCost+" sale line(s) have no matching purchase record yet, so their product cost is not included.":"All listed sale lines have a matching purchase-cost record."}</p>
  </section>
  <section className="admin-panel" style={{marginBottom:18}}>
   <h2 style={{marginTop:0}}>＋ Record a business expense</h2><p className="admin-muted">For transport, electricity, packaging and other running costs.</p>
   <form onSubmit={addExpense} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12,alignItems:"end"}}>
    <label className="admin-field">What was the expense for?<input required value={description} onChange={e=>setDescription(e.target.value)} placeholder="e.g. Generator fuel"/></label>
    <label className="admin-field">Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="transport">Transport / delivery</option><option value="electricity">Electricity</option><option value="fuel">Fuel</option><option value="packaging">Packaging</option><option value="rent">Rent</option><option value="other">Other</option></select></label>
    <label className="admin-field">Amount paid (₦)<input required min="0.01" step="0.01" type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 15000"/></label>
    <label className="admin-field">Date<input required type="date" value={expenseDate} onChange={e=>setExpenseDate(e.target.value)}/></label>
    <button className="admin-button" disabled={busy}>{busy?"Saving…":"Save expense"}</button>
   </form>
  </section>
  <section className="admin-panel" style={{marginBottom:18}}>
   <h2 style={{marginTop:0}}>Sales recorded for {month}</h2>
   {loading?<p className="admin-muted">Loading monthly records…</p>:!orders.length&&!sales.length?<p className="admin-muted">No sales recorded for this month yet.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Date</th><th>Reference / product</th><th>Type</th><th>Amount</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{new Date(o.created_at).toLocaleDateString("en-NG",{timeZone:"Africa/Lagos"})}</td><td>{o.order_number}</td><td>Online · paid</td><td><b>{money(Number(o.product_subtotal_ngn))}</b></td></tr>)}{sales.map(s=><tr key={s.id}><td>{s.sale_date}</td><td>{s.product_name} × {s.quantity} kg</td><td>Offline</td><td><b>{money(Number(s.total_ngn))}</b></td></tr>)}</tbody></table></div>}
  </section>
  <section className="admin-panel">
   <h2 style={{marginTop:0}}>Purchases and expenses</h2>
   {loading?<p className="admin-muted">Loading records…</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th></tr></thead><tbody>{purchases.filter(p=>p.purchase_date>=from&&p.purchase_date<=to).map(p=><tr key={p.id}><td>{p.purchase_date}</td><td>{p.product_name} · {p.quantity} {p.unit==="carton"?"carton(s)":"kg"}{p.unit==="carton"?" · "+Number(p.unit_weight_kg||0)+"kg each":""}</td><td>Product purchase</td><td><b>{money(Number(p.total_cost_ngn))}</b></td></tr>)}{expenses.map(e=><tr key={e.id}><td>{e.expense_date}</td><td>{e.description}</td><td>Business expense</td><td><b>{money(Number(e.amount_ngn))}</b></td></tr>)}</tbody></table></div>}
  </section>
 </div>;
}
