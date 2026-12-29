"use client";
import {useEffect,useRef,useState} from "react";
import AddToCart from "./add-to-cart";
import Icon from "./icon";
import type {CartProduct} from "./cart-context";
export default function ProductCard({product,images,categoryName}:{product:CartProduct&{description:string|null};images:string[];categoryName:string}){
 const all=images.length?images:(product.image_url?[product.image_url]:[]);
 const [index,setIndex]=useState(0);
 const visualRef=useRef<HTMLDivElement>(null);
 const prefetched=useRef(new Set<string>());
 const nextImage=all.length>1?all[(index+1)%all.length]:null;
 useEffect(()=>{
  if(!nextImage||!visualRef.current||prefetched.current.has(nextImage))return;
  const node=visualRef.current;
  const preload=()=>{if(prefetched.current.has(nextImage))return;prefetched.current.add(nextImage);const image=new window.Image();image.decoding="async";image.src=nextImage};
  if(typeof IntersectionObserver==="undefined"){preload();return}
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){preload();observer.disconnect()}},{rootMargin:"240px"});
  observer.observe(node);
  return ()=>observer.disconnect();
 },[nextImage]);
 return <article className="product-card">
  <div ref={visualRef} className="product-visual product-gallery">{all.length?<><img src={all[index]} alt={product.name+" photo "+(index+1)} loading="lazy" decoding="async" fetchPriority="low" referrerPolicy="no-referrer"/>{all.length>1&&<><button type="button" className="gallery-arrow prev" onClick={()=>setIndex(i=>(i-1+all.length)%all.length)} aria-label="Previous photo">‹</button><button type="button" className="gallery-arrow next" onClick={()=>setIndex(i=>(i+1)%all.length)} aria-label="Next photo">›</button><div className="gallery-dots" aria-label="Product image position">{all.map((_,i)=><button key={i} type="button" className={i===index?"active":""} onClick={()=>setIndex(i)} aria-label={"Show photo "+(i+1)} aria-current={i===index?"true":undefined}/>)}</div></>}</>:<span><Icon name="snowflake" size={30}/></span>}</div>
  <div className="product-details"><h2>{product.name}</h2><p className="product-pack">{product.pack_size||""}</p>{product.description&&<p className="product-description">{product.description}</p>}<p className="product-price">₦{Number(product.price_ngn).toLocaleString("en-NG")}</p><AddToCart product={{...product,category_name:categoryName}}/></div>
 </article>;
}
