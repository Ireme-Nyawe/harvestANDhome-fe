"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { marketplaceService } from "@/services/marketplace.service";
import type { Category } from "@/types/marketplace";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function CategoryManagement({
  categories,
  onRefresh,
}: {
  categories: Category[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<Category | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const input = {
        name: String(form.get("name")).trim(),
        description: String(form.get("description")).trim(),
      };
      if (editing) await marketplaceService.updateCategory(editing.id, input);
      else await marketplaceService.createCategory(input);
      setEditing(null);
      formElement.reset();
      setNotice(editing ? "Category updated." : "Category created.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Category could not be saved.");
      setSaving(false);
      return;
    }
    try {
      await onRefresh();
    } catch (cause) {
      setError(`Category saved, but the list could not be refreshed: ${cause instanceof Error ? cause.message : "refresh failed."}`);
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    setError("");
    setNotice("");
    try {
      await marketplaceService.deleteCategory(category.id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Category could not be removed.");
      return;
    }
    try {
      await onRefresh();
      setNotice("Category removed.");
    } catch (cause) {
      setError(`Category removed, but the list could not be refreshed: ${cause instanceof Error ? cause.message : "refresh failed."}`);
    }
  }

  return (
    <div className="category-management">
      <form className="dashboard-form" onSubmit={(event) => void save(event)} key={editing?.id ?? "new-category"}>
        <h3>{editing ? `Edit ${editing.name}` : "Add a category"}</h3>
        <label>Name<Input name="name" defaultValue={editing?.name ?? ""} maxLength={100} required /></label>
        <label>Description<Textarea name="description" rows={3} defaultValue={editing?.description ?? ""} /></label>
        {error && <p className="dashboard-status dashboard-error" role="alert">{error}</p>}
        {notice && <p className="dashboard-status" role="status">{notice}</p>}
        <div className="dashboard-row-actions">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save category" : "Add category"}</Button>
          {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>}
        </div>
      </form>
      <div className="category-management-list">
        {categories.length ? categories.map((category) => (
          <article className="dashboard-row" key={category.id}>
            <div><strong>{category.name}</strong><p>{category.description || "No description"}</p></div>
            <div className="dashboard-row-actions">
              <Button type="button" variant="outline" onClick={() => { setEditing(category); setError(""); setNotice(""); }}>Edit</Button>
              <Button type="button" variant="outline" onClick={() => setPendingRemoval(category)}>Remove</Button>
            </div>
          </article>
        )) : <p className="dashboard-empty">No categories have been created yet.</p>}
      </div>
      {pendingRemoval && (
        <ConfirmDialog
          title="Remove category?"
          message={`Remove the ${pendingRemoval.name} category? This may affect products assigned to it.`}
          confirmLabel="Remove category"
          onCancel={() => setPendingRemoval(null)}
          onConfirm={() => {
            const category = pendingRemoval;
            setPendingRemoval(null);
            void remove(category);
          }}
        />
      )}
    </div>
  );
}
