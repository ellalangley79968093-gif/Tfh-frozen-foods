import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "../components/cart-context";
import StorefrontWhatsAppHelp from "../components/storefront-whatsapp-help";

export const metadata: Metadata = {
  title: "TFH Frozen Food | Fresh. Frozen. Trusted.",
  description: "Shop quality frozen chicken, turkey, fish, seafood, sausages, goat meat and eggs. Abuja delivery from The Farm House Frozen Food.",
  metadataBase: new URL("https://thefarmhousefrozenfoods.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><CartProvider>{children}<StorefrontWhatsAppHelp /></CartProvider></body></html>;
}
