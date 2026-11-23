import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const skeletonCards = Array.from({ length: 6 }, (_, index) => index);

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> Good food, closer to home</p>
            <h1>Fresh from the farm.<br /><span>Made for your table.</span></h1>
            <p className="hero-description">
              Meet the people who grow your food. Browse fresh local produce and bring a little more goodness to every meal.
            </p>
            <div className="hero-actions">
              <Link href="#browse" className="button button-primary">Browse produce <span aria-hidden="true">→</span></Link>
              <Link href="/join" className="button button-outline">Join our community</Link>
            </div>
            <div className="hero-note">
              <div className="avatar-stack" aria-hidden="true"><span>🌱</span><span>🥕</span><span>🍅</span></div>
              <p><strong>Grown with care.</strong> Shared with your community.</p>
            </div>
          </div>
          <div className="hero-art" aria-label="Illustration of fresh farm produce">
            <div className="art-sun" />
            <div className="art-leaf art-leaf-one" />
            <div className="art-leaf art-leaf-two" />
            <div className="produce-card produce-card-main">
              <span className="produce-card-label">THIS WEEK’S HARVEST</span>
              <div className="produce-illustration" aria-hidden="true">
                <span className="produce-tomato">🍅</span>
                <span className="produce-carrot">🥕</span>
                <span className="produce-greens">🥬</span>
                <span className="produce-corn">🌽</span>
                <span className="produce-pepper">🫑</span>
              </div>
              <div className="produce-card-caption"><span>Picked fresh, nearby</span><span className="caption-mark">✳</span></div>
            </div>
            <div className="floating-note"><span className="floating-note-icon">✿</span><span>Good things<br />grow together</span></div>
            <div className="art-ground" />
          </div>
          <a className="hero-scroll" href="#browse"><span /> Scroll to explore</a>
        </section>

        <section className="benefits-strip" id="about">
          <div className="benefit-item"><span className="benefit-icon">✿</span><div><strong>Picked with care</strong><small>Fresh from local growers</small></div></div>
          <div className="benefit-item"><span className="benefit-icon">⌂</span><div><strong>Rooted nearby</strong><small>Support your community</small></div></div>
          <div className="benefit-item"><span className="benefit-icon">♡</span><div><strong>Good for everyone</strong><small>Farmers, families, and more</small></div></div>
        </section>

        <section className="products-section section-wrap" id="browse">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A little taste of the season</p>
              <h2>Recent products</h2>
              <p className="section-description">The freshest finds from farms around your community.</p>
            </div>
            <span className="loading-label"><span className="loading-dot" /> Loading fresh picks</span>
          </div>
          <div className="product-grid" aria-live="polite" aria-busy="true" aria-label="Six products loading">
            {skeletonCards.map((card) => (
              <article className="skeleton-card" key={card}>
                <div className={`skeleton-image skeleton-tone-${card % 3}`}><span className="skeleton-image-mark" /></div>
                <div className="skeleton-copy">
                  <span className="skeleton-line skeleton-line-short" />
                  <span className="skeleton-line skeleton-line-title" />
                  <span className="skeleton-line skeleton-line-medium" />
                  <span className="skeleton-divider" />
                  <div className="skeleton-bottom"><span className="skeleton-line skeleton-line-price" /><span className="skeleton-button" /></div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="community-section section-wrap" id="contact">
          <div className="community-copy">
            <p className="eyebrow">A marketplace with a little more heart</p>
            <h2>Better food starts<br />with <span>good neighbors.</span></h2>
            <p>Whether you grow it, deliver it, or love to cook with it, there’s a place for you at our table.</p>
            <Link href="/join" className="button button-light">Come on in <span aria-hidden="true">→</span></Link>
          </div>
          <div className="community-stamp" aria-hidden="true"><span>GROWN</span><strong>✿</strong><span>TOGETHER</span></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
