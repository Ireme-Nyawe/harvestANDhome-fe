import Link from "next/link";
import {
  ArrowRightIcon,
  BasketIcon,
  CarrotIcon,
  CornIcon,
  FarmIcon,
  FlowerIcon,
  HeartIcon,
  LeafIcon,
  PepperIcon,
  TomatoIcon,
} from "@/components/ui/icons";
import { ProductCardSkeleton } from "@/components/features/product-card-skeleton";
import { ROUTES } from "@/constants/routes";

const skeletonCards = Array.from({ length: 6 }, (_, index) => index);

export function HomePage() {
  return (
    <>
      <main>
        <section className="hero-section">
          <div className="hero-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> Good food, closer to home</p>
            <h1>Fresh from the farm.<br /><span>Made for your table.</span></h1>
            <p className="hero-description">
              Meet the people who grow your food. Browse fresh local produce and bring a little more goodness to every meal.
            </p>
            <div className="hero-actions">
              <Link href={ROUTES.browse} className="button button-primary">Browse produce <ArrowRightIcon /></Link>
              <Link href={ROUTES.join} className="button button-outline">Join our community</Link>
            </div>
            <div className="hero-note">
              <div className="avatar-stack" aria-hidden="true">
                <span><LeafIcon /></span><span><CarrotIcon /></span><span><TomatoIcon /></span>
              </div>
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
                <TomatoIcon className="produce-tomato" />
                <CarrotIcon className="produce-carrot" />
                <LeafIcon className="produce-greens" />
                <CornIcon className="produce-corn" />
                <PepperIcon className="produce-pepper" />
              </div>
              <div className="produce-card-caption"><span>Picked fresh, nearby</span><FlowerIcon className="caption-mark" /></div>
            </div>
            <div className="floating-note"><FlowerIcon className="floating-note-icon" /><span>Good things<br />grow together</span></div>
            <div className="art-ground" />
          </div>
          <Link className="hero-scroll" href={ROUTES.browse}><span /> Browse all produce</Link>
        </section>

        <section className="benefits-strip">
          <div className="benefit-item"><span className="benefit-icon"><BasketIcon /></span><div><strong>Picked with care</strong><small>Fresh from local growers</small></div></div>
          <div className="benefit-item"><span className="benefit-icon"><FarmIcon /></span><div><strong>Rooted nearby</strong><small>Support your community</small></div></div>
          <div className="benefit-item"><span className="benefit-icon"><HeartIcon /></span><div><strong>Good for everyone</strong><small>Farmers, families, and more</small></div></div>
        </section>

        <section className="products-section section-wrap">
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
              <ProductCardSkeleton index={card} key={card} />
            ))}
          </div>
        </section>

        <section className="community-section section-wrap">
          <div className="community-copy">
            <p className="eyebrow">A marketplace with a little more heart</p>
            <h2>Better food starts<br />with <span>good neighbors.</span></h2>
            <p>Whether you grow it, deliver it, or love to cook with it, there’s a place for you at our table.</p>
            <Link href={ROUTES.join} className="button button-light">Come on in <ArrowRightIcon /></Link>
          </div>
          <div className="community-stamp" aria-hidden="true"><span>GROWN</span><FlowerIcon /><span>TOGETHER</span></div>
        </section>
      </main>
    </>
  );
}
