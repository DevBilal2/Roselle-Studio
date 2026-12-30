import PolicyPage from "../Components/Policy/PolicyPage";
import { SITE_URL } from "../lib/storeConfig";

export const metadata = {
  title: "Privacy policy",
  description: "What details Roselle Studio collects when you order, why, and who sees them.",
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

const SECTIONS = [
  {
    title: "What we collect",
    body: [
      "When you order: your name, phone number, email, delivery address, and any notes you write.",
      "When you send the contact form: the details and message you type.",
      "When you write a review: your stars, your words and your first name. These show on the website.",
    ],
  },
  {
    title: "Why we need it",
    body: ["To make and deliver your order, to contact you about it, and to answer your messages."],
  },
  {
    title: "Who sees it",
    body: [
      "Orders and customer accounts are kept in Shopify, the service that runs our shop. The contact form reaches us through Web3Forms. The person delivering your order gets your name, address and phone number.",
    ],
  },
  {
    title: "On your device",
    body: ["The website saves small bits of information in your browser such as your cart, your sign-in and your past order details, so that it works the next time you visit.",
      "We also use Vercel, the service that hosts the website, to measure how fast pages load."],
  },
  {
    title: "Your choice",
    body: ["You can ask us what details we hold about you, or ask us to correct or delete them. We may need to keep a record of past orders."],
  },
  {
    title: "Changes to this policy",
    body: ["We may update this page. The date at the top shows when it last changed."],
  },
];

export default function PrivacyPolicy() {
  return (
    <PolicyPage
      path="/privacy-policy"
      title="Privacy policy"
      intro="What we collect when you shop with us, why we need it, and who sees it."
      updated="30 December 2026"
      sections={SECTIONS}
    />
  );
}
