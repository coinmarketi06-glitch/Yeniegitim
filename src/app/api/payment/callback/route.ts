import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { PaymentFactory } from "@/features/payments";

const PLAN_DETAILS: Record<string, { price: number; months: number }> = {
  monthly: { price: 499.00, months: 1 },
  semi_annual: { price: 2394.00, months: 6 },
  annual: { price: 3588.00, months: 12 }
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const token = formData.get("token") as string;
    const directConversationId = formData.get("conversationId") as string;

    if (!token) {
      return NextResponse.redirect(new URL("/veli/abonelik?status=error&message=No_Token", req.url));
    }

    const supabase = await createClient();
    const paymentService = PaymentFactory.getProvider();

    // Verify payment using the abstracted provider
    const verification = await paymentService.verifyPayment({
      token: token,
      conversationId: directConversationId
    });

    if (!verification.success) {
      console.error("Payment Verification Failed:", verification.error);
      return NextResponse.redirect(new URL("/veli/abonelik?status=error", req.url));
    }

    // Determine which conversationId to use (provider might return a verified one)
    const conversationId = verification.conversationId || directConversationId;

    if (!conversationId) {
      console.error("No conversation ID found during verification.");
      return NextResponse.redirect(new URL("/veli/abonelik?status=error&message=No_ConversationId", req.url));
    }

    // Fetch the pending subscription
    const { data: subscription, error: fetchErr } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('iyzico_subscription_reference', conversationId)
      .eq('status', 'pending')
      .single();

    if (fetchErr || !subscription) {
      console.error("Callback: Pending subscription not found for reference", conversationId, fetchErr);
      return NextResponse.redirect(new URL("/veli/abonelik?status=error&message=Subscription_Not_Found", req.url));
    }

    // GÜVENLİK ÖNLEMİ 1: conversationId öneki/sonundaki user_id parçacığını doğrula
    const expectedUserPrefix = subscription.user_id.substring(0, 8);
    if (!conversationId.endsWith(expectedUserPrefix)) {
      console.error("Callback Security: conversationId does not end with matching user id prefix.");
      return NextResponse.redirect(new URL("/veli/abonelik?status=error&message=Invalid_Reference", req.url));
    }

    // GÜVENLİK ÖNLEMİ 2: Aktif oturum sahibi ile abonelik sahibi eşleşmeli (Session Hijacking & CSRF Koruması)
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (currentUser && currentUser.id !== subscription.user_id) {
      console.error("Callback Security: current session user does not match subscription user.");
      return NextResponse.redirect(new URL("/veli/abonelik?status=error&message=Unauthorized_User", req.url));
    }

    // Calculate dynamic expiration date
    const details = PLAN_DETAILS[subscription.plan_id] || { price: 499.00, months: 1 };
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + details.months);

    // Update the subscription in DB to 'active' atomically, only if it is still pending (Race Condition TOCTOU koruması)
    const { data: updatedSub, error: subErr } = await supabase
       .from('subscriptions')
       .update({ 
         status: 'active', 
         iyzico_token: token,
         end_date: endDate.toISOString()
       })
       .eq('id', subscription.id)
       .eq('status', 'pending')
       .select()
       .single();

    if (subErr || !updatedSub) {
       console.warn("Callback: Subscription already processed or updated by concurrent request. Skipping duplicate processing.");
       return NextResponse.redirect(new URL("/veli/abonelik?status=success", req.url));
    }

    // Insert successful payment record in DB
    const { error: payErr } = await supabase
      .from('payments')
      .insert({
        user_id: subscription.user_id,
        amount: details.price,
        method: token.startsWith("mock_") ? 'mock_provider' : 'payment_provider',
        status: 'completed'
      });

    if (payErr) {
      console.error("Failed to insert payment record in DB:", payErr);
    }

    // Redirect to success page
    return NextResponse.redirect(new URL("/veli/abonelik?status=success", req.url));

  } catch (error) {
    console.error("Callback API Error:", error);
    return NextResponse.redirect(new URL("/veli/abonelik?status=error", req.url));
  }
}
