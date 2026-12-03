import Club from "@/components/Club";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Motion from "@/components/Motion";
import Pillars from "@/components/Pillars";
import Products from "@/components/Products";
import PromoBanner from "@/components/PromoBanner";
import Services from "@/components/Services";
import Team from "@/components/Team";
import Visit from "@/components/Visit";
import { getCatalog } from "@/lib/catalog";

// Serviços e equipe vêm do painel; a página é refeita ao salvar nos Ajustes (e a cada 10 min).
export const revalidate = 600;

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <>
      <Header hasProducts={catalog.products.length > 0} />
      <main>
        <Hero hoursText={catalog.hoursText} />
        <Marquee />
        <PromoBanner banner={catalog.banner} />
        <Pillars />
        <Services services={catalog.services} quimicas={catalog.quimicas} />
        <Products products={catalog.products} />
        <div className="stripe h-2.5" aria-hidden="true" data-stripe />
        <Club plans={catalog.plans} />
        <div className="stripe h-2.5" aria-hidden="true" data-stripe />
        <Team team={catalog.team} />
        <Gallery />
        <Visit hours={catalog.hours} />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
