export interface WebSiteSchema {
  "@type": "WebSite";
  name: string;
  url: string;
  inLanguage: "ko-KR";
  potentialAction: {
    "@type": "SearchAction";
    target: {
      "@type": "EntryPoint";
      urlTemplate: string;
    };
    "query-input": string;
  };
}

export function buildWebSite(
  siteName: string,
  siteUrl: string,
): WebSiteSchema {
  return {
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    inLanguage: "ko-KR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}
