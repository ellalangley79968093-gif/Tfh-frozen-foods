"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";
type Product={id:string;name:string;price_ngn:number;category_id:string|null;category_name?:string};
type Purchase={product_id:string|null;purchase_date:string;quantity:number;unit:string;unit_weight_kg:number|null;total_cost_ngn:number};
const db=createSupabaseBrowserClient();const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG",{maximumFractionDigits:2});
const today=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"});
function parseSaleQuantity(raw:string){const s=raw.trim().toLowerCase();if(!s)return null;let n:number|null=null;
 const words:Record<string,number>={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
 if(s==="full"||s.startsWith("full "))n=1;
 else if(s==="half"||s.startsWith("half "))n=0.5;
 else if(s==="quarter"||s.startsWith("quarter "))n=0.25;
 else {const half=s.match(/^(one|two|three|four|five) and a half\b/);const numeric=s.match(/\d+(?:\.\d+)?/);const word=s.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/);if(half)n=words[half[1]]+0.5;else if(numeric)n=Number(numeric[0]);else if(word)n=words[word[1]];}
 if(n===null||!Number.isFinite(n)||n<=0)return null;
 if(/(?:\bgrams?\b|g\b)/.test(s))n=n/1000;
 return n;
}
function isKilogramQuantity(raw:string){return /(?:\bkg\b|\bkilograms?\b|\bgrams?\b|g\b)/i.test(raw);}
export default function OfflineSalesPage(){
 const [products,setProducts]=useState<Product[]>([]);const [purchases,setPurchases]=useState<Purchase[]>([]);
 const [productId,setProductId]=useState("");const [quantity,setQuantity]=useState("1 kg");const [unitPrice,setUnitPrice]=useState("");const [date,setDate]=useState(today());const [method,setMethod]=useState("cash");const [customer,setCustomer]=useState("");const [phone,setPhone]=useState("");const [note,setNote]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
 const product=products.find(p=>p.id===productId);
 const load=useCallback(async()=>{const [p,c]=await Promise.all([db.from("products").select("id,name,price_ngn,category_id,product_categories(name)").order("name"),db.from("stock_purchases").select("product_id,purchase_date,quantity,unit,unit_weight_kg,total_cost_ngn").order("purchase_date")]);if(p.error)setError(p.error.message);else{const rows=(p.data||[]) as any[];const list=rows.map(x=>({...x,category_name:x.product_categories?.name||""})) as Product[];setProducts(list);if(!productId&&list[0]){setProductId(list[0].id);setUnitPrice(String(list[0].price_ngn));}}if(c.error)setError(c.error.message);else setPurchases((c.data||[]) as Purchase[])},[productId]);
 useEffect(()=>{void load()},[load]);
 useEffect(()=>{if(product)setUnitPrice(String(product.price_ngn))},[productId,product?.price_ngn]);
 const unitCost=useMemo(()=>{if(!productId)return null;const list=purchases.filter(p=>p.product_id===productId&&p.purchase_date<=date);const kg=list.reduce((n,p)=>n+Number(p.quantity||0)*(p.unit==="carton"?Number(p.unit_weight_kg||0):1),0);const cost=list.reduce((n,p)=>n+Number(p.total_cost_ngn||0),0);return kg>0?cost/kg:null},[purchases,productId,date]);
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");try{if(!product)throw new Error("Choose a product.");const qty=parseSaleQuantity(quantity),price=Number(unitPrice);if(qty===null)throw new Error("Enter the quantity sold, for example 0.5 kg, 2 kg, 4 pieces, half crate or one crate.");if(!(price>0))throw new Error("Enter a valid unit price for the quantity entered.");if(isKilogramQuantity(quantity)&&unitCost===null)throw new Error("Record a purchase for this product first so the kilogram sale has a proper cost calculation.");const {data:{user}}=await db.auth.getUser();const {error:insertError}=await db.from("sales_ledger").insert({sale_date:date,product_id:product.id,product_name:product.name,category_name:product.category_name||null,quantity:qty,quantity_label:quantity.trim(),unit_price_ngn:price,payment_method:method,sale_source:"manual",note:[note.trim(),isKilogramQuantity(quantity)?"": "Cost of goods for this non-kilogram quantity needs a unit/weight conversion before profit can be finalized."].filter(Boolean).join(" · ")||null,created_by:user?.id||null,customer_name:customer.trim()||null,customer_phone:phone.trim()||null,unit_cost_ngn:isKilogramQuantity(quantity)?unitCost:0});if(insertError)throw insertError;setMessage("Offline sale recorded. It will be included in the monthly performance report.");setQuantity("1 kg");setCustomer("");setPhone("");setNote("");await load()}catch(e){setError(e instanceof Error?e.message:"Could not record this sale.")}finally{setBusy(false)}}
 return <div><header className="admin-page-head"><div><p className="admin-kicker">DAILY SALES BOOK</p><h1>Record an offline sale</h1><p className="admin-subtitle">Enter sales made in person or by phone. Type the quantity exactly as the customer bought it: 0.5 kg, 2 kg, 4 pieces, half crate, one crate, etc. For grams, 250g is stored as 0.25 kg.</p></div></header>
 {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
 <section className="admin-panel" style={{maxWidth:800}}><h2 style={{marginTop:0}}>New walk-in / offline sale</h2><form onSubmit={save} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:14}}>
 <label className="admin-field">Product<select required value={productId} onChange={e=>setProductId(e.target.value)}>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 <label className="admin-field">Sale date<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label className="admin-field">Quantity sold<input required type="text" value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder="e.g. 0.5 kg, 4 pieces, half crate"/></label>
 <label className="admin-field">Unit price for that quantity (₦)<input required type="number" min="0.01" step="0.01" value={unitPrice} onChange={e=>setUnitPrice(e.target.value)}/></label>
 <label className="admin-field">Payment received by<select value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="pos">POS</option><option value="other">Other</option></select></label>
 <label className="admin-field">Customer name (optional)<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Customer name"/></label>
 <label className="admin-field">Customer phone (optional)<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number"/></label>
 <label className="admin-field" style={{gridColumn:"1/-1"}}>Note (optional)<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional note"/></label>
 <div className="admin-stat" style={{gridColumn:"1/-1"}}><span>Sale total</span><strong>{money((parseSaleQuantity(quantity)||0)*Number(unitPrice||0))}</strong><small>{isKilogramQuantity(quantity)?(unitCost===null?"No purchase cost recorded for this product yet.":"Estimated product cost: "+money(unitCost*(parseSaleQuantity(quantity)||0))+" · Estimated gross profit: "+money((Number(unitPrice)-unitCost)*(parseSaleQuantity(quantity)||0))):"For pieces/crates, sale is recorded; profit awaits the correct stock-weight conversion."}</small></div>
 <button className="admin-button" disabled={busy||!products.length||(isKilogramQuantity(quantity)&&unitCost===null)} style={{gridColumn:"1/-1"}}>{busy?"Saving…":"Save offline sale"}</button>
 </form></section></div>;
}
