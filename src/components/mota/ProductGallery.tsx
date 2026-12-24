import { useState } from "react";
import type { ShopifyProduct } from "@/lib/shopify";

interface GalleryImage {
  url: string;
  altText: string | null;
}

export function ProductGallery({ product }: { product: ShopifyProduct }) {
  const [selected, setSelected] = useState(0);
  const productImages: GalleryImage[] = product.node.images.edges.map(({ node }) => ({
    url: node.url,
    altText: node.altText ?? product.node.title,
  }));
  const images = productImages.slice(0, 5);
  const current = images[Math.min(selected, images.length - 1)];

  return (
    <div className="space-y-4">
      <div className="aspect-square overflow-hidden rounded-3xl border-2 border-foreground/15 bg-primary/10 shadow-pop">
        {current && (
          <img src={current.url} alt={current.altText ?? product.node.title} className="h-full w-full object-cover" />
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3" aria-label="Fotos do produto">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Ver foto ${index + 1}`}
              aria-pressed={selected === index}
              className={`aspect-square overflow-hidden rounded-xl border-2 bg-muted transition-all hover:-translate-y-0.5 ${
                selected === index ? "border-primary shadow-pop-sm" : "border-foreground/15"
              }`}
            >
              <img src={image.url} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
