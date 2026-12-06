export const metadata = {
  title: "Activate your account",
  description: "Choose a password to activate your Roselle Studio account.",
  robots: { index: false, follow: false },
  // The address of this page holds a one-time activation code, so never pass it on.
  referrer: "no-referrer",
};

export default function ActivateAccountLayout({ children }) {
  return children;
}
