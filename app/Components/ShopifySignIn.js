"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flower2, Mail, ArrowRight, ChevronLeft } from "lucide-react";
import {
  forgetSignedInCustomer,
  saveSignedInCustomer,
  shopifySignInUrl,
} from "../lib/auth";

// Shown at /login, /register and /forgot-password when customers sign in with
// a one-time code on Shopify's page instead of a password.

const COPY = {
  login: {
    title: "Sign in",
    intro: "Sign in to your Rosélle Studio account",
    other: "New here? The same button creates your account.",
  },
  register: {
    title: "Create your account",
    intro: "Track your orders and check out faster",
    other: "Already have an account? The same button signs you in.",
  },
  forgot: {
    title: "No password needed",
    intro: "Signing in no longer uses a password",
    other: "New here? The same button creates your account.",
  },
};

const ERRORS = {
  cancelled: "Sign-in was cancelled. You can try again below.",
  expired: "That sign-in took too long. Please try again.",
  failed: "We couldn't sign you in. Please try again.",
  unavailable:
    "Sign-in isn't available right now. Please try again in a few minutes.",
};

// Only ever send people on to a page of this site.
function safeNext(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "";
  if (value.includes("\\") || value.startsWith("/api/")) return "";
  return value;
}

export default function ShopifySignIn({ mode = "login" }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [returnTo, setReturnTo] = useState("");
  const [error, setError] = useState("");
  const copy = COPY[mode] || COPY.login;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = safeNext(params.get("redirect"));
    setReturnTo(next);
    setError(ERRORS[params.get("error")] || "");

    // Already signed in (or just back from Shopify)? Remember the customer in
    // this browser and move on.
    let cancelled = false;
    fetch("/api/customer/account", { cache: "no-store" })
      .then(async (response) => {
        if (cancelled) return;
        if (response.ok) {
          const data = await response.json();
          if (data?.customer) {
            saveSignedInCustomer(data.customer);
            router.replace(next || "/Account");
            return;
          }
        }
        if (response.status === 401) forgetSignedInCustomer();
        setChecking(false);
      })
      .catch(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-stone-50/30 to-white flex items-center justify-center">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50/30 to-white">
      <div className="px-5 lg:px-8 xl:px-[8%] py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-800 transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-sm overflow-hidden border border-stone-200">
          <div className="h-2 bg-gradient-to-r from-stone-800 to-stone-900"></div>

          <div className="p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-stone-100 to-amber-100 rounded-full mb-4 border border-stone-200">
                <Flower2 className="text-stone-700" size={32} />
              </div>
              <h1 className="text-3xl font-bold text-stone-800 mb-2">
                {copy.title}
              </h1>
              <p className="text-stone-600">{copy.intro}</p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
              >
                {error}
              </div>
            )}

            <div className="mb-6 p-4 bg-stone-50 border border-stone-200 rounded-xl flex gap-3">
              <Mail
                className="text-stone-500 shrink-0 mt-0.5"
                size={18}
                aria-hidden="true"
              />
              <p className="text-stone-700 text-sm">
                Enter your email on the next page and we&apos;ll send you a
                one-time code. There&apos;s no password to remember.
              </p>
            </div>

            {/* A plain link on purpose: this leaves the site for Shopify's sign-in page. */}
            <a
              href={shopifySignInUrl(returnTo)}
              className="w-full py-4 bg-stone-800 text-white rounded-full hover:bg-stone-900 transition-all shadow-sm hover:shadow-md font-semibold flex items-center justify-center gap-3 border border-stone-900"
            >
              <span>Continue with email</span>
              <ArrowRight size={20} aria-hidden="true" />
            </a>

            <p className="text-stone-500 text-sm text-center mt-6">
              {copy.other}
            </p>
            <p className="text-stone-500 text-xs text-center mt-3">
              You&apos;ll sign in on a secure page from Shopify, the service
              that runs our shop.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
