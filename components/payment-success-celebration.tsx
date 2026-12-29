"use client";

import { useEffect, useState } from "react";
import Icon from "./icon";

type ConfettiPiece = { left: number; delay: number; duration: number; drift: number; rotate: number; color: string; shape: "strip" | "dot" };

const colors = ["#55c8f2", "#f5c451", "#ffffff", "#65d69a", "#ef7d9b", "#9b8cf5"];
const pieces: ConfettiPiece[] = Array.from({ length: 72 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  delay: (index % 12) * 0.13,
  duration: 3.8 + (index % 7) * 0.42,
  drift: ((index * 19) % 160) - 80,
  rotate: (index * 53) % 360,
  color: colors[index % colors.length],
  shape: index % 4 === 0 ? "dot" : "strip",
}));

export default function PaymentSuccessCelebration({ orderReference }: { orderReference?: string }) {
  const [showConfetti, setShowConfetti] = useState(true);
  useEffect(() => {
    const timeout = window.setTimeout(() => setShowConfetti(false), 6500);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <main className="category-page" style={{ minHeight: "100svh", background: "radial-gradient(ellipse at 50% 25%, #12354a 0%, #07131d 58%, #03080d 100%)", color: "#fff", position: "relative", overflow: "hidden" }}>
      {showConfetti && <div aria-hidden="true" style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 5 }}>
        {pieces.map((piece, index) => <span key={index} className="tfh-confetti-piece" style={{ left: piece.left + "%", background: piece.color, animationDelay: piece.delay + "s", animationDuration: piece.duration + "s", ["--tfh-drift" as string]: piece.drift + "px", transform: "rotate(" + piece.rotate + "deg)", borderRadius: piece.shape === "dot" ? "50%" : "2px", width: piece.shape === "dot" ? 8 : 7, height: piece.shape === "dot" ? 8 : 15 }} />)}
      </div>}
      <style>{`
        @keyframes tfh-confetti-fall {
          0% { top: -24px; opacity: 0; translate: 0 0; }
          8% { opacity: 1; }
          100% { top: 110%; opacity: 0; translate: var(--tfh-drift) 0; }
        }
        .tfh-confetti-piece { position:absolute; top:-24px; animation-name:tfh-confetti-fall; animation-timing-function:cubic-bezier(.2,.65,.35,1); animation-fill-mode:forwards; }
        @media (prefers-reduced-motion: reduce) { .tfh-confetti-piece { animation:none; display:none; } }
      `}</style>
      <header className="site-header" style={{ background: "rgba(3,8,13,.82)", borderBottom: "1px solid rgba(85,200,242,.22)" }}>
        <a className="brand" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></a>
      </header>
      <section className="catalogue-heading" style={{ position: "relative", zIndex: 2, maxWidth: 760, margin: "auto", paddingTop: "clamp(76px,12vh,140px)", paddingBottom: 100, textAlign: "center" }}>
        <div aria-hidden="true" style={{ width: 92, height: 92, borderRadius: "50%", margin: "0 auto 26px", display: "grid", placeItems: "center", background: "linear-gradient(145deg,#6bd6fa,#1598c8)", color: "#062033", fontSize: 46, boxShadow: "0 0 0 12px rgba(85,200,242,.10),0 0 60px rgba(85,200,242,.35)" }}><Icon name="check" size={48}/></div>
        <p className="eyebrow" style={{ color: "#65cef4", letterSpacing: ".22em" }}>PAYMENT CONFIRMED</p>
        <h1 style={{ color: "#fff", fontSize: "clamp(42px,8vw,68px)", lineHeight: 1.08, margin: "18px 0" }}>Congratulations!</h1>
        <p style={{ color: "#e5f1f7", fontSize: "clamp(19px,3vw,25px)", lineHeight: 1.5 }}>Your payment was successful. Thank you for shopping with The Farm House Frozen Food.</p>
        {orderReference && <p style={{ color: "#b8cbd6", marginTop: 22 }}>Order reference: <strong style={{ color: "#fff" }}>{orderReference}</strong></p>}
        <p style={{ color: "#b8cbd6", margin: "14px auto 28px", maxWidth: 540 }}>Your order is now recorded as paid. We’ll proceed with preparing your order and contacting you about delivery.</p>
        <a className="header-cta" href="/" style={{ display: "inline-flex", textDecoration: "none" }}>Continue shopping</a>
      </section>
    </main>
  );
}
