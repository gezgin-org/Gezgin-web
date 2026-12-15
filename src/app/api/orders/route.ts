import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createServerSupabaseClient,
  getVerifiedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const createOrderSchema = z.object({
  customer_name: z.string().min(2),
  customer_phone: z.string().min(5),
  customer_address: z.string().nullable().optional(),
  customer_notes: z.string().nullable().optional(),
  items: z.array(z.record(z.string(), z.unknown())).min(1),
  subtotal: z.coerce.number().min(0),
  currency: z.string().default("₹"),
});

export async function GET() {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ orders: [] });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid order details." },
        { status: 400 }
      );
    }

    const orderNumber = `GZG-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { order: { order_number: orderNumber, ...parsed.data } },
        { status: 201 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        ...parsed.data,
        status: "pending",
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { order: { order_number: orderNumber, ...parsed.data } },
        { status: 201 }
      );
    }

    return NextResponse.json({ order: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process order" },
      { status: 500 }
    );
  }
}
