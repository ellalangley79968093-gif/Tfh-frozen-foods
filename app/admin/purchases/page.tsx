"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
type Product={id:string;name:string};
type Purchase={id:string;product_name:string;purchase_date:string;quantity:number;unit:string;unit_weight_kg:number|null;total_cost_ngn:number;supplier_name:string|null;created_at:string};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
export default function PurchasesPage(){
 const [products,setProducts]=useState<Product[]>([]);
 const [rows,setRows]=useState<Purchase[]>([]);
 const [productId,setProductId]=useState("");
 const [quantity,setQuantity]=useState("1");
 const [unit,setUnit]=useState("kg");
 const [weight,setWeight]=useState("");
 const [cost,setCost]=useState("");
 const [date,setDate]=useState(new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"}));
 const [supplier,setSupplier]=useState("");
 const [note,setNote]=useState("");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 const load=useCallback(async()=>{
  const [p,r]=await Promise.all([
   db.from("products").select("id,name").order("name"),
   db.from("stock_purchases").select("*").order("purchase_date",{ascending:false}).limit(100)
  ]);
  if(p.error)setError(p.error.message);else{setProducts((p.data||[]) as Product[]);if(!productId&&p.data?.[0])setProductId(p.data[0].id);}
  if(r.error)setError(r.error.message);else setRows((r.data||[]) as Purchase[]);
 },[productId]);
 useEffect(()=>{void load()},[load]);
 const totalKg=useMemo(()=>{const q=Number(quantity)||0;return unit==="kg"?q:weight?(q*Number(weight)):0;},[quantity,unit,weight]);
 const costPerKg=totalKg>0&&Number(cost)>=0?Number(cost)/totalKg:0;
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");
  const product=products.find(p=>p.id===productId);
  try{
   if(!product)throw new Error("Choose a product.");
   if(!(Number(quantity)>0)||!(Number(cost)>=0))throw new Error("Enter a valid quantity and purchase amount.");
   if(unit!=="kg"&&!(Number(weight)>0))throw new Error("Enter the kilogram weight represented by this carton, pack, bag or crate.");
   const {data:{user}}=await db.auth.getUser();
   const {error:insertError}=await db.from("stock_purchases").insert({product_id:product.id,product_name:product.name,purchase_date:date,quantity:Number(quantity),unit,unit_weight_kg:unit==="kg"?1:Number(weight),total_cost_ngn:Number(cost),supplier_name:supplier.trim()||null,note:note.trim()||null,created_by:user?.id||null});
   if(insertError)throw insertError;
   setMessage("Purchase saved. The purchase cost has been added to the product's cost history.");
   setQuantity("1");setCost("");setWeight("");setSupplier("");setNote("");await load();
  }catch(e){setError(e instanceof Error?e.message:"Could not save this purchase.");}finally{setBusy(false);}
 }
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">BUSINESS MANAGER</p><h1>Record a purchase</h1><p className="admin-subtitle">Enter a product's purchase cost whenever fresh stock arrives. No need to count the freezer stock here.</p></div></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel" style={{maxWidth:820}}>
   <h2 style={{marginTop:0}}>New stock purchase</h2>
   <form onSubmit={save} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
    <label className="admin-field">Product<select required value={productId} onChange={e=>setProductId(e.target.value)}>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label className="admin-field">Purchase date<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label className="admin-field">Quantity purchased<input required min="0.001" step="0.001" type="number" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
    <label className="admin-field">Purchase unit<select value={unit} onChange={e=>setUnit(e.target.value)}><option value="kg">Kilogram (kg)</option><option value="carton">Carton</option><option value="pack">Pack</option><option value="piece">Piece</option><option value="bag">Bag</option><option value="crate">Crate</option><option value="other">Other</option></select></label>
    {unit!=="kg"&&<label className="admin-field">Kilograms per unit<input required min="0.001" step="0.001" type="number" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="e.g. 10 for a 10kg carton"/></label>}
    <label className="admin-field">Total amount paid (₦)<input required min="0" step="0.01" type="number" value={cost} onChange={e=>setCost(e.target.value)} placeholder="e.g. 50000"/></label>
    <label className="admin-field">Supplier (optional)<input value={supplier} onChange={e=>setSupplier(e.target.value)} placeholder="Supplier name"/></label>
    <label className="admin-field">Note (optional)<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Any purchase details"/></label>
    <div style={{gridColumn:"1/-1",background:"#f2f8fc",borderRadius:12,padding:14,color:"#183347"}}>
     <b>Purchase calculation</b><p style={{margin:"7px 0 0"}}>Total weight: <b>{totalKg>0?totalKg.toLocaleString("en-NG")+" kg":"Enter quantity and weight"}</b></p><p style={{margin:"5px 0 0"}}>Estimated cost per kg: <b>{totalKg>0?money(costPerKg):"—"}</b></p>
    </div>
    <button className="admin-button" disabled={busy||!products.length} style={{gridColumn:"1/-1"}}>{busy?"Saving purchase…":"Save purchase"}</button>
   </form>
  </section>
  <section className="admin-panel" style={{marginTop:20}}>
   <h2 style={{marginTop:0}}>Recent purchase history</h2>
   {!rows.length?<p className="admin-muted">No purchases have been recorded yet. Each new purchase will appear here.</p>:<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",minWidth:650}}><thead><tr>{["Date","Product","Quantity","Purchase amount","Cost per kg"].map(x=><th key={x} style={{textAlign:"left",padding:10,borderBottom:"1px solid #e2eaf0"}}>{x}</th>)}</tr></thead><tbody>{rows.map(r=>{const kg=r.quantity*(r.unit_weight_kg||1);return <tr key={r.id}><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.purchase_date}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.product_name}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.quantity} {r.unit}{r.unit!=="kg"?" ("+kg+" kg)":""}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{money(r.total_cost_ngn)}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{kg>0?money(r.total_cost_ngn/kg):"—"}</td></tr>})}</tbody></table></div>}
  </section>
 </div>;
}
