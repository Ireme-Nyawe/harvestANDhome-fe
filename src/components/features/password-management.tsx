"use client";

import { FormEvent, useState } from "react";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type PasswordResetTarget =
  | { mode: "self" }
  | { mode: "deliverer" | "admin"; userId: string; userLabel: string };

export function PasswordResetForm({ target }: { target: PasswordResetTarget }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSaving(true);
    setError("");
    setSuccess("");

    const input = {
      new_password: String(form.get("new_password")),
      confirm_new_password: String(form.get("confirm_new_password")),
    };

    try {
      if (target.mode === "self") {
        await authService.changeOwnPassword({
          current_password: String(form.get("current_password")),
          ...input,
        });
      } else if (target.mode === "deliverer") {
        await authService.resetDelivererPassword(target.userId, input);
      } else {
        await authService.resetAdminUserPassword(target.userId, input);
      }
      formElement.reset();
      setSuccess(target.mode === "self" ? "Your password was changed." : "The password was reset successfully.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The password could not be changed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="dashboard-form password-reset-form" onSubmit={(event) => void submit(event)}>
      {target.mode !== "self" && (
        <p className="password-reset-target">
          Resetting password for <strong>{target.userLabel}</strong> · ID {target.userId}
        </p>
      )}
      {target.mode === "self" && (
        <label>Current password
          <Input name="current_password" type="password" autoComplete="current-password" required />
        </label>
      )}
      <label>New password
        <Input name="new_password" type="password" autoComplete="new-password" required />
      </label>
      <label>Confirm new password
        <Input name="confirm_new_password" type="password" autoComplete="new-password" required />
      </label>
      {error && <p className="dashboard-status dashboard-error password-reset-message" role="alert">{error}</p>}
      {success && <p className="dashboard-status password-reset-message" role="status">{success}</p>}
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : target.mode === "self" ? "Change password" : "Reset password"}
      </Button>
    </form>
  );
}

export function UserPasswordResetButton({
  userId,
  userLabel,
  scope,
}: {
  userId: string;
  userLabel: string;
  scope: "admin" | "deliverer";
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>Reset password</Button>
      {open && (
        <div className="dashboard-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section className="dashboard-modal password-reset-dialog" role="dialog" aria-modal="true" aria-labelledby="password-reset-title">
            <div className="dashboard-modal-heading">
              <div><p className="eyebrow">Account security</p><h2 id="password-reset-title">Reset password</h2></div>
              <button type="button" className="dashboard-modal-close" onClick={() => setOpen(false)} aria-label="Close password reset">×</button>
            </div>
            <PasswordResetForm target={{ mode: scope, userId, userLabel }} />
          </section>
        </div>
      )}
    </>
  );
}
