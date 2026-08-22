import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ContactSheet from "@/components/ContactSheet";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-ink">
      <Navbar />
      <Hero />
      <ContactSheet />
      <CtaSection />
      <Footer />
    </main>
  );
}
