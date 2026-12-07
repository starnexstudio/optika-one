import Booking from "@/components/Booking";
import Finder from "@/components/Finder";
import FloatingLens from "@/components/FloatingLens";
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
        <Shop />
        <Finder />
        <Services />
        <Reviews />
        <Booking />
      </main>
      <Visit />
      <FloatingLens />
    </>
  );
}
