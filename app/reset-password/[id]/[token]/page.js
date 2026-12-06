"use client";
import React from "react";
import SetPasswordForm from "../../../Components/SetPasswordForm";
import ShopifySignIn from "../../../Components/ShopifySignIn";
import { USES_SHOPIFY_SIGN_IN } from "../../../lib/auth";

// Where the button in Shopify's password reset email lands.
export default function ResetPasswordPage() {
  // With Shopify sign-in there are no passwords to reset.
  return USES_SHOPIFY_SIGN_IN ? (
    <ShopifySignIn mode="forgot" />
  ) : (
    <SetPasswordForm mode="reset" />
  );
}
