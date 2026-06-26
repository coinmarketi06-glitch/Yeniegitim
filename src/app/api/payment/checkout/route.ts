import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { PaymentFactory } from "@/features/payments";
import crypto from "crypto";

import { verifyCsrf } from "@/utils/api-auth";

const PLAN_PRICES: Record<string, string> = {
  monthly: "499.0",
  semi_annual: "399.0", // This would be 6 * 399 in reality, but keeping it simple for demo
  annual: "299.0" // 12 * 299 in reality
};

export async function POST(req: Request) {
  // CSRF verification check
  const csrfViolation = verifyCsrf(req);
  if (csrfViolation) return csrfViolation;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { planId } = body;

    if (!PLAN_PRICES[planId]) {
      return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 });
    }

    const price = PLAN_PRICES[planId];
    
    // Güvenlik: Tahmin edilebilir Date.now() yerine yüksek entropy içeren kriptografik rastgele jeton kullanıyoruz.
    // Callback doğrulamasının başarıyla geçebilmesi için sonuna kullanıcının ID'sinin ilk 8 karakterini ekliyoruz.
    const conversationId = `conv_${crypto.randomBytes(16).toString("hex")}_${user.id.substring(0, 8)}`;

    const paymentService = PaymentFactory.getProvider();
    
    const result = await paymentService.initializeCheckout({
      userId: user.id,
      userEmail: user.email || "veli@example.com",
      planId: planId,
      price: price,
      conversationId: conversationId
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    // Temporarily store pending subscription in DB
    await supabase.from('subscriptions').insert({
       user_id: user.id,
       plan_id: planId,
       status: 'pending',
       iyzico_subscription_reference: conversationId
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error("Payment API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
