"use client";
import {useCart,type CartProduct} from "./cart-context";
import Icon from "./icon";

export default function AddToCart({product}:{product:CartProduct}){
 const cart=useCart();
 const quantity=cart.items.find(item=>item.product.id===product.id)?.quantity??0;
 const added=quantity>0;
 return <div className="product-cart-controls">
  <button
   className={`product-order product-add-button ${added?"is-added":""}`}
   type="button"
   onClick={()=>{if(!added)cart.add(product);}}
   aria-live="polite"
   aria-label={added?`${product.name} added to cart, quantity ${quantity}`:`Add ${product.name} to cart`}
  >{added?`Added to cart · ${quantity}`:"Add to cart"} <span aria-hidden="true">{added?<Icon name="check" size={16}/>:"＋"}</span></button>
  {added&&<div className="product-quantity-control" aria-label={product.name+" quantity"}>
   <button type="button" onClick={()=>cart.setQuantity(product.id,quantity-1)} aria-label={"Decrease "+product.name+" quantity"}>−</button>
   <output aria-live="polite" aria-label="Quantity">{quantity}</output>
   <button type="button" onClick={()=>cart.setQuantity(product.id,quantity+1)} aria-label={"Increase "+product.name+" quantity"}>＋</button>
  </div>}
 </div>;
}
