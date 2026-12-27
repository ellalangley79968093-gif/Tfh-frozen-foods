"use client";
import {useCallback,useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
type Product={id:string;name:string};
type Purchase={id:string;product_name:string;purchase_date:string;quantity:number;total_cost_ngn:number};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
export default function PurchasesPage(){
 const [products,setProducts]=useState<Product[]>([]);
 const [rows,setRows]=useState<Purchase[]>([]);
 const [productId,setProductId]=useState("");
 const [quantity,setQuantity]=useState("");
 const [amount,setAmount]=useState("");
 const [date,setDate]=useState(new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"}));
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 const load=useCallback(async()=>{
  const [p,r]=await Promise.all([
   db.from("products").select("id,name").order("name"),
   db.from("stock_purchases").select("id,product_name,purchase_date,quantity,total_cost_ngn").order("purchase_date",{ascending:false}).limit(100)
  ]);
  if(p.error)setError(p.error.message);else{setProducts((p.data||[]) as Product[]);if(!productId&&p.data?.[0])setProductId(p.data[0].id);}
  if(r.error)setError(r.error.message);else setRows((r.data||[]) as Purchase[]);
 },[productId]);
 useEffect(()=>{void load()},[load]);
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");
  const product=products.find(p=>p.id===productId);
  try{
   if(!product)throw new Error("Choose a product.");
   if(!(Number(quantity)>0)||!(Number(amount)>0))throw new Error("Enter the quantity in kilograms and the total amount spent.");
   const {data:{user}}=await db.auth.getUser();
   const {error:insertError}=await db.from("stock_purchases").insert({product_id:product.id,product_name:product.name,purchase_date:date,quantity:Number(quantity),unit:"kg",unit_weight_kg:1,total_cost_ngn:Number(amount),created_by:user?.id||null});
   if(insertError)throw insertError;
   setMessage("Purchase recorded successfully.");
   setQuantity("");setAmount("");await load();
  }catch(e){setError(e instanceof Error?e.message:"Could not save this purchase.");}finally{setBusy(false);}
 }
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">BUSINESS RECORDS</p><h1>Record a purchase</h1><p className="admin-subtitle">Whenever new products arrive, enter how many kilograms she bought and how much she paid. That's all.</p></div></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel" style={{maxWidth:760}}>
   <h2 style={{marginTop:0}}>New purchase</h2>
   <form onSubmit={save} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
    <label className="admin-field">Which product did you buy?<select required value={productId} onChange={e=>setProductId(e.target.value)}>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label className="admin-field">Date purchased<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label className="admin-field">How many kilograms?<input required min="0.001" step="0.001" type="number" value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder="e.g. 50"/></label>
    <label className="admin-field">How much did you pay? (₦)<input required min="0.01" step="0.01" type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 200000"/></label>
    <button className="admin-button" disabled={busy||!products.length} style={{gridColumn:"1/-1"}}>{busy?"Saving…":"Save purchase"}</button>
   </form>
   <p className="admin-muted" style={{marginBottom:0}}>No need to calculate cost per kilogram. Just enter the quantity and the total amount paid.</p>
  </section>
  <section className="admin-panel" style={{marginTop:20}}>
   <h2 style={{marginTop:0}}>Purchase history</h2>
   {!rows.length?<p className="admin-muted">No purchases recorded yet. Purchases entered from now on will appear here.</p>:<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",minWidth:460}}><thead><tr>{["Date","Product","Quantity bought","Amount spent"].map(x=><th key={x} style={{textAlign:"left",padding:10,borderBottom:"1px solid #e2eaf0"}}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id}><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.purchase_date}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.product_name}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{Number(r.quantity).toLocaleString("en-NG")} kg</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{money(r.total_cost_ngn)}</td></tr>)}</tbody></table></div>}
  </section>
 </div>;
}
