"use client";
import { TemplateImage } from "@/components/ui";
import { sampleContent } from "@/lib/contoh";
import { SampulMini } from "./Undangan";

/** Sampul template 9:16. Tanpa gambar unggahan, sampulnya digambar dari desainnya. */
export default function SampulTemplate({ template, content, className = "" }) {
  if (template.image) {
    return (
      <TemplateImage
        src={template.image}
        alt={template.name}
        className={`aspect-[9/16] w-full ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`Sampul ${template.name}`}
      className={`aspect-[9/16] w-full overflow-hidden ${className}`}
    >
      <div aria-hidden="true">
        <SampulMini
          design={template.design}
          palette={template.palette}
          content={content ?? sampleContent()}
        />
      </div>
    </div>
  );
}
