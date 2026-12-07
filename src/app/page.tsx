import Booking from "@/components/Booking";
import Finder from "@/components/Finder";
import FloatingLens from "@/components/FloatingLens";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Lookbook from "@/components/Lookbook";
import Reviews from "@/components/Reviews";
import Services from "@/components/Services";
import Visit from "@/components/Visit";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Lookbook />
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
