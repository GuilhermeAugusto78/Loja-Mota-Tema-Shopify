import { describe, expect, it } from "vitest";
import { getFreeShippingProgress, getGeladinhoDiscount } from "@/lib/cart-utils";

describe("Regras do carrinho", () => {
  it("mostra quanto falta para o frete grátis de R$ 99,90", () => {
    const progress = getFreeShippingProgress(76.5);
    expect(progress.remaining).toBeCloseTo(23.4);
    expect(progress.unlocked).toBe(false);
  });

  it("libera o frete grátis ao atingir R$ 99,90", () => {
    expect(getFreeShippingProgress(99.9)).toEqual({ remaining: 0, percent: 100, unlocked: true });
  });

  it("calcula 10% apenas quando o cupom GELADINHO é aceito", () => {
    expect(getGeladinhoDiscount(80, true)).toBeCloseTo(8);
    expect(getGeladinhoDiscount(80, false)).toBe(0);
  });
});
