"use client";
import {usePathname} from "next/navigation";
import WhatsAppHelp from "./whatsapp-help";
export default function StorefrontWhatsAppHelp(){
 const pathname=usePathname();
 if(pathname==="/admin"||pathname.startsWith("/admin/"))return null;
 return <WhatsAppHelp/>;
}
