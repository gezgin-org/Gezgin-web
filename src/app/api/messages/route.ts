import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createServerSupabaseClient,
  getVerifiedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const messageSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().nullable().optional(),
  subject: z.string().default("General Inquiry"),
  message: z.string().min(5, "Message must be at least 5 characters"),
});

export async function GET() {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ messages: [] });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ messages: data ?? [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message" },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ received: true }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("contact_messages")
      .insert(parsed.data)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ message: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to send message" },
      { status: 500 }
    );
  }
}
