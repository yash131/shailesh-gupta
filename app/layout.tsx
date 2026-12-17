import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import { name, skills } from "../data/portfolio";
import { site } from "../data/site";
const title =
    "Shailesh Gupta | Finance, CRM & Business Operations Professional",
  description =
    "Explore the professional portfolio of Shailesh Gupta, an experienced CRM, finance, administration and business operations professional specializing in SAP CRM, Order-to-Cash and strategic management.";
export const metadata = {
  metadataBase: new URL(site),
  title,
  description,
  openGraph: { title, description, images: ["/preview.png"], type: "profile" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name,
              url: site,
              knowsAbout: skills.map((s) => s[0]),
            }),
          }}
        />
      </body>
    </html>
  );
}
