import { SHARE_IMAGE } from "../lib/storeConfig";

export const metadata = {
  title: "Blog | Artificial Flowers, Decor Tips & Ideas | Roselle Studio Lahore",
  description:
    "Tips on artificial flowers, bouquets, home decor & styling. Roselle Studio blog – Lahore, Pakistan.",
  openGraph: {
    title: "Blog | Roselle Studio – Artificial Flowers & Decor Lahore",
    description: "Ideas and tips for artificial flowers, bouquets and home decoration.",
    url: "/blogpage",
    images: [SHARE_IMAGE],
  },
};

export default function BlogpageLayout({ children }) {
  return children;
}
