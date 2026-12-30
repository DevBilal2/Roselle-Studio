import Link from "next/link";
import PolicyPage from "../Components/Policy/PolicyPage";
import { DELIVERY_CITIES_TEXT, SITE_URL } from "../lib/storeConfig";

export const metadata = {
  title: "Terms of service",
  description: "How ordering, payment, delivery and exchanges work at Roselle Studio, Lahore.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

const SECTIONS = [
  {
    title: "Our products",
    body: [
      "Our flowers are artificial. Pieces are arranged by hand, so yours may look slightly different from the photo.",
    ],
  },
  {
    title: "Placing an order",
    body: [
      "Please check your name, phone number and address before you order. We use them to contact you and to deliver.",
    ],
  },
  {
    title: "Prices and payment",
    body: [
      "Prices are in Pakistani rupees. Delivery is added at checkout.",
      "You can pay by cash on delivery or by bank transfer.",
    ],
  },
  {
    title: "Gifts inside a basket",
    body: [
      "If you ask us to add gifts to a basket, we contact you about the gifts and their extra cost before we make it.",
    ],
  },
  {
    title: "Delivery",
    body: [`We deliver in ${DELIVERY_CITIES_TEXT} only. The charge is shown at checkout before you order.`],
  },
  {
    title: "Returns and exchanges",
    body: [
      <>
        We do not take returns. You can exchange an item within 24 hours of delivery, and you pay for the delivery. If it arrives broken, tell us within 24 hours and we will replace it. Read the full{" "}
        <Link href="/exchange-policy" className="font-medium text-forest-800 underline underline-offset-4">
          returns and exchanges
        </Link>{" "}
        page.
      </>,
    ],
  },
  {
    title: "Reviews",
    body: ["Only people who bought a product can review it. We read each review before it shows on the website."],
  },
  {
    title: "Changes to these terms",
    body: ["We may update this page. The date at the top shows when it last changed."],
  },
];

export default function Terms() {
  return (
    <PolicyPage
      path="/terms"
      title="Terms of service"
      intro="How ordering, payment, delivery and exchanges work at Rosélle Studio."
      updated="30 December 2026"
      sections={SECTIONS}
    />
  );
}
