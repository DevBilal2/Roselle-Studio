import { DELIVERY_CITIES_TEXT } from "../lib/storeConfig";

export const metadata = {
  title: "Checkout | Roselle Studio Lahore",
  description: `Complete your order – artificial flowers, bouquets & decor. Secure checkout. Delivery in ${DELIVERY_CITIES_TEXT}.`,
  robots: { index: false, follow: true },
};

export default function CheckoutLayout({ children }) {
  return children;
}
