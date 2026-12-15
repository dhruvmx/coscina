import { Workbench } from "@/components/workbench";
import { site } from "@/data/site";

export default function Home() {
  return (
    <>
      <Workbench />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Coscina",
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web",
            description: site.description,
            url: site.url,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
