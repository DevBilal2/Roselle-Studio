"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Lock,
  ArrowRight,
  ChevronLeft,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  customerActivate,
  customerReset,
  getCustomerData,
} from "../lib/shopify";

// The page behind the links in two Shopify emails (older, password sign-in):
// - "reset": the password reset email, at /reset-password/<id>/<token>
// - "activate": the customer account invite, at /activate-account/<id>/<token>
// Both let the customer choose a password and then sign them in.
const MODES = {
  reset: {
    save: customerReset,
    title: "Set a new password",
    deadLinkText:
      "This link has expired or was already used. Ask for a new one and we'll email it to you.",
    deadLinkHref: "/forgot-password",
    deadLinkLabel: "Send me a new link",
    savedText:
      "Your new password is saved. Sign in with your email and new password.",
  },
  activate: {
    save: customerActivate,
    title: "Activate your account",
    deadLinkText:
      "This link has expired or was already used. If you already chose a password, sign in with it. If not, please contact us and we'll send a new link.",
    deadLinkHref: "/login",
    deadLinkLabel: "Go to sign in",
    savedText:
      "Your account is ready. Sign in with your email and the password you just chose.",
  },
};

// Shopify accepts 5 to 40 characters. The site asks for at least 8.
const MIN_LENGTH = 8;
const MAX_LENGTH = 40;

// Error codes from Shopify that mean the link itself can't be used any more.
const DEAD_LINK_CODES = [
  "TOKEN_INVALID",
  "NOT_FOUND",
  "UNIDENTIFIED_CUSTOMER",
  "ALREADY_ENABLED",
];

function readParam(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function isDeadLinkError(error) {
  if (DEAD_LINK_CODES.includes(error.code)) return true;
  const fields = Array.isArray(error.field) ? error.field : [];
  if (
    fields.includes("resetToken") ||
    fields.includes("activationToken") ||
    fields.includes("id")
  ) {
    return true;
  }
  return /token|expired|unidentified|invalid id|already enabled/i.test(
    error.message || ""
  );
}

export default function SetPasswordForm({ mode = "reset" }) {
  const copy = MODES[mode] || MODES.reset;
  const router = useRouter();
  const params = useParams();
  const customerId = readParam(params?.id);
  const resetToken = readParam(params?.token);
  const linkLooksValid = /^\d+$/.test(customerId) && resetToken.length > 0;

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [deadLink, setDeadLink] = useState(!linkLooksValid);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!password || !confirm) {
      setError("Please enter your new password in both boxes.");
      return;
    }
    if (password.length < MIN_LENGTH) {
      setError(`Your password needs at least ${MIN_LENGTH} characters.`);
      return;
    }
    if (password.length > MAX_LENGTH) {
      setError(`Your password can be at most ${MAX_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }

    setIsLoading(true);

    let tokenData;
    try {
      tokenData = await copy.save(customerId, resetToken, password);
    } catch (err) {
      setIsLoading(false);
      if (isDeadLinkError(err)) {
        setDeadLink(true);
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
      return;
    }

    // The password is saved. Sign the customer in the same way the sign-in page does.
    try {
      const customerData = await getCustomerData(tokenData.accessToken);
      const userData = {
        id: customerData.id,
        shopifyId: customerData.id,
        firstName: customerData.firstName || "",
        lastName: customerData.lastName || "",
        email: customerData.email,
        phone: customerData.phone || "Not provided",
        acceptsMarketing: customerData.acceptsMarketing || false,
        createdAt: customerData.createdAt,
        accessToken: tokenData.accessToken,
        tokenExpires: tokenData.expiresAt,
      };

      localStorage.setItem("bloomcraft_user", JSON.stringify(userData));
      localStorage.setItem("bloomcraft_logged_in", "true");
      localStorage.setItem("bloomcraft_token", tokenData.accessToken);

      router.replace("/Account");
    } catch {
      // Saved, but the automatic sign-in didn't work: send them to sign in.
      setIsLoading(false);
      setSaved(true);
    }
  };

  const clearError = () => {
    if (error) setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50/30 to-white">
      <div className="px-5 lg:px-8 xl:px-[8%] py-4">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-800 transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back to Sign in</span>
        </Link>
      </div>

      <div className="flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-sm overflow-hidden border border-stone-200">
          <div className="h-2 bg-gradient-to-r from-stone-800 to-stone-900" />
          <div className="p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-stone-100 to-amber-100 rounded-full mb-4 border border-stone-200">
                <KeyRound className="text-stone-700" size={32} />
              </div>
              <h1 className="text-3xl font-bold text-stone-800 mb-2">
                {copy.title}
              </h1>
              {!deadLink && !saved && (
                <p className="text-stone-600">
                  Choose a password for your Rosélle Studio account. You&apos;ll
                  use it with your email to sign in.
                </p>
              )}
            </div>

            {saved ? (
              <>
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
                  {copy.savedText}
                </div>
                <Link
                  href="/login"
                  className="w-full py-4 bg-stone-800 text-white rounded-full hover:bg-stone-900 transition-all shadow-sm hover:shadow-md font-semibold flex items-center justify-center gap-3 border border-stone-900"
                >
                  <span>Go to sign in</span>
                  <ArrowRight size={20} />
                </Link>
              </>
            ) : deadLink ? (
              <>
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {copy.deadLinkText}
                </div>
                <Link
                  href={copy.deadLinkHref}
                  className="w-full py-4 bg-stone-800 text-white rounded-full hover:bg-stone-900 transition-all shadow-sm hover:shadow-md font-semibold flex items-center justify-center gap-3 border border-stone-900"
                >
                  <span>{copy.deadLinkLabel}</span>
                  <ArrowRight size={20} />
                </Link>
              </>
            ) : (
              <>
                {error && (
                  <div
                    role="alert"
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
                  >
                    {error}
                  </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-sm font-medium text-stone-800 mb-2"
                    >
                      New password
                    </label>
                    <div className="relative">
                      <Lock
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                        size={18}
                      />
                      <input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        name="new-password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearError();
                        }}
                        className="w-full pl-10 pr-12 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-300 focus:border-transparent text-stone-800"
                        placeholder={`At least ${MIN_LENGTH} characters`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block text-sm font-medium text-stone-800 mb-2"
                    >
                      Type it again
                    </label>
                    <div className="relative">
                      <Lock
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                        size={18}
                      />
                      <input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        name="confirm-password"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => {
                          setConfirm(e.target.value);
                          clearError();
                        }}
                        className="w-full pl-10 pr-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-300 focus:border-transparent text-stone-800"
                        placeholder="Same password again"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-4 bg-stone-800 text-white rounded-full hover:bg-stone-900 transition-all shadow-sm hover:shadow-md font-semibold flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed border border-stone-900"
                  >
                    {isLoading ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <span>Save password and sign in</span>
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="text-sm text-stone-500 hover:text-stone-700"
              >
                Back to sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
