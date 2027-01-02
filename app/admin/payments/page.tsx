"use client";
import {useCallback,useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "../../../lib/supabase/client";

type Payment={
 id:string;order_id:string;provider:string;provider_reference:string|null;provider_transaction_id:string|null;
 amount_ngn:number;currency:string;status:string;channel:string|null;gateway_response:string|null;
 paid_at:string|null;verified_at:string|null;created_at:string;
 orders?:{order_number:string;customer_name:string;customer_phone:string}|null;
};
const db=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+Number(n||0).toLocaleString("en-NG");

export default function AdminPaymentsPage(){
 const [rows,setRows]=useState<Payment[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [message,setMessage]=useState("");
 const load=useCallback(async()=>{
  setError("");
  const {data,error}=await db.from("payment_records")
   .select("id,order_id,provider,provider_reference,provider_transaction_id,amount_ngn,currency,status,channel,gateway_response,paid_at,verified_at,created_at,orders(order_number,customer_name,customer_phone)")
   .order("created_at",{ascending:false}).limit(200);
  if(error){setError(error.message);return;}
  setRows((data||[]) as unknown as Payment[]);
 },[]);
 useEffect(()=>{void load();},[load]);
 async function verify(reference:string){
  setBusy(true);setError("");setMessage("");
  try{
   const response=await fetch("/api/paystack/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference})});
   const result=await response.json();
   if(!response.ok&&response.status!==202)throw new Error(result.error||"Could not verify this payment.");
   setMessage(result.verified?"Payment verified successfully.":"Paystack has not confirmed a successful payment yet.");
   await load();
  }catch(e){setError(e instanceof Error?e.message:"Could not verify payment.");}
  finally{setBusy(false);}
 }
 return <div>
  <header className="admin-page-head"><div><p className="admin-kicker">PAYMENT RECORDS</p><h1>Online payments</h1><p className="admin-subtitle">Paystack payments are marked as paid only after server-side verification of the reference, amount and currency.</p></div><button className="admin-button secondary" onClick={()=>void load()}>Refresh payments</button></header>
  {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
  <section className="admin-panel">
   {!rows.length?<p className="admin-muted">No payment records yet.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Provider</th><th>Status</th><th>Reference</th><th>Paid / verified</th><th>Action</th></tr></thead><tbody>
    {rows.map(row=><tr key={row.id}><td>{row.orders?.order_number||row.order_id}</td><td>{row.orders?.customer_name||"—"}<br/><small>{row.orders?.customer_phone||""}</small></td><td>{money(row.amount_ngn)} {row.currency}</td><td>{row.provider}</td><td>{row.status}</td><td style={{maxWidth:180,overflowWrap:"anywhere"}}>{row.provider_reference||"—"}</td><td>{row.verified_at?new Date(row.verified_at).toLocaleString("en-NG"):row.paid_at?new Date(row.paid_at).toLocaleString("en-NG"):"—"}</td><td>{row.provider==="paystack"&&row.provider_reference&&row.status!=="verified"?<button className="admin-button secondary" disabled={busy} onClick={()=>void verify(row.provider_reference!)}>Verify</button>:"—"}</td></tr>)}
   </tbody></table></div>}
  </section>
 </div>;
}
