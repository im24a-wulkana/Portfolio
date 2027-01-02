import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});

const title = "Aaron Wulkan | IMS student and developer in Zürich";
const description = "IMS student and developer in Zürich. Looking for a one-year internship from August 2027.";

// Apps like Instagram and WhatsApp show this when someone sends the link. The picture is app/opengraph-image.png.
export const metadata = {
  metadataBase: new URL("https://www.aaron-wulkan.ch"),
  title,
  description,
  openGraph: { title, description, url: "/", siteName: "Aaron Wulkan", locale: "en", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={schibsted.variable}>
      <body>{children}</body>
    </html>
  );
}
