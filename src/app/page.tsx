import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Portfolio from "@/components/Portfolio";
import Services from "@/components/Services";
import Skills from "@/components/Skills";
import { getPortfolio } from "@/lib/portfolio";

// Re-render the page at most once a minute so new uploads are in the HTML too.
export const revalidate = 60;

export default async function Page() {
  const portfolio = await getPortfolio();
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Portfolio initial={portfolio} />
        <Skills />
        <Services />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
