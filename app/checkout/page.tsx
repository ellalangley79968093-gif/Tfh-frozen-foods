"use client";
import Link from "next/link";
import {useState} from "react";
import {createSupabaseBrowserClient} from "../../lib/supabase/client";
import {useCart} from "../../components/cart-context";
const supabase=createSupabaseBrowserClient();
const money=(n:number)=>"₦"+n.toLocaleString("en-NG");
export default function CheckoutPage(){
 const cart=useCart();
 const [form,setForm]=useState({name:"",phone:"",email:"",address:"",area:"",directions:"",note:""});
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");
  try{
   if(!cart.items.length)throw new Error("Your cart is empty.");
   const {data,error}=await supabase.rpc("tfh_place_order",{
    p_customer_name:form.name,p_customer_phone:form.phone,p_customer_email:form.email,
    p_delivery_address:form.address,p_delivery_area:form.area,p_delivery_instructions:form.directions,
    p_customer_note:form.note,p_items:cart.items.map(x=>({product_id:x.product.id,quantity:x.quantity}))
   });
   if(error)throw error;
   const order=data as {order_id:string;order_number:string;tracking_token:string;subtotal_ngn:number};
   const response=await fetch("/api/paystack/initialize",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({orderId:order.order_id,trackingToken:order.tracking_token})
   });
   const payment=await response.json();
   if(!response.ok||!payment.authorizationUrl)throw new Error(payment.error||"We could not start your payment. Your order has not been paid.");
   window.location.assign(payment.authorizationUrl);
  }catch(e){setError(e instanceof Error?e.message:"We couldn't start your order payment. Please try again.");setBusy(false);}
 }
 return <main className="category-page">
  <header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link><Link className="header-cta" href="/cart">Back to cart</Link></header>
  <section className="catalogue-heading"><p className="eyebrow">DELIVERY DETAILS</p><h1>Checkout</h1><p>Tell us where to deliver your order in Abuja.</p></section>
  <section className="checkout-layout">
   <form className="checkout-form" onSubmit={submit}>
    <h2>Customer information</h2>
    <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
    <label>Phone number<input required type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label>
    <label>Email address (required for payment)<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
    <h2>Delivery address</h2>
    <label>Full delivery address<input required value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="House number, street, area"/></label>
    <label>Area in Abuja<input value={form.area} onChange={e=>setForm({...form,area:e.target.value})} placeholder="e.g. Kubwa, Gwarinpa"/></label>
    <label>Directions / delivery instructions<textarea value={form.directions} onChange={e=>setForm({...form,directions:e.target.value})}/></label>
    <label>Additional note (optional)<textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/></label>
    {error&&<p className="checkout-error">{error}</p>}
    <button className="header-cta" disabled={busy||!cart.items.length}>{busy?"Connecting to Paystack…":"Continue to secure payment"}</button>
    <p className="checkout-hint">You will pay the product subtotal securely through Paystack. Delivery charges are separate and paid upon delivery.</p>
   </form>
   <aside className="cart-summary checkout-summary"><h2>Your order</h2>{cart.items.map(x=><p key={x.product.id}><span>{x.product.name} × {x.quantity}</span><b>{money(x.product.price_ngn*x.quantity)}</b></p>)}<p className="cart-total"><span>Product subtotal</span><b>{money(cart.subtotal)}</b></p><p className="checkout-hint">Delivery fee is separate.</p></aside>
  </section>
 </main>;
}
