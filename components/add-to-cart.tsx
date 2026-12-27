"use client";
import {useCart,type CartProduct} from "./cart-context";
export default function AddToCart({product}:{product:CartProduct}){const cart=useCart();return <button className="product-order" type="button" onClick={()=>cart.add(product)}>Add to cart <span>＋</span></button>}
