"use client";
import {createContext,useContext,useEffect,useMemo,useState} from "react";
import type {ReactNode} from "react";
export type CartProduct={id:string;name:string;price_ngn:number;pack_size:string|null;image_url:string|null;category_name?:string};
type CartLine={product:CartProduct;quantity:number};
type CartValue={items:CartLine[];count:number;subtotal:number;add:(p:CartProduct)=>void;setQuantity:(id:string,n:number)=>void;remove:(id:string)=>void;clear:()=>void};
const CartContext=createContext<CartValue|null>(null);
export function CartProvider({children}:{children:ReactNode}){
 const [items,setItems]=useState<CartLine[]>([]);
 useEffect(()=>{try{const saved=localStorage.getItem("tfh-cart");if(saved)setItems(JSON.parse(saved) as CartLine[])}catch{}},[]);
 useEffect(()=>{try{localStorage.setItem("tfh-cart",JSON.stringify(items))}catch{}},[items]);
 const value=useMemo<CartValue>(()=>({items,count:items.reduce((s,x)=>s+x.quantity,0),subtotal:items.reduce((s,x)=>s+x.quantity*Number(x.product.price_ngn),0),
 add:(p)=>setItems(old=>{const found=old.find(x=>x.product.id===p.id);return found?old.map(x=>x.product.id===p.id?{...x,quantity:x.quantity+1}:x):[...old,{product:p,quantity:1}]}),
 setQuantity:(id,n)=>setItems(old=>n<1?old.filter(x=>x.product.id!==id):old.map(x=>x.product.id===id?{...x,quantity:Math.min(100,n)}:x)),
 remove:(id)=>setItems(old=>old.filter(x=>x.product.id!==id)),clear:()=>setItems([])}),[items]);
 return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error("CartProvider is missing.");return value;}
