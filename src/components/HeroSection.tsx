import { Navbar } from './Navbar';

export function HeroSection() {
  return (
    <section id="home" className="sb-hero">
      <Navbar />
      <img
        src="/images/Web%20site%20banner.png"
        alt="Creative Hackathon - ₹5000 cash prize, one winner in each of 5 categories"
        className="sb-hero-banner"
      />
    </section>
  );
}
