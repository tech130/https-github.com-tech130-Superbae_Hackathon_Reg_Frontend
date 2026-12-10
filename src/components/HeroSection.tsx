import { Navbar } from './Navbar';

/**
 * The hero artwork comes in two crops: a portrait poster for phones and a landscape banner for
 * everything wider. <picture> lets the browser pick before it downloads anything, so a phone never
 * pulls the desktop banner. Each crop also carries a srcset, so a 1x screen does not fetch a 2x image.
 *
 * The sources are WebP (a tenth of the size of the original PNGs); the <img> keeps a PNG so a browser
 * without WebP still gets the artwork.
 */
export function HeroSection() {
  return (
    <section id="home" className="sb-hero">
      <Navbar />
      <picture>
        <source
          media="(max-width: 767px)"
          type="image/webp"
          srcSet="/images/hero-poster-500.webp 500w, /images/hero-poster-750.webp 750w, /images/hero-poster-1000.webp 1000w"
          sizes="100vw"
          width={1190}
          height={1684}
        />
        <source
          type="image/webp"
          srcSet="/images/hero-banner-768.webp 768w, /images/hero-banner-1080.webp 1080w, /images/hero-banner-1440.webp 1440w, /images/hero-banner-1920.webp 1920w"
          sizes="100vw"
          width={2880}
          height={2048}
        />
        <img
          src="/images/hero-banner.png"
          alt="SuperBae Creative Hackathon - Rs 5000 cash prize, one winner in each of 5 categories"
          className="sb-hero-banner"
          width={2880}
          height={2048}
          // the hero is the first thing on screen: fetch it early, never lazily
          fetchPriority="high"
          decoding="async"
        />
      </picture>
    </section>
  );
}
