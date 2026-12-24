import type { ShopifyProduct } from "@/lib/shopify";
import { getProductIngredients, getProductNutrition, getProductVolume } from "@/lib/product-details";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function ProductDetails({ product }: { product: ShopifyProduct }) {
  const nutrition = getProductNutrition(product);

  return (
    <div className="mt-7 border-t-2 border-foreground/20 pt-5">
      <h2 className="font-display text-lg">Sabe o que tu tá bebendo 😉</h2>
      <p className="mt-1 text-xs text-muted-foreground">Informações demonstrativas deste projeto fictício.</p>
      <Accordion type="single" collapsible className="mt-2">
        <AccordionItem value="ingredientes">
          <AccordionTrigger className="font-bold">Ingredientes</AccordionTrigger>
          <AccordionContent className="leading-relaxed text-muted-foreground">
            {getProductIngredients(product)}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="nutricional">
          <AccordionTrigger className="font-bold">Tabela nutricional · porção de 200 ml</AccordionTrigger>
          <AccordionContent>
            <dl className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Valor energético</dt><dd className="text-right font-bold">{nutrition.energy}</dd>
              <dt className="text-muted-foreground">Carboidratos</dt><dd className="text-right font-bold">{nutrition.carbs}</dd>
              <dt className="text-muted-foreground">Açúcares</dt><dd className="text-right font-bold">{nutrition.sugars}</dd>
              <dt className="text-muted-foreground">Sódio</dt><dd className="text-right font-bold">{nutrition.sodium}</dd>
            </dl>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="volume">
          <AccordionTrigger className="font-bold">Volume, validade e glúten</AccordionTrigger>
          <AccordionContent className="space-y-2 text-muted-foreground">
            <p><strong className="text-foreground">Conteúdo:</strong> {getProductVolume(product.node.title)}.</p>
            <p><strong className="text-foreground">Validade:</strong> 9 meses a partir da fabricação. Conservar em local seco e fresco.</p>
            <p><strong className="text-foreground">Glúten:</strong> não contém.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
