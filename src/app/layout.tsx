import type { Metadata } from "next";
import Image from "next/image";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { business } from "@/lib/business";
import { SavedItemsProvider, SavedNavLink } from "@/components/saved/saved-items";

// @ts-ignore -- Next.js handles CSS side-effect imports.
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${business.name} | Product Catalogue`, template: `%s | ${business.name}` },
  description: "Explore the Apna Pattal Dona Bhandar product catalogue and enquire about retail and wholesale requirements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
    <SavedItemsProvider>
    {/* <div className="announcement">
      <span className="announcement-dot"/> Catalogue preview · Sample listings shown for demonstration
      </div> */}
      <header className="site-header">
        <div className="header-inner"><a className="brand-lockup" href="/"><span className="brand-logo"><Image src="/images/logo.webp" alt="" width={96} height={96}/></span><span><strong>Apna Pattal</strong><small>Dona Bhandar</small></span></a><nav className="main-nav" aria-label="Main navigation"><a href="/catalogue">Catalogue</a><a href="/#categories">Categories</a><a href="/#about">About</a></nav><div className="header-actions"><SavedNavLink/><a className="header-cta" href="/catalogue">Browse products <span aria-hidden="true">↗</span></a></div></div></header>{children}<footer className="site-footer" id="about">
        <div className="footer-inner">
          <div className="footer-about">
            <div className="brand-lockup footer-brand"><span className="brand-logo"><Image src="/images/logo.webp" alt="" width={96} height={96}/></span><span><strong>Apna Pattal</strong><small>Dona Bhandar, Dhamnod</small></span></div>
            <p>Disposable plates, dona, cups and serving essentials for homes, caterers and celebrations. Retail and wholesale enquiries welcome.</p>
          </div>
          <div className="footer-contact">
            <h2>Contact us</h2>
            <div className="contact-actions">
              <a href={`tel:${business.phone.replace(/\s/g, "")}`}><Phone size={18}/> Call us</a>
              <a href={`https://wa.me/${business.whatsappNumber || "910000000000"}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/> WhatsApp</a>
              <a href={business.facebookUrl} target="_blank" rel="noreferrer"><span className="facebook-icon" aria-hidden="true">f</span> Facebook</a>
              <a href={business.mapUrl} target="_blank" rel="noreferrer"><MapPin size={18}/> Google Maps</a>
            </div>
            <ul className="contact-details">
              <li><Phone size={18}/> {business.phone}</li>
              <li><MapPin size={18}/> {business.address}</li>
              <li><Clock size={18}/> {business.hours}</li>
            </ul>
          </div>
        </div>
        <p className="footer-note">Illustrative listings · Confirm details before ordering</p>
      </footer></SavedItemsProvider></body></html>;
}
