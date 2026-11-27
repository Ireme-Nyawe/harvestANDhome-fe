"use client";

import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useAuth } from "@/hooks/use-auth";
import { authService } from "@/services/auth.service";
import { formatApiError } from "@/lib/api-error";
import { dashboardPath } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/constants/routes";

type FormMode = "login" | "register";
type RegistrationRole = "BUYER" | "SELLER";

export default function JoinPage() {
  const router = useRouter();
  const { profile, isLoading, signIn } = useAuth();
  const [mode, setMode] = useState<FormMode>("login");
  const [role, setRole] = useState<RegistrationRole>("BUYER");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!isLoading && profile) {
      const returnToCart = new URLSearchParams(window.location.search).get("next") === ROUTES.cart;
      router.replace(returnToCart ? ROUTES.cart : dashboardPath(profile.role));
    }
  }, [isLoading, profile, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      if (mode === "login") {
        const user = await signIn({ email, password });
        const returnToCart = new URLSearchParams(window.location.search).get("next") === ROUTES.cart;
        router.replace(returnToCart ? ROUTES.cart : dashboardPath(user.role));
      } else {
        await authService.register({
          first_name: String(formData.get("first_name") ?? "").trim(),
          last_name: String(formData.get("last_name") ?? "").trim(),
          phone: String(formData.get("phone") ?? "").trim(),
          email,
          password,
          role,
        });
        setNotice(role === "SELLER"
          ? "Your seller account is awaiting admin approval. We’ll let you know when your shop is ready."
          : "Your account is ready. Sign in to start exploring local produce.");
        if (role === "BUYER") setMode("login");
        form.reset();
      }
    } catch (cause) {
      setError(formatApiError(cause));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="join-page">
        <section className="join-intro">
          <Link href={ROUTES.home} className="back-home"><ArrowLeftIcon /> Back home</Link>
          <div className="join-intro-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> A place at the table</p>
            <h1>Good things<br />grow <span>together.</span></h1>
            <p>Find fresh food from people nearby, or share what you grow with the community. We’re glad you’re here.</p>
            <div className="join-promises">
              <div><span>01</span><p><strong>Know your grower</strong><small>Get to know the hands behind your food.</small></p></div>
              <div><span>02</span><p><strong>Keep it local</strong><small>Every order supports a nearby farm.</small></p></div>
              <div><span>03</span><p><strong>Grow with us</strong><small>Buy, sell, and make good things happen.</small></p></div>
            </div>
          </div>
          <p className="join-side-note">A little closer to the source. A lot closer to home.</p>
        </section>

        <section className="join-form-side">
          <div className="join-form-wrap">
            <div className="form-heading">
              <p className="eyebrow">{mode === "login" ? "Welcome back" : "Your next chapter starts here"}</p>
              <h2>{mode === "login" ? "Log in to your account" : "Create your account"}</h2>
              <p>{mode === "login" ? "Good to see you again. Let’s get you back to it." : "Join our community of growers and good-food lovers."}</p>
            </div>

            {error && <div className="form-message form-error" role="alert">{error}</div>}
            {notice && <div className="form-message form-success" role="status">{notice}</div>}

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "register" && (
                <>
                  <div className="form-row">
                    <label>First name<Input name="first_name" autoComplete="given-name" required /></label>
                    <label>Last name<Input name="last_name" autoComplete="family-name" required /></label>
                  </div>
                  <label>Phone number<Input name="phone" type="tel" autoComplete="tel" required /></label>
                  <label className="form-role">I’m joining as
                    <select value={role} onChange={(event) => setRole(event.target.value === "SELLER" ? "SELLER" : "BUYER")}>
                      <option value="BUYER">A buyer</option>
                      <option value="SELLER">A seller</option>
                    </select>
                  </label>
                </>
              )}
              <label>Email address<Input name="email" type="email" autoComplete="email" required /></label>
              <label>Password<Input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required /></label>
              {mode === "login" && <a className="forgot-note" href="mailto:support@harvestandhome.local">Need help signing in?</a>}
              <Button className="auth-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
                {!isSubmitting && <ArrowRightIcon />}
              </Button>
            </form>

            <p className="switch-mode">
              {mode === "login" ? "Don’t have an account?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => { setError(""); setNotice(""); setMode(mode === "login" ? "register" : "login"); }}>
                {mode === "login" ? "Register one" : "Log in"}
              </button>
            </p>
            <p className="privacy-note">By continuing, you agree to help keep our community kind and growing.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
