"use client";
import React from "react";
import SetPasswordForm from "../../../Components/SetPasswordForm";
import ShopifySignIn from "../../../Components/ShopifySignIn";
import { USES_SHOPIFY_SIGN_IN } from "../../../lib/auth";

// Where the button in Shopify's "Customer account invite" email lands. That
// email goes out when a customer is added by hand in Shopify admin and invited.
export default function ActivateAccountPage() {
  // With Shopify sign-in the account needs no password: signing in is enough.
  return USES_SHOPIFY_SIGN_IN ? (
    <ShopifySignIn mode="login" />
  ) : (
    <SetPasswordForm mode="activate" />
  );
}
