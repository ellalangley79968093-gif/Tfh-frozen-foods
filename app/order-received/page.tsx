"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {useCart} from "../../components/cart-context";

export default function OrderReceivedPage(){
 const cart=useCart();
 const clearCartRef=useRef(cart.clear);
 clearCartRef.current=cart.clear;
 const [status,setStatus]=useState<"checking"|"verified"|"pending"|"error">("checking");
 const [message,setMessage]=useState("Checking your payment securely with Paystack…");
 const [order,setOrder]=useState("");
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  const reference=params.get("reference")||params.get("trxref");
  setOrder(params.get("order")||"");
  if(!reference){setStatus("pending");setMessage("We could not find a payment reference. Your order is not marked as paid.");return;}
  let active=true;
  fetch("/api/paystack/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference})})
   .then(async response=>{const result=await response.json();if(!response.ok&&response.status!==202)throw new Error(result.error||"Payment verification failed.");return result;})
   .then(result=>{if(!active)return;if(result.verified){setStatus("verified");setMessage("Your payment has been confirmed. Your order is now marked as paid.");clearCartRef.current();}else{setStatus("pending");setMessage("Paystack has not confirmed a successful payment yet. Please do not treat this order as paid.");}})
   .catch(error=>{if(!active)return;setStatus("error");setMessage(error instanceof Error?error.message:"We could not verify this payment. Please contact TFH with your order reference.");});
  return ()=>{active=false;};
 },[]);
 return <main className="category-page">
  <header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link></header>
  <section className="catalogue-heading">
   <p className="eyebrow">{status==="verified"?"PAYMENT CONFIRMED":"PAYMENT STATUS"}</p>
   <h1>{status==="verified"?"Thank you for your order":status==="checking"?"Verifying your payment":status==="error"?"We need to check your payment":"Payment not confirmed yet"}</h1>
   {order&&<p>Your order reference is <strong>{order}</strong>.</p>}
   <p role="status">{message}</p>
   {status==="verified"&&<p>TFH will process your order and arrange delivery within Abuja. Delivery charges are paid separately upon arrival.</p>}
   <Link className="header-cta" href="/">Return to home</Link>
  </section>
 </main>;
}
