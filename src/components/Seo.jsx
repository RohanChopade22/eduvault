import { Helmet } from "react-helmet-async";
import { site } from "../config/site.js";

export default function Seo({ title, description = site.description, path = "/" }) {
  const pageTitle = title ? `${title} | ${site.name}` : `${site.name} | Engineering Notes and Exam Papers`;
  const canonical = `${site.siteUrl}${path}`;

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:type" content="website" />
    </Helmet>
  );
}

