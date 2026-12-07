import ShopifySignIn from "../Components/ShopifySignIn";

export const metadata = {
  title: "Sign in",
  description:
    "Sign in to your Roselle Studio account with a one-time code sent to your email.",
};

// The only sign-in page. Old addresses (/register, /forgot-password and the
// password links from emails) are sent here by the redirects in next.config.js.
export default function LoginPage() {
  return <ShopifySignIn />;
}
