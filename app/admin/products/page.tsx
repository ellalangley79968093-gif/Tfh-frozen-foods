"use client";

import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import {canManageArchive} from "../../../lib/admin-permissions";
import Icon from "../../../components/icon";

type Category = { id: string; name: string; slug: string };
type Product = { id: string; name: string; slug: string; description: string | null; price_ngn: number; pack_size: string | null; image_url: string | null; image_path: string | null; stock_quantity: number; is_available: boolean; category_id: string | null };
const emptyForm = { name:"", category_id:"", price_ngn:"", pack_size:"1kg", description:"", stock_quantity:"0", is_available:true };

const supabase = createSupabaseBrowserClient();

export default function AdminProductsPage() {
  const [products,setProducts] = useState<Product[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [form,setForm] = useState(emptyForm);
  const [editing,setEditing] = useState<string|null>(null);
  const [modalOpen,setModalOpen] = useState(false);
  const [file,setFile] = useState<File|null>(null);
  const [galleryFiles,setGalleryFiles] = useState<File[]>([]);
  const [preview,setPreview] = useState("");
  const [imageUrl,setImageUrl] = useState("");
  const [galleryUrls,setGalleryUrls] = useState(["",""]);
  const [existingImagePath,setExistingImagePath] = useState<string|null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [canArchive,setCanArchive] = useState(false);

  const load = useCallback(async () => {
    const [{data:p,error:pe},{data:c,error:ce}] = await Promise.all([
      supabase.from("products").select("*").is("archived_at",null).order("created_at",{ascending:false}),
      supabase.from("product_categories").select("id,name,slug").eq("is_active",true).is("archived_at",null).order("sort_order")
    ]);
    if(pe) setError(pe.message); else setProducts((p||[]) as Product[]);
    if(ce) setError(ce.message); else setCategories((c||[]) as Category[]);
  },[supabase]);

  useEffect(()=>{ void load(); },[load]);
  useEffect(()=>{void canManageArchive(supabase).then(setCanArchive)},[]);

  function startNew(){setModalOpen(true);setEditing(null);setForm(emptyForm);setFile(null);setGalleryFiles([]);setPreview("");setImageUrl("");setGalleryUrls(["",""]);setExistingImagePath(null);setMessage("");setError("");}
  function startEdit(p:Product){setModalOpen(true);setEditing(p.id);setForm({name:p.name,category_id:p.category_id||"",price_ngn:String(p.price_ngn),pack_size:p.pack_size||"",description:p.description||"",stock_quantity:String(p.stock_quantity),is_available:p.is_available});setFile(null);setGalleryFiles([]);setPreview(p.image_url||"");setImageUrl(p.image_url||"");setGalleryUrls(["",""]);setExistingImagePath(p.image_path);setMessage("");setError("");}
  function chooseFile(f:File|null){setFile(f);if(f){setPreview(URL.createObjectURL(f));}}

  async function saveProduct(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setError("");setMessage("");
    try{
      const name=form.name.trim();
      if(!name||!form.category_id||!form.price_ngn||Number(form.price_ngn)<=0) throw new Error("Enter a product name, category and valid price.");
      let image_url=imageUrl.trim()||null;let image_path:string|null=existingImagePath;
      if(file){
        if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)) throw new Error("Choose a JPG, PNG, WEBP or AVIF image.");
        if(file.size>5*1024*1024) throw new Error("Image must be 5MB or smaller.");
        const ext=file.name.split(".").pop()?.toLowerCase()||"jpg";
        const path=`${crypto.randomUUID()}.${ext}`;
        const {error:uploadError}=await supabase.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});
        if(uploadError) throw uploadError;
        const {data:urlData}=supabase.storage.from("product-images").getPublicUrl(path);
        image_url=urlData.publicUrl;image_path=path;
      }
      const values={name,slug:name.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+(editing?editing.slice(0,6):crypto.randomUUID().slice(0,6)),category_id:form.category_id,description:form.description||null,price_ngn:Number(form.price_ngn),pack_size:form.pack_size||null,stock_quantity:Math.max(0,Number(form.stock_quantity)||0),is_available:form.is_available,image_url,image_path};
      let savedProductId=editing;
      if(editing){
        const {error:updateError}=await supabase.from("products").update(values).eq("id",editing);
        if(updateError) throw updateError;
      }else{
        const {data:created,error:insertError}=await supabase.from("products").insert(values).select("id").single();
        if(insertError) throw insertError;
        savedProductId=created.id;
      }
      if((galleryFiles.length || galleryUrls.some(u=>u.trim())) && savedProductId){
        const rows=[] as {product_id:string;image_url:string;image_path:string|null;alt_text:string;sort_order:number}[];
        for(let i=0;i<galleryFiles.length;i++){
          const photo=galleryFiles[i];
          if(!["image/jpeg","image/png","image/webp","image/avif"].includes(photo.type)) throw new Error("All gallery photos must be JPG, PNG, WEBP or AVIF.");
          if(photo.size>5*1024*1024) throw new Error("Each photo must be 5MB or smaller.");
          const ext=photo.name.split(".").pop()?.toLowerCase()||"jpg";const path="gallery/"+savedProductId+"/"+crypto.randomUUID()+"."+ext;
          const {error:uploadError}=await supabase.storage.from("product-images").upload(path,photo,{upsert:false,contentType:photo.type});if(uploadError)throw uploadError;
          const {data:urlData}=supabase.storage.from("product-images").getPublicUrl(path);
          rows.push({product_id:savedProductId,image_url:urlData.publicUrl,image_path:path,alt_text:name+" photo "+(i+1),sort_order:i+1});
        }
        const enteredUrls=galleryUrls.map(u=>u.trim()).filter(Boolean);
        for(const url of enteredUrls){if(!(url.startsWith("https://")||url.startsWith("http://")))throw new Error("Enter a complete image URL starting with https:// or http://.");}
        for(let i=0;i<enteredUrls.length;i++)rows.push({product_id:savedProductId,image_url:enteredUrls[i],image_path:null,alt_text:name+" image URL "+(i+2),sort_order:galleryFiles.length+i+1});
        if(rows.length){const {error:galleryError}=await supabase.from("product_images").insert(rows);if(galleryError)throw galleryError;}
      }
      setMessage(`${name} saved successfully.`);setModalOpen(false);setEditing(null);setForm(emptyForm);setFile(null);setGalleryFiles([]);setPreview("");setImageUrl("");setGalleryUrls(["",""]);setExistingImagePath(null);await load();
    }catch(err){setError(err instanceof Error?err.message:"Unable to save product.");}
    finally{setBusy(false);}
  }

  async function removeProduct(p:Product){
    const reason=window.prompt(`Why are you archiving ${p.name}?`,"No longer selling / entered in error");
    if(reason===null)return;
    if(!window.confirm(`Move ${p.name} to Archived Records? It will not be permanently deleted and its images will be kept.`))return;
    setError("");setMessage("");
    const {data:{user}}=await supabase.auth.getUser();
    const {error:archiveError}=await supabase.from("products").update({archived_at:new Date().toISOString(),archived_by:user?.id||null,archive_reason:reason.trim()||"Archived by administrator"}).eq("id",p.id);
    if(archiveError){setError(archiveError.message);return;}
    setMessage(`${p.name} moved to Archived Records. You can restore it from the Archive page.`);await load();
  }

  return <div>
    <header className="admin-page-head"><div><p className="admin-kicker">STORE CATALOGUE</p><h1>Products & images</h1><p className="admin-subtitle">Add products, change prices, update stock and upload photos from your phone.</p></div><button className="admin-button" onClick={startNew}>＋ Add product</button></header>
    {message&&<div className="admin-alert">{message}</div>}{error&&<div className="admin-alert admin-error">{error}</div>}
    <section className="admin-panel" style={{marginBottom:20}}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}><div><b>{products.length} products</b><p className="admin-muted">Images are stored in Supabase automatically when you upload them here.</p></div><button className="admin-button secondary" onClick={()=>void load()}>Refresh list</button></div></section>
    <section className="admin-panel">{categories.map(category=>{const items=products.filter(p=>p.category_id===category.id);return <div key={category.id} style={{marginBottom:24}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:10}}><h2 style={{margin:0}}>{category.name}</h2><span className="admin-muted">{items.length} products</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>IMAGE</th><th>PRODUCT</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(p=><tr key={p.id}><td>{p.image_url?<img className="admin-product-thumb" src={p.image_url} alt={p.name}/>:<div className="admin-product-thumb" style={{display:"grid",placeItems:"center"}}><Icon name="snowflake" size={22}/></div>}</td><td><b>{p.name}</b><div className="admin-muted">{p.pack_size||"No pack size"}</div></td><td>₦{Number(p.price_ngn).toLocaleString("en-NG")}</td><td>{p.stock_quantity}</td><td>{p.is_available?"Available":"Hidden"}</td><td><div style={{display:"flex",gap:7}}><button className="admin-button secondary" onClick={()=>startEdit(p)}>Edit</button>{canArchive&&<button className="admin-button danger" onClick={()=>void removeProduct(p)}>Archive</button>}</div></td></tr>)}{!items.length&&<tr><td colSpan={6} className="admin-muted">No products in this category yet.</td></tr>}</tbody></table></div></div>})}</section>
    {modalOpen&&<div className="admin-modal-backdrop"><div className="admin-modal"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}><h2>{editing?"Edit product":"Add a product"}</h2><button className="admin-button secondary" type="button" onClick={()=>setModalOpen(false)}>Close</button></div><form onSubmit={saveProduct}>
      <div className="admin-form-grid">
        <label className="admin-field">Product name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Chicken Wings"/></label>
        <label className="admin-field">Category<select required value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Choose category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="admin-field">Price (₦)<input required type="number" min="1" step="1" value={form.price_ngn} onChange={e=>setForm({...form,price_ngn:e.target.value})} placeholder="8000"/></label>
        <label className="admin-field">Pack size<input value={form.pack_size} onChange={e=>setForm({...form,pack_size:e.target.value})} placeholder="1kg / 500g pack"/></label>
        <label className="admin-field">Stock quantity<input type="number" min="0" step="1" value={form.stock_quantity} onChange={e=>setForm({...form,stock_quantity:e.target.value})}/></label>
        <label className="admin-field">Availability<select value={form.is_available?"yes":"no"} onChange={e=>setForm({...form,is_available:e.target.value==="yes"})}><option value="yes">Available in shop</option><option value="no">Hidden / unavailable</option></select></label>
        <label className="admin-field" style={{gridColumn:"1/-1"}}>Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Optional product details"/></label>
        <label className="admin-field" style={{gridColumn:"1/-1"}}>Main image URL (optional)<input type="url" value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://example.com/main-product-image.jpg"/></label>
        <label className="admin-field" style={{gridColumn:"1/-1"}}>Second image URL (optional)<input type="url" value={galleryUrls[0]} onChange={e=>setGalleryUrls([e.target.value,galleryUrls[1]])} placeholder="https://example.com/second-product-image.jpg"/></label>
        <label className="admin-field" style={{gridColumn:"1/-1"}}>Third image URL (optional)<input type="url" value={galleryUrls[1]} onChange={e=>setGalleryUrls([galleryUrls[0],e.target.value])} placeholder="https://example.com/third-product-image.jpg"/></label>
        <label className="admin-field" style={{gridColumn:"1/-1"}}>Main product photo (JPG, PNG, WEBP or AVIF; max 5MB)<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>chooseFile(e.target.files?.[0]||null)}/></label>
        <label className="admin-field" style={{gridColumn:"1/-1"}}>Additional product photos (select multiple; each max 5MB)<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>setGalleryFiles(Array.from(e.target.files||[]))}/></label>
      </div>
      {preview&&<div style={{margin:"15px 0"}}><img src={preview} alt="Product preview" style={{width:150,height:120,objectFit:"cover",borderRadius:9}}/><p className="admin-muted">Main image preview</p></div>}{galleryFiles.length>0&&<p className="admin-muted">{galleryFiles.length} additional photo(s) selected. They will be added to the product gallery when saved. You can also add up to three images using image URLs above.</p>}
      <p className="admin-muted">When you choose a photo, it uploads to the TFH product image storage when you save.</p>
      <button className="admin-button" disabled={busy} type="submit">{busy?"Saving…":editing?"Save changes":"Create product"}</button>
    </form></div></div>}
  </div>;
}
