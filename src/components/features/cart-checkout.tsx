"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/context/cart-context";
import { useToast } from "@/components/layout/toast-provider";
import { marketplaceService } from "@/services/marketplace.service";
import { formatCurrency } from "@/lib/currency";

export function CartCheckout({ onOrderPlaced }: { onOrderPlaced?: () => Promise<void> }) {
  const cart = useCart();
  const { profile } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [placingOrder, setPlacingOrder] = useState(false);

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.lines.length) return;
    if (!profile) {
      showToast("Sign in to place your order. Your cart will be saved.", "info");
      router.push(`${ROUTES.join}?next=${encodeURIComponent(ROUTES.cart)}`);
      return;
    }
    if (profile.role === "ADMIN") {
      showToast("Admin accounts cannot place marketplace orders. Sign in with a buyer, seller, or deliverer account.", "error");
      return;
    }
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPlacingOrder(true);
    try {
      const currentProducts = await Promise.all(
        cart.lines.map(({ product }) => marketplaceService.product(product.id)),
      );
      if (currentProducts.some((product) => product.seller !== currentProducts[0].seller)) {
        showToast("This order includes products from different sellers. Place the current order first, then make a separate order for another seller.", "error");
        return;
      }
      const changed = currentProducts.some((product, index) =>
        product.price !== cart.lines[index].product.price ||
        product.stock !== cart.lines[index].product.stock,
      );
      cart.refreshProducts(currentProducts);
      if (currentProducts.some((product, index) => cart.lines[index].quantity > product.stock)) {
        showToast("Stock changed and one or more cart quantities are no longer available. Review your cart before placing the order.", "error");
        return;
      }
      if (changed) {
        showToast("Product prices or stock changed. Review the updated cart before placing the order.", "error");
        return;
      }

      await marketplaceService.checkout({
        seller: currentProducts[0].seller,
        address: String(form.get("address") ?? "").trim(),
        items: cart.lines.map(({ product, quantity }) => ({ product: product.id, quantity })),
      });
      cart.clear();
      formElement.reset();
      showToast("Order placed successfully. Track its status from your purchases.", "success");
      await onOrderPlaced?.();
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : "The order could not be placed. Your cart is saved.", "error");
    } finally {
      setPlacingOrder(false);
    }
  }

  if (!cart.lines.length) {
    return (
      <div className="dashboard-empty-state">
        <p>Your cart is empty. Browse produce and add items from one seller.</p>
        <Link className="button button-primary" href={ROUTES.browse}>Browse produce</Link>
      </div>
    );
  }

  return (
    <div className="cart-checkout">
      {cart.notice && <p className="dashboard-status" role="status">{cart.notice}</p>}
      <p className="dashboard-cart-note">
        Orders can include products from one seller only. Place this order first, then start a separate order for another seller.
      </p>
      {cart.lines.map(({ product, quantity }) => (
        <div className="dashboard-row" key={product.id}>
          <div>
            <strong>{product.name}</strong>
            <p>{formatCurrency(product.price)} each · {product.stock > 0 ? `${product.stock} in stock` : "Unavailable"}</p>
          </div>
          <div className="cart-line-controls">
            <label>Quantity
              <Input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                disabled={placingOrder || product.stock < 1}
                onChange={(event) => cart.setQuantity(product.id, Number(event.target.value))}
              />
            </label>
            <strong>{formatCurrency(Number(product.price) * quantity)}</strong>
            <Button type="button" variant="outline" disabled={placingOrder} onClick={() => cart.remove(product.id)}>Remove</Button>
          </div>
        </div>
      ))}
      <div className="dashboard-cart-total"><span>Cart total</span><strong>{formatCurrency(cart.total)}</strong></div>
      {!profile && (
        <div className="cart-sign-in-note">
          <p>Sign in is required to place an order and track delivery. Your cart stays saved while you sign in.</p>
          <Link className="button button-outline" href={`${ROUTES.join}?next=${encodeURIComponent(ROUTES.cart)}`}>Sign in to continue</Link>
        </div>
      )}
      {profile && profile.role === "ADMIN" && (
        <p className="dashboard-status dashboard-error" role="alert">
          Admin accounts cannot place marketplace orders. Sign in with a buyer, seller, or deliverer account.
        </p>
      )}
      <form className="dashboard-form dashboard-checkout-form" onSubmit={(event) => void checkout(event)}>
        <label>Delivery address<Textarea name="address" rows={3} required /></label>
        {profile?.phone && <p className="checkout-phone-note">Delivery contact: {profile.phone} (from your registered account)</p>}
        <Button type="submit" disabled={placingOrder || !profile || profile.role === "ADMIN"}>
          {placingOrder ? "Placing order…" : "Place order"}
        </Button>
      </form>
    </div>
  );
}
