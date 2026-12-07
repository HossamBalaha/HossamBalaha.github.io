// Per-page SEO component for the modern CV app.
//
// Wraps react-helmet-async so every route sets its own document title and
// description — search engines that render JavaScript (Google, Bing) pick
// these up per route, and social shares always carry the right preview.
// The canonical URL stays the app root because the app uses hash routing,
// which crawlers treat as one address.
import { Helmet } from "react-helmet-async";

import { Site } from "@/Data/DataIndex";

// Export the SEO head component.
export default function Seo({ Description, NoIndex, Title }) {
  // Render the helmet-managed head tags for one route.
  return (
    <Helmet>
      <title>{Title} | Hossam Magdy Balaha</title>
      <meta content={Description} name="description"/>
      {NoIndex ? <meta content="noindex, follow" name="robots"/> : null}
      <meta content={Title + " | Hossam Magdy Balaha"} property="og:title"/>
      <meta content={Description} property="og:description"/>
      <meta content={Site.BaseUrl + "modern/"} property="og:url"/>
      <meta content={Title + " | Hossam Magdy Balaha"} name="twitter:title"/>
      <meta content={Description} name="twitter:description"/>
    </Helmet>
  );
}
