"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BasketIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { marketplaceService } from "@/services/marketplace.service";
import type { Category, Product } from "@/types/marketplace";
import { ProductCardSkeleton } from "@/components/features/product-card-skeleton";
import { useCart } from "@/context/cart-context";
import { useToast } from "@/components/layout/toast-provider";
import { productImages } from "@/lib/product";
import Image from "next/image";
import Link from "next/link";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { formatCurrency } from "@/lib/currency";

export function RecentProducts({ limit = 6 }: { limit?: number }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      marketplaceService.products({ ordering: "-created_at", page: 1 }),
      marketplaceService.allCategories(),
    ])
      .then(([page, categoryPage]) => {
        setProducts(page.results.slice(0, limit));
        setCategories(categoryPage);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Fresh picks could not be loaded."))
      .finally(() => setLoading(false));
  }, [limit]);

  if (loading) {
    return (
      <div className="product-grid" aria-live="polite" aria-busy="true">
        {Array.from({ length: limit }, (_, index) => <ProductCardSkeleton index={index} key={index} />)}
      </div>
    );
  }
  if (error) return <p className="marketplace-empty marketplace-error" role="alert">{error}</p>;
  if (!products.length) return <p className="marketplace-empty">No fresh produce is available yet.</p>;
  return <ProductGrid products={products} categories={categories} />;
}

export function MarketplaceBrowser() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const latestRequest = useRef(0);
  const firstFilterEffect = useRef(true);

  const load = useCallback(async (searchValue: string, categoryValue: string, pageValue = 1) => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    setError("");
    try {
      const productPage = await marketplaceService.products({
        search: searchValue || undefined,
        category: categoryValue || undefined,
        ordering: "-created_at",
        page: pageValue,
      });
      if (requestId !== latestRequest.current) return;
      setProducts(productPage.results);
      setPage(pageValue);
      setCount(productPage.count);
    } catch (cause) {
      if (requestId === latestRequest.current) {
        setError(cause instanceof Error ? cause.message : "Produce could not be loaded.");
      }
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++latestRequest.current;
    Promise.all([
      marketplaceService.allCategories(),
      marketplaceService.products({ ordering: "-created_at" }),
    ])
      .then(([categoryPage, productPage]) => {
        if (cancelled) return;
        setCategories(categoryPage);
        if (requestId !== latestRequest.current) return;
        setProducts(productPage.results);
        setCount(productPage.count);
      })
      .catch((cause) => {
        if (!cancelled && requestId === latestRequest.current) {
          setError(cause instanceof Error ? cause.message : "Produce could not be loaded.");
        }
      })
      .finally(() => {
        if (!cancelled && requestId === latestRequest.current) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (firstFilterEffect.current) {
      firstFilterEffect.current = false;
      return;
    }
    void load(debouncedSearch, category, 1);
  }, [debouncedSearch, category, load]);

  return (
    <>
      <div className="marketplace-filters">
        <label>
          Search
          <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try tomatoes or greens" />
        </label>
        <label>
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All produce</option>
            {categories.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
        </label>
        {(search || category) && (
          <Button type="button" variant="outline" onClick={() => { setSearch(""); setDebouncedSearch(""); setCategory(""); }}>
            Clear filters
          </Button>
        )}
      </div>
      {loading ? (
        <LoadingSpinner label="Loading produce" />
      ) : error ? (
        <p className="marketplace-empty marketplace-error" role="alert">{error}</p>
      ) : !products.length ? (
        <p className="marketplace-empty">No produce matches this search yet.</p>
      ) : (
        <>
          <ProductGrid products={products} categories={categories} />
          {count > 20 && (
            <nav className="marketplace-pagination" aria-label="Product pages">
              <Button type="button" variant="outline" disabled={loading || page <= 1} onClick={() => void load(debouncedSearch, category, page - 1)}>Previous</Button>
              <span>Page {page} of {Math.ceil(count / 20)}</span>
              <Button type="button" variant="outline" disabled={loading || page >= Math.ceil(count / 20)} onClick={() => void load(debouncedSearch, category, page + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
    </>
  );
}

function ProductGrid({ products, categories }: { products: Product[]; categories: Category[] }) {
  const cart = useCart();
  const { showToast } = useToast();
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  return (
    <>
      <div className="product-grid">
        {products.map((product) => (
          <article className="marketplace-product-card" key={product.id}>
            <Link className="marketplace-product-image" href={`/product/${encodeURIComponent(product.id)}`} aria-label={`View ${product.name}`}>
              {productImages(product)[0]
                ? <Image src={productImages(product)[0]} alt={product.name} width={640} height={400} unoptimized />
                : <BasketIcon />}
            </Link>
            <div className="marketplace-product-copy">
              <p className="marketplace-product-category">{categoryNames.get(product.category) ?? product.category_name ?? "Fresh produce"}</p>
              <h3><Link href={`/product/${encodeURIComponent(product.id)}`}>{product.name}</Link></h3>
              <p className="marketplace-product-seller">{product.seller_name ?? "Local farm"}</p>
              {product.description && <p>{product.description}</p>}
              <div className="marketplace-product-footer">
                <strong>{formatCurrency(product.price)}</strong>
                <span>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</span>
              </div>
              <Button type="button" onClick={() => {
                if (product.stock < 1) {
                  showToast(`${product.name} is out of stock.`, "error");
                  return;
                }
                if (cart.add(product)) {
                  showToast(`${product.name} added to your cart.`, "success");
                } else {
                  const message = cart.lines.some((line) => line.product.seller !== product.seller)
                    ? "Your cart is for one seller at a time. Place this order first, then start a separate order for another seller."
                    : `Only ${product.stock} ${product.name} available in stock.`;
                  showToast(message, "error");
                }
              }}>
                Add to cart
              </Button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
