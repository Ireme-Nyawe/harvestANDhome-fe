import { CartCheckout } from "@/components/features/cart-checkout";

export default function CartPage() {
  return (
    <main className="section-wrap storefront-cart-page">
      <header className="section-heading">
        <div>
          <p className="eyebrow">Ready when you are</p>
          <h1>Your cart</h1>
          <p className="section-description">Review your produce and place an order with one seller.</p>
        </div>
      </header>
      <section className="dashboard-panel" aria-label="Shopping cart">
        <div className="dashboard-panel-content">
          <CartCheckout />
        </div>
      </section>
    </main>
  );
}
