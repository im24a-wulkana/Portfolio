import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});

export const metadata = {
  title: "Aaron Wulkan | IMS student and developer in Zürich",
  description: "IMS student and developer in Zürich. Looking for an internship from 2027.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={schibsted.variable}>
      <body>{children}</body>
    </html>
  );
}
