import type { Metadata } from "next";
import { business } from "@/lib/business";

// @ts-ignore -- Next.js handles CSS side-effect imports.
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${business.name} | Product Catalogue`, template: `%s | ${business.name}` },
  description: "Explore the Apna Pattal Dona Bhandar product catalogue and enquire about retail and wholesale requirements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
    {/* <div className="announcement">
      <span className="announcement-dot"/> Catalogue preview · Sample listings shown for demonstration
      </div> */}
      <header className="site-header">
        <div className="header-inner"><a className="brand-lockup" href="/"><span className="brand-mark">AP</span><span><strong>Apna Pattal</strong><small>Dona Bhandar</small></span></a><nav className="main-nav" aria-label="Main navigation"><a href="/catalogue">Catalogue</a><a href="/#categories">Categories</a><a href="/#about">About</a></nav><a className="header-cta" href="/catalogue">Browse products <span aria-hidden="true">↗</span></a></div></header>{children}<footer className="site-footer"><div className="footer-inner"><div className="brand-lockup footer-brand"><span className="brand-mark">AP</span><span><strong>Apna Pattal</strong><small>Dona Bhandar</small></span></div><p>A catalogue foundation for everyday disposables and serving essentials.</p><span className="footer-note">Illustrative listings · Confirm details before ordering</span></div></footer></body></html>;
}
