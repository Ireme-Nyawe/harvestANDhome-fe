"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { marketplaceService } from "@/services/marketplace.service";
import type { Category, Product } from "@/types/marketplace";
import type { UserProfile } from "@/types/auth";
import { productImages } from "@/lib/product";
import { useToast } from "@/components/layout/toast-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatCurrency } from "@/lib/currency";
import Image from "next/image";

export function ProductManagement({
  products,
  categories,
  sellers,
  onRefresh,
}: {
  products: Product[];
  categories: Category[];
  sellers?: UserProfile[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [removingImage, setRemovingImage] = useState<{ productId: string; index: number } | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<
    | { type: "product"; product: Product }
    | { type: "image"; product: Product; index: number }
    | null
  >(null);
  const { showToast } = useToast();
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const sellerNames = new Map((sellers ?? []).map((seller) => [
    seller.id ?? "",
    [seller.first_name, seller.last_name].filter(Boolean).join(" ") || seller.email,
  ]));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const input = {
      category: String(form.get("category")),
      name: String(form.get("name")).trim(),
      description: String(form.get("description")).trim(),
      price: String(form.get("price")),
      stock: Number(form.get("stock")),
      ...(sellers !== undefined ? { seller: String(form.get("seller")) } : {}),
    };
    const images = form.getAll("images").filter((file): file is File => file instanceof File && file.size > 0);
    let saved: Product;
    try {
      saved = editing
        ? await marketplaceService.updateProduct(editing.id, input)
        : await marketplaceService.createProduct(input);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Product could not be saved.");
      showToast(cause instanceof Error ? cause.message : "Product could not be saved.", "error");
      setSaving(false);
      return;
    }

    setEditing(null);
    formElement.reset();
    let uploaded = 0;
    for (const [index, image] of images.entries()) {
      try {
        await marketplaceService.uploadProductImage(saved.id, image);
        uploaded += 1;
      } catch (cause) {
        const detail = cause instanceof Error ? cause.message : "upload failed.";
        const message = `Product saved, but image ${index + 1} (${image.name}) could not be uploaded: ${detail}`;
        setError(message);
        showToast(message, "error");
        try {
          await onRefresh();
        } catch (refreshCause) {
          setError(`${message} Product list refresh also failed: ${refreshCause instanceof Error ? refreshCause.message : "refresh failed."}`);
        }
        setSaving(false);
        return;
      }
    }
    const successMessage = `${editing ? "Product updated." : "Product created."}${uploaded ? ` ${uploaded} image${uploaded === 1 ? "" : "s"} uploaded.` : ""}`;
    setNotice(successMessage);
    showToast(successMessage, "success");
    try {
      await onRefresh();
    } catch (cause) {
      setError(`Product saved, but the list could not be refreshed: ${cause instanceof Error ? cause.message : "refresh failed."}`);
    } finally {
      setSaving(false);
    }
  }

  async function remove(product: Product) {
    setError("");
    setNotice("");
    try {
      await marketplaceService.deleteProduct(product.id);
      setNotice("Product removed.");
      showToast(`${product.name} removed.`, "success");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Product could not be removed.");
      showToast(cause instanceof Error ? cause.message : "Product could not be removed.", "error");
      return;
    }
    try {
      await onRefresh();
    } catch (cause) {
      setError(`Product removed, but the list could not be refreshed: ${cause instanceof Error ? cause.message : "refresh failed."}`);
    }
  }

  async function removeImage(product: Product, index: number) {
    const images = productImages(product);
    if (!images[index]) return;
    setRemovingImage({ productId: product.id, index });
    setError("");
    try {
      await marketplaceService.removeProductImage(product.id, index);
      showToast(`Image ${index + 1} removed from ${product.name}.`, "success");
      await onRefresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : `Image ${index + 1} could not be removed.`;
      setError(message);
      showToast(message, "error");
    } finally {
      setRemovingImage(null);
    }
  }

  function startEditing(product: Product) {
    setEditing(product);
    setError("");
    setNotice("");
  }

  return (
    <div className="product-management">
      <form className="dashboard-form product-editor" onSubmit={(event) => void save(event)} key={editing?.id ?? "new-product"}>
        <div className="product-editor-heading">
          <h3>{editing ? `Edit ${editing.name}` : "Add a product"}</h3>
          {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel edit</Button>}
        </div>
        <label>Category
          <select name="category" defaultValue={editing?.category ?? ""} required>
            <option value="" disabled>Select a category</option>
            {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
          </select>
        </label>
        {sellers && (
          <label>Farm owner
            <select name="seller" defaultValue={editing?.seller ?? ""} required>
              <option value="" disabled>Select a seller</option>
              {sellers.filter((seller) => seller.status === "ACTIVE").map((seller) => (
                <option value={seller.id} key={seller.id}>
                  {[seller.first_name, seller.last_name].filter(Boolean).join(" ") || seller.email}
                </option>
              ))}
            </select>
            {!sellers.some((seller) => seller.status === "ACTIVE") && <small className="dashboard-hint">No active sellers are available to assign.</small>}
          </label>
        )}
        <label className="product-editor-name">Product name<Input name="name" defaultValue={editing?.name ?? ""} required maxLength={200} /></label>
        <label className="product-editor-full">Description<Textarea name="description" rows={3} defaultValue={editing?.description ?? ""} /></label>
        <div className="product-editor-pair">
          <label>Price<Input name="price" type="number" step="0.01" min="0" defaultValue={editing?.price ?? ""} required /></label>
          <label>Stock<Input name="stock" type="number" min="0" defaultValue={editing?.stock ?? 0} required /></label>
        </div>
        <label className="product-editor-full">Product images<input name="images" type="file" accept="image/*" multiple /></label>
        {error && <p className="dashboard-status dashboard-error" role="alert">{error}</p>}
        {notice && <p className="dashboard-status" role="status">{notice}</p>}
        <Button type="submit" disabled={saving || categories.length === 0}>
          {saving ? "Saving…" : editing ? "Save product" : "Add product"}
        </Button>
        {categories.length === 0 && <p className="dashboard-hint">An admin needs to add a product category before products can be listed.</p>}
      </form>

      <div className="product-management-list">
        {products.length ? products.map((product) => (
          <article className="product-management-row" key={product.id}>
            <div className="product-management-thumbnails" role="group" aria-label={`${productImages(product).length} product images`}>
              {productImages(product).map((image, index) => (
                <span className="product-management-image" key={`${image}-${index}`}>
                  <Image src={image} alt={`${product.name}, image ${index + 1}`} width={38} height={38} unoptimized />
                  <small>{index + 1}</small>
                  <button
                    type="button"
                    disabled={removingImage?.productId === product.id}
                    onClick={() => setPendingRemoval({ type: "image", product, index })}
                    aria-label={`Remove image ${index + 1} from ${product.name}`}
                  >×</button>
                </span>
              ))}
              {!productImages(product).length && <div className="product-management-thumb" aria-hidden="true">✦</div>}
            </div>
            <div className="product-management-info">
              <strong>{product.name}</strong>
              <span>{categoryNames.get(product.category) ?? product.category_name ?? "Uncategorized"} · {product.seller_name ?? sellerNames.get(product.seller) ?? "Local farm"}</span>
              <small>{formatCurrency(product.price)} · {product.stock} in stock</small>
            </div>
            <div className="dashboard-row-actions">
              <Button type="button" variant="outline" onClick={() => startEditing(product)}>Edit</Button>
              <Button type="button" variant="outline" onClick={() => setPendingRemoval({ type: "product", product })}>Remove</Button>
            </div>
          </article>
        )) : <p className="dashboard-empty">No products listed yet. Add the first one above.</p>}
      </div>
      {pendingRemoval && (
        <ConfirmDialog
          title={pendingRemoval.type === "product" ? "Remove product?" : "Remove product image?"}
          message={pendingRemoval.type === "product"
            ? `Remove ${pendingRemoval.product.name} from the marketplace?`
            : `Remove image ${pendingRemoval.index + 1} from ${pendingRemoval.product.name}?`}
          confirmLabel={pendingRemoval.type === "product" ? "Remove product" : "Remove image"}
          onCancel={() => setPendingRemoval(null)}
          onConfirm={() => {
            const removal = pendingRemoval;
            setPendingRemoval(null);
            if (removal.type === "product") void remove(removal.product);
            else void removeImage(removal.product, removal.index);
          }}
        />
      )}
    </div>
  );
}
