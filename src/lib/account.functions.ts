import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface DemoOrderItemInput {
  productId: string;
  title: string;
  quantity: number;
  price: number;
}

export interface DemoOrderDto {
  id: string;
  orderCode: string;
  status: string;
  total: number;
  items: DemoOrderItemInput[];
  createdAt: string;
}

function mapOrder(order: { id: string; order_code: string; status: string; total: number; items: unknown; created_at: string }): DemoOrderDto {
  return {
    id: order.id,
    orderCode: order.order_code,
    status: order.status,
    total: Number(order.total),
    items: Array.isArray(order.items) ? order.items as DemoOrderItemInput[] : [],
    createdAt: order.created_at,
  };
}

export const getAccountData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: profile, error: profileError }, { data: orders, error: ordersError }] = await Promise.all([
      context.supabase.from("profiles").select("full_name").eq("id", context.userId).maybeSingle(),
      context.supabase.from("demo_orders").select("id, order_code, status, total, items, created_at").order("created_at", { ascending: false }).limit(20),
    ]);
    if (profileError || ordersError) throw new Error("Não foi possível carregar a conta");
    return { fullName: profile?.full_name ?? "Cliente Mota", orders: (orders ?? []).map(mapOrder) };
  });

export const updateCustomerName = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { fullName: string }) => {
    const fullName = input.fullName.trim();
    if (fullName.length < 2 || fullName.length > 80) throw new Error("O nome deve ter entre 2 e 80 caracteres");
    return { fullName };
  })
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").update({ full_name: data.fullName, updated_at: new Date().toISOString() }).eq("id", context.userId);
    if (error) throw new Error("Não foi possível salvar o nome");
    return { fullName: data.fullName };
  });

export const createDemoOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { items: DemoOrderItemInput[] }) => {
    if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 30) throw new Error("A geladeira está vazia");
    const items = input.items.map((item) => {
      if (!item.productId || !item.title.trim() || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 || !Number.isFinite(item.price) || item.price <= 0) throw new Error("Item inválido");
      return { productId: item.productId, title: item.title.trim().slice(0, 160), quantity: item.quantity, price: Math.round(item.price * 100) / 100 };
    });
    return { items };
  })
  .handler(async ({ data, context }) => {
    const total = Math.round(data.items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    const orderCode = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 900000));
    const { data: order, error } = await context.supabase.from("demo_orders").insert({
      user_id: context.userId,
      order_code: orderCode,
      status: "preparando",
      total,
      items: data.items,
      is_demo: true,
    }).select("id, order_code, status, total, items, created_at").single();
    if (error) throw new Error("Não foi possível criar o pedido demonstrativo");
    return { order: mapOrder(order) };
  });
