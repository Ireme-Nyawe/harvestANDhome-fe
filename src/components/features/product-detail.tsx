"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { useToast } from "@/components/layout/toast-provider";
import { marketplaceService } from "@/services/marketplace.service";
import { productImages } from "@/lib/product";
import type { Category, Product } from "@/types/marketplace";
import Image from "next/image";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { formatCurrency } from "@/lib/currency";

export function ProductDetail({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const cart = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    Promise.all([marketplaceService.product(id), marketplaceService.allCategories()])
      .then(([loadedProduct, loadedCategories]) => {
        if (!active) return;
        setProduct(loadedProduct);
        setCategories(loadedCategories);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Product details could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!fullscreen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setFullscreen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [fullscreen]);

  if (loading) return <main className="section-wrap product-detail-page"><LoadingSpinner label="Loading product" /></main>;
  if (error || !product) {
    return (
      <main className="section-wrap product-detail-page">
        <p className="marketplace-empty marketplace-error" role="alert">{error || "This product could not be found."}</p>
        <Link href="/browse">Back to browsing</Link>
      </main>
    );
  }

  const currentProduct = product;
  const images = productImages(currentProduct);
  const category = categories.find((item) => item.id === currentProduct.category)?.name ?? currentProduct.category_name ?? "Fresh produce";
  const selected = Math.min(selectedImage, Math.max(images.length - 1, 0));
  const sellerName = currentProduct.seller_name ?? "Local farm";

  function addToCart() {
    if (currentProduct.stock < 1) {
      showToast(`${currentProduct.name} is out of stock.`, "error");
      return;
    }
    if (cart.add(currentProduct)) {
      showToast(`${currentProduct.name} added to your cart.`, "success");
      return;
    }
    const message = cart.lines.some((line) => line.product.seller !== currentProduct.seller)
      ? "Your cart is for one seller at a time. Place the current order first, then make another order for this seller."
      : `Only ${currentProduct.stock} ${currentProduct.name} available in stock.`;
    showToast(message, "error");
  }

  return (
    <main className="section-wrap product-detail-page">
      <p className="eyebrow"><Link href="/browse">Browse produce</Link> / {category}</p>
      <div className="product-detail-layout">
        <section className="product-detail-gallery" aria-label={`${currentProduct.name} images`}>
          <div className="product-detail-main-image">
            {images[selected]
              ? <Image src={images[selected]} alt={`${currentProduct.name}, image ${selected + 1}`} fill sizes="(max-width: 650px) 100vw, 60vw" unoptimized />
              : <span aria-hidden="true">Fresh produce</span>}
            {images[selected] && (
              <button type="button" className="product-image-expand" onClick={() => setFullscreen(true)} aria-label="View product image full screen">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3" />
                </svg>
              </button>
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="product-image-arrow product-image-previous"
                  onClick={() => setSelectedImage((selected + images.length - 1) % images.length)}
                  aria-label="Previous product image"
                >‹</button>
                <button
                  type="button"
                  className="product-image-arrow product-image-next"
                  onClick={() => setSelectedImage((selected + 1) % images.length)}
                  aria-label="Next product image"
                >›</button>
                <span className="product-image-count">{selected + 1} / {images.length}</span>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="product-detail-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  className={index === selected ? "product-thumbnail selected" : "product-thumbnail"}
                  onClick={() => setSelectedImage(index)}
                  key={`${image}-${index}`}
                  aria-label={`Show image ${index + 1}`}
                  aria-pressed={index === selected}
                >
                  <Image src={image} alt="" fill sizes="68px" unoptimized />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="product-detail-info">
          <p className="marketplace-product-category">{category}</p>
          <h1>{currentProduct.name}</h1>
          <p className="product-detail-seller">{sellerName}</p>
          <strong className="product-detail-price">{formatCurrency(currentProduct.price)}</strong>
          <p className="product-detail-stock">{currentProduct.stock > 0 ? `${currentProduct.stock} available` : "Currently out of stock"}</p>
          <div className="product-detail-description">
            <h2>About this produce</h2>
            <p>{currentProduct.description || "Fresh produce, grown with care by a local farm."}</p>
          </div>
          <Button type="button" onClick={addToCart}>Add to cart</Button>
          <Link className="product-detail-cart-link" href="/cart">View cart ({cart.itemCount})</Link>
        </section>
      </div>
      {fullscreen && images[selected] && (
        <div className="product-image-lightbox" role="dialog" aria-modal="true" aria-label={`${currentProduct.name} image viewer`} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setFullscreen(false);
        }}>
          <button type="button" className="product-image-lightbox-close" onClick={() => setFullscreen(false)} aria-label="Close full screen image">×</button>
          <div className="product-image-lightbox-content">
            <Image src={images[selected]} alt={`${currentProduct.name}, image ${selected + 1}`} fill sizes="100vw" unoptimized />
          </div>
          {images.length > 1 && (
            <>
              <button type="button" className="product-image-lightbox-arrow product-image-lightbox-previous" onClick={() => setSelectedImage((selected + images.length - 1) % images.length)} aria-label="Previous product image">‹</button>
              <button type="button" className="product-image-lightbox-arrow product-image-lightbox-next" onClick={() => setSelectedImage((selected + 1) % images.length)} aria-label="Next product image">›</button>
              <span className="product-image-lightbox-count">{selected + 1} / {images.length}</span>
            </>
          )}
        </div>
      )}
    </main>
  );
}
