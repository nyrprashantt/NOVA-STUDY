/**
 * SEO Utility for Nova Learn Genius
 * Dynamically updates head meta tags and injects structured JSON-LD schema objects for standard search bots.
 */

export interface SEOMetadata {
  title: string;
  description: string;
  classNum?: number;
  subject?: string;
  chapter?: string;
  url?: string;
  image?: string;
  type?: "article" | "website";
}

export function updateSEO(metadata: SEOMetadata) {
  if (typeof window === "undefined") return;

  const fullTitle = `${metadata.title} | Nova Learn Genius`;
  document.title = fullTitle;

  // Helper to set or create meta tag
  const setMetaTag = (name: string, content: string, property: boolean = false) => {
    const attribute = property ? "property" : "name";
    let element = document.querySelector(`meta[${attribute}="${name}"]`);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(attribute, name);
      document.head.appendChild(element);
    }
    element.setAttribute("content", content);
  };

  // Standard Meta tags
  setMetaTag("description", metadata.description);
  setMetaTag("keywords", `CBSE Class ${metadata.classNum || "8, 9, 10"}, ${metadata.subject || "All Subjects"}, NCERT Notes, Board preparation, revision notes, sample papers`);

  // Open Graph / Facebook Meta Tags
  setMetaTag("og:title", fullTitle, true);
  setMetaTag("og:description", metadata.description, true);
  setMetaTag("og:url", metadata.url || window.location.href, true);
  setMetaTag("og:image", metadata.image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200", true);
  setMetaTag("og:type", metadata.type || "website", true);

  // Twitter Meta Tags
  setMetaTag("twitter:card", "summary_large_image");
  setMetaTag("twitter:title", fullTitle);
  setMetaTag("twitter:description", metadata.description);
  setMetaTag("twitter:image", metadata.image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200");

  // Remove existing JSON-LD Schema
  const existingSchema = document.getElementById("cbse-jsonld-schema");
  if (existingSchema) {
    existingSchema.remove();
  }

  // Create CBSE Chapter Note Schema or Educational Organization Schema
  let schemaData: any = {};

  if (metadata.chapter) {
    // Note Chapter Schema (Article / EducationalAudience)
    schemaData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": metadata.url || window.location.href
      },
      "headline": `${metadata.chapter} Revision Notes - Class ${metadata.classNum} ${metadata.subject}`,
      "description": metadata.description,
      "image": metadata.image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600",
      "author": {
        "@type": "Organization",
        "name": "Nova Learn Genius",
        "url": "https://novalearn.com"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Nova Learn Genius",
        "logo": {
          "@type": "ImageObject",
          "url": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200"
        }
      },
      "educationalLevel": `CBSE Class ${metadata.classNum}`,
      "educationalUse": "Revision notes, Board preparation",
      "about": {
        "@type": "Subject",
        "name": metadata.subject
      }
    };
  } else {
    // Portal / Organization Schema
    schemaData = {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "name": "Nova Learn Genius",
      "url": "https://novalearn.com",
      "logo": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200",
      "description": "India's premium mobile-first educational revision platform specializing strictly in CBSE Class 8, Class 9, and Class 10.",
      "sameAs": [
        "https://twitter.com/novalearn",
        "https://facebook.com/novalearn"
      ]
    };
  }

  const script = document.createElement("script");
  script.id = "cbse-jsonld-schema";
  script.type = "application/ld+json";
  script.innerHTML = JSON.stringify(schemaData);
  document.head.appendChild(script);
}
