import "./globals.css";

export const metadata = {
  title: "Protein Meal Bar | South Indian High-Protein Plans",
  description:
    "A Next.js concept website for a South Indian healthy protein bowl cloud kitchen with customizable meal plans and a working waitlist flow."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
