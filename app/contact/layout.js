import { SHARE_IMAGE } from "../lib/storeConfig";

export const metadata = {
  title: "Contact Us | Artificial Flowers Lahore – Roselle Studio",
  description:
    "Contact Roselle Studio Lahore for artificial flowers, bouquets, wholesale orders & decoration. Visit or call in Lahore, Pakistan.",
  openGraph: {
    title: "Contact Roselle Studio | Artificial Flowers Lahore, Pakistan",
    description: "Get in touch for orders, wholesale & decoration inquiries.",
    url: "/contact",
    images: [SHARE_IMAGE],
  },
};

export default function ContactLayout({ children }) {
  return children;
}
