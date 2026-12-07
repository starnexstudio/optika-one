import Booking from "@/components/Booking";
import Finder from "@/components/Finder";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Reviews from "@/components/Reviews";
import Services from "@/components/Services";
import Shop from "@/components/Shop";
import Visit from "@/components/Visit";
import JsonLd from "@/components/seo/JsonLd";
import { SITE, abs, opticianLd } from "@/lib/site";

export default function Home() {
  return (
    <>
      <JsonLd
        data={[
          opticianLd(),
          { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: abs("/"), inLanguage: "sq" },
        ]}
      />
      <Header />
      <main>
        <Hero />
        {/* the shop slides up over the hero like a sheet (Hero.tsx keeps the city pinned for this last screen) */}
        <div className="relative z-10 -mt-[100svh] rounded-t-[28px] bg-white shadow-[0_-30px_80px_rgb(0_0_0/0.35)] lg:rounded-t-[48px]">
          <Shop />
        </div>
        <Finder />
        <Services />
        <Reviews />
        <Booking />
      </main>
      <Visit />
    </>
  );
}
