import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Leaf, PackageCheck, Shapes } from "lucide-react";
import { CategoryCard } from "@/components/catalog/category-card";
import { CatalogueExplorer } from "@/components/catalog/catalogue-explorer";
import { getActiveCategories, getPublishedProducts } from "@/lib/catalog/repository";

export const revalidate = 60;

export default async function HomePage() {
  const [activeCategories, products] = await Promise.all([getActiveCategories(), getPublishedProducts()]);
  return <main>
    <section className="hero"><div className="hero-grain" aria-hidden="true"/><div className="hero-copy"><span className="hero-kicker"><span/> A catalogue built to grow</span><h1>Serving made<br/><em>simple.</em></h1><p>Explore disposable essentials for homes, food businesses, caterers and celebrations. Browse the range, then ask us about sizes and bulk requirements.</p><div className="hero-actions"><Link className="button button-cream" href="/catalogue">Explore catalogue <ArrowRight size={17}/></Link><a className="hero-secondary" href="#categories">Browse categories <ArrowDownRight size={16}/></a></div><div className="hero-proof"><span><Shapes size={16}/> A wide product range</span><span><PackageCheck size={16}/> Retail & wholesale enquiries</span></div></div><div className="hero-art"><div className="catalogue-board">
      <div className="catalogue-board-top"><span>CATALOGUE INDEX</span><ArrowUpRight size={16}/></div><strong>Everyday<br/>essentials,<br/><em>well organised.</em></strong><div className="catalogue-board-rule"/><span className="catalogue-board-caption">Browse by product family</span><div className="catalogue-board-row"><span>01</span> Cups & glasses <ArrowUpRight size={13}/></div><div className="catalogue-board-row"><span>02</span> Plates & serving <ArrowUpRight size={13}/></div><div className="catalogue-board-row"><span>03</span> Food packaging <ArrowUpRight size={13}/></div><div className="catalogue-board-footer">6 CATEGORY GROUPS <span>BUILT TO GROW</span></div></div><span className="hero-art-note">A clear view of the range</span></div><div className="hero-index">01 / 06&nbsp;&nbsp; CATALOGUE</div></section>
    <section className="intro-strip"><p>Good service starts with the right essentials.</p><span>Browse by category <ArrowDownRight size={16}/></span></section>
    <section className="section category-section" id="categories"><div className="section-heading"><div><span className="eyebrow">Find what you need</span><h2>Explore the range</h2></div><Link className="underlined-link" href="/catalogue">View full catalogue <ArrowRight size={16}/></Link></div><div className="category-grid">{activeCategories.map((category) => <CategoryCard key={category.id} category={category} productCount={products.filter((item) => item.categoryId === category.id).length}/>)}</div></section>
    <section className="section featured-section"><div className="section-heading"><div><span className="eyebrow">The catalogue</span><h2>A closer look</h2></div><p className="section-aside">Prices and availability are confirmed directly. Listings below are sample data for the catalogue preview.</p></div><CatalogueExplorer products={products.slice(0, 4)} categories={activeCategories}/></section>
    <section className="wholesale-band" id="about"><div className="wholesale-mark"><PackageCheck size={24}/></div><div><span className="eyebrow">For bulk requirements</span><h2>Buying for a business or event?</h2><p>Tell us what you need and the approximate quantity. We can discuss suitable options and wholesale pricing.</p></div><Link href="/catalogue" className="button button-outline">Find products <ArrowRight size={16}/></Link></section>
    <section className="trust-strip"><span><Leaf size={17}/> Serving essentials</span><span><Shapes size={17}/> Browse by category</span><span><PackageCheck size={17}/> Retail & wholesale enquiries</span></section>
  </main>;
}
