"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
import {canManageArchive} from "../../../lib/admin-permissions";
type Product={id:string;name:string};
type Purchase={id:string;product_id:string|null;product_name:string;purchase_date:string;quantity:number;unit:string;unit_weight_kg:number|null;total_cost_ngn:number};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
export default function PurchasesPage(){
 const [products,setProducts]=useState<Product[]>([]);const [rows,setRows]=useState<Purchase[]>([]);
 const [productId,setProductId]=useState("");const [quantity,setQuantity]=useState("");const [unit,setUnit]=useState("kg");const [cartonWeight,setCartonWeight]=useState("10");const [amount,setAmount]=useState("");
 const [date,setDate]=useState(new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"}));const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");const [canArchive,setCanArchive]=useState(false);const [editingId,setEditingId]=useState<string|null>(null);
 const product=products.find(p=>p.id===productId);
 const suggestedWeight=useMemo(()=>{const n=(product?.name||"").toLowerCase();if(n.includes("titus"))return "20";if(n.includes("chicken")||n.includes("turkey"))return "10";return "";},[product]);
 const load=useCallback(async()=>{
  const [p,r]=await Promise.all([db.from("products").select("id,name").is("archived_at",null).order("name"),db.from("stock_purchases").select("id,product_id,product_name,purchase_date,quantity,unit,unit_weight_kg,total_cost_ngn").is("archived_at",null).order("purchase_date",{ascending:false}).limit(100)]);
  if(p.error)setError(p.error.message);else{setProducts((p.data||[]) as Product[]);if(!productId&&p.data?.[0])setProductId(p.data[0].id);}
  if(r.error)setError(r.error.message);else setRows((r.data||[]) as Purchase[]);
 },[productId]);
 useEffect(()=>{void load()},[load]);
 useEffect(()=>{void canManageArchive(db).then(setCanArchive)},[]);
 useEffect(()=>{if(unit==="carton"&&!editingId)setCartonWeight(suggestedWeight)},[unit,suggestedWeight,editingId]);
 function startEdit(row:Purchase & {id:string;product_id:string|null}){setEditingId(row.id);setProductId(row.product_id||"");setDate(row.purchase_date);setUnit(row.unit);setQuantity(String(row.quantity));setCartonWeight(String(row.unit_weight_kg||10));setAmount(String(row.total_cost_ngn));setMessage("Editing purchase "+row.product_name);window.scrollTo({top:0,behavior:"smooth"});}
 async function archivePurchase(row:Purchase & {id:string}){const reason=window.prompt("Why are you archiving this stock purchase?","Test entry / entered in error");if(reason===null)return;if(!window.confirm("Move this purchase to Archived Records? It will be excluded from cost calculations."))return;const {data:{user}}=await db.auth.getUser();const {error}=await db.from("stock_purchases").update({archived_at:new Date().toISOString(),archived_by:user?.id||null,archive_reason:reason.trim()||"Archived by administrator"}).eq("id",row.id);if(error){setError(error.message);return;}setMessage("Purchase moved to Archived Records. Cost calculations will exclude it.");if(editingId===row.id)setEditingId(null);await load();}
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");
  try{
   if(!product)throw new Error("Choose a product.");
   const count=Number(quantity),weight=unit==="carton"?Number(cartonWeight):1;
   if(!(count>0)||!(Number(amount)>0)||!(weight>0))throw new Error("Enter a valid quantity, carton weight and total amount paid.");
   const {data:{user}}=await db.auth.getUser();
   const values={product_id:product.id,product_name:product.name,purchase_date:date,quantity:count,unit,unit_weight_kg:weight,total_cost_ngn:Number(amount),created_by:user?.id||null};
   const result=editingId?await db.from("stock_purchases").update(values).eq("id",editingId):await db.from("stock_purchases").insert(values);
   if(result.error)throw result.error;
   setMessage(editingId?"Purchase updated. Previous details are retained in the audit history.":"Purchase recorded successfully.");setEditingId(null);setQuantity("");setAmount("");await load();
  }catch(e){setError(e instanceof Error?e.message:"Could not save this purchase.");}finally{setBusy(false);}
 }
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">BUSINESS RECORDS</p><h1>Record a purchase</h1><p className="admin-subtitle">Enter the number of kilograms or cartons received and the total amount paid.</p></div></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel" style={{maxWidth:760}}>
   <h2 style={{marginTop:0}}>{editingId?"Edit stock purchase":"New stock purchase"}</h2>{editingId&&<button type="button" className="admin-button secondary" onClick={()=>{setEditingId(null);setQuantity("");setAmount("");}}>Cancel editing</button>}
   <form onSubmit={save} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
    <label className="admin-field">Product<select required value={productId} onChange={e=>setProductId(e.target.value)}>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label className="admin-field">Date purchased<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label className="admin-field">Purchase unit<select value={unit} onChange={e=>setUnit(e.target.value)}><option value="kg">Kilograms</option><option value="carton">Cartons</option></select></label>
    <label className="admin-field">{unit==="carton"?"Number of cartons":"Quantity in kilograms"}<input required min="0.001" step="0.001" type="number" value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder={unit==="carton"?"e.g. 5":"e.g. 50"}/></label>
    {unit==="carton"&&<label className="admin-field">Kilograms in each carton<input required min="0.001" step="0.001" type="number" value={cartonWeight} onChange={e=>setCartonWeight(e.target.value)} placeholder="Enter carton weight"/></label>}
    <label className="admin-field">Total amount paid (₦)<input required min="0.01" step="0.01" type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 50000"/></label>
    <button className="admin-button" disabled={busy||!products.length} style={{gridColumn:"1/-1"}}>{busy?"Saving…":editingId?"Save purchase changes":"Save purchase"}</button>
   </form>
   {unit==="carton"&&<p className="admin-muted" style={{marginBottom:8}}>Known carton sizes: Chicken 10kg · Turkey 10kg · Titus fish 20kg. Check the weight shown before saving; you can change it for another product.</p>}
   <p className="admin-muted" style={{marginBottom:0}}>The system converts cartons into kilograms for stock-cost and profit calculations. It does not treat the full purchase amount as a same-day expense.</p>
  </section>
  <section className="admin-panel" style={{marginTop:20}}>
   <h2 style={{marginTop:0}}>Purchase history</h2>
   {!rows.length?<p className="admin-muted">No purchases recorded yet.</p>:<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",minWidth:500}}><thead><tr>{["Date","Product","Quantity received","Amount spent","Actions"].map(x=><th key={x} style={{textAlign:"left",padding:10,borderBottom:"1px solid #e2eaf0"}}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id}><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.purchase_date}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{r.product_name}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{Number(r.quantity).toLocaleString("en-NG")} {r.unit==="carton"?"carton(s)":"kg"}{r.unit==="carton"?" · "+Number(r.unit_weight_kg||0)+"kg each":""}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}>{money(r.total_cost_ngn)}</td><td style={{padding:10,borderBottom:"1px solid #edf1f4"}}><details style={{position:"relative"}}><summary aria-label={"More actions for "+r.product_name+" purchase"} style={{listStyle:"none",cursor:"pointer",border:"1px solid #d5e0e8",borderRadius:9,padding:"7px 12px",fontSize:20,lineHeight:1,color:"#183347",width:"fit-content"}}>⋮</summary><div style={{position:"absolute",right:0,top:"calc(100% + 5px)",zIndex:20,minWidth:155,background:"#fff",border:"1px solid #d5e0e8",borderRadius:10,boxShadow:"0 8px 24px rgba(15,35,50,.14)",padding:7,display:"grid",gap:5}}><button type="button" className="admin-button secondary" onClick={e=>{const d=e.currentTarget.closest("details");if(d)d.open=false;startEdit(r)}}>Edit purchase</button>{canArchive&&<button type="button" className="admin-button danger" onClick={e=>{const d=e.currentTarget.closest("details");if(d)d.open=false;void archivePurchase(r)}}>Archive purchase</button>}</div></details></td></tr>)}</tbody></table></div>}
  </section>
 </div>;
}
