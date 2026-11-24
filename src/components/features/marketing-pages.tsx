import Link from "next/link";
import { ProductCardSkeleton } from "@/components/features/product-card-skeleton";
import { ArrowRightIcon, BasketIcon, FarmIcon, HeartIcon, MessageIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const productSkeletons = Array.from({ length: 6 }, (_, index) => index);

export function AboutPage() {
  return (
    <main>
      <section className="route-hero section-wrap">
        <p className="eyebrow">A marketplace with a little more heart</p>
        <h1>Good food brings<br /><span>good neighbors together.</span></h1>
        <p>Harvest &amp; Home connects local growers with the people who enjoy what they grow. A simpler way to shop nearby and support the farms that make a community feel like home.</p>
        <Link href={ROUTES.browse} className="button button-primary">Meet the harvest <ArrowRightIcon /></Link>
      </section>
      <section className="benefits-strip">
        <div className="benefit-item"><span className="benefit-icon"><BasketIcon /></span><div><strong>Picked with care</strong><small>Fresh from local growers</small></div></div>
        <div className="benefit-item"><span className="benefit-icon"><FarmIcon /></span><div><strong>Rooted nearby</strong><small>Support your community</small></div></div>
        <div className="benefit-item"><span className="benefit-icon"><HeartIcon /></span><div><strong>Good for everyone</strong><small>Farmers, families, and more</small></div></div>
      </section>
      <section className="route-closing section-wrap">
        <h2>There’s room for you here.</h2>
        <p>Whether you grow it or love to cook with it, join a community built around good food.</p>
        <Link href={ROUTES.join} className="button button-outline">Join the community</Link>
      </section>
    </main>
  );
}

export function BrowsePage() {
  return (
    <main className="products-section section-wrap browse-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">A little taste of the season</p>
          <h1>Browse local produce</h1>
          <p className="section-description">Fresh finds from farms around your community.</p>
        </div>
        <span className="loading-label"><span className="loading-dot" /> Loading fresh picks</span>
      </div>
      <div className="product-grid" aria-live="polite" aria-busy="true" aria-label="Six products loading">
        {productSkeletons.map((index) => <ProductCardSkeleton index={index} key={index} />)}
      </div>
    </main>
  );
}

export function ContactPage() {
  return (
    <main className="contact-page">
      <section className="route-contact section-wrap">
        <div className="route-contact-copy">
          <p className="eyebrow">We’re glad you’re here</p>
          <h1>Let’s talk<br /><span>good things.</span></h1>
          <p>Have a question about joining the marketplace? Start by creating an account and we’ll help you find your place in the community.</p>
          <div className="route-contact-actions">
            <Link href={ROUTES.join} className="button button-primary">Get started <ArrowRightIcon /></Link>
            <Link href={ROUTES.about} className="button button-outline">About our marketplace</Link>
          </div>
        </div>
        <div className="route-contact-mark" aria-hidden="true"><MessageIcon /></div>
      </section>
      <section className="contact-form-section section-wrap" aria-labelledby="contact-form-title">
        <div className="contact-form-intro">
          <p className="eyebrow">Send us a note</p>
          <h2 id="contact-form-title">We’d love to hear from you.</h2>
          <p>Questions, ideas, or just want to say hello? Leave us a message.</p>
        </div>
        <form className="contact-form">
          <div className="contact-form-fields">
            <label>Your name<Input name="name" autoComplete="name" placeholder="Your name" required /></label>
            <label>Email address<Input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
            <label className="contact-message-field">Message<Textarea name="message" placeholder="How can we help?" rows={5} required /></label>
          </div>
          <div className="contact-form-footer">
            <p id="contact-form-status" role="status">Message sending isn’t connected yet.</p>
            <Button className="contact-form-submit" type="submit" disabled aria-describedby="contact-form-status">
              Send message <ArrowRightIcon />
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}
