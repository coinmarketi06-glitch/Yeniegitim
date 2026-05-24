import Iyzipay from "iyzipay";
import { IPaymentProvider, CheckoutParams, CheckoutResponse, VerifyParams, VerifyResponse } from "../types";

export class IyzicoProvider implements IPaymentProvider {
  private iyzipay: Iyzipay;
  private isMockMode: boolean;

  constructor() {
    const hasValidKey = 
      process.env.IYZICO_API_KEY && 
      process.env.IYZICO_API_KEY !== "your_iyzico_api_key_here" && 
      !process.env.IYZICO_API_KEY.includes("dummy") &&
      !process.env.IYZICO_API_KEY.includes("sandbox-dummy");

    if (process.env.NODE_ENV === "production") {
      // Üretim ortamında kesinlikle mock (simüle) ödeme moduna izin verilmez.
      if (!hasValidKey || !process.env.IYZICO_SECRET_KEY) {
        throw new Error("SECURITY FAILURE: Iyzico Production API keys are missing or invalid! Mock payments are disabled in production.");
      }
      this.isMockMode = false;
    } else {
      this.isMockMode = !hasValidKey;
    }

    this.iyzipay = new Iyzipay({
      apiKey: process.env.IYZICO_API_KEY || "sandbox-dummy-api-key",
      secretKey: process.env.IYZICO_SECRET_KEY || "sandbox-dummy-secret-key",
      uri: process.env.IYZICO_BASE_URL || "https://sandbox-api.iyzipay.com"
    });
  }

  async initializeCheckout(params: CheckoutParams): Promise<CheckoutResponse> {
    const { userId, userEmail, planId, price, conversationId } = params;

    if (this.isMockMode) {
      const mockToken = `mock_tok_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      return {
        paymentPageUrl: `/veli/abonelik/simule-odeme?planId=${planId}&token=${mockToken}&conversationId=${conversationId}`,
        token: mockToken
      };
    }

    const request = {
      locale: Iyzipay.LOCALE.TR,
      conversationId: conversationId,
      price: price,
      paidPrice: price,
      currency: Iyzipay.CURRENCY.TRY,
      basketId: `B${Date.now()}`,
      paymentGroup: Iyzipay.PAYMENT_GROUP.SUBSCRIPTION,
      callbackUrl: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/payment/callback`,
      enabledInstallments: [2, 3, 6, 9],
      buyer: {
        id: userId,
        name: "Test",
        surname: "Veli",
        gsmNumber: "+905324000000",
        email: userEmail || "veli@example.com",
        identityNumber: process.env.IYZICO_BUYER_IDENTITY || "11111111111",
        lastLoginDate: "2023-05-17 12:43:35",
        registrationDate: "2023-04-21 15:12:09",
        registrationAddress: "Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1",
        ip: "85.34.78.112",
        city: "Istanbul",
        country: "Turkey",
        zipCode: "34732"
      },
      shippingAddress: {
        contactName: "Test Veli",
        city: "Istanbul",
        country: "Turkey",
        address: "Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1",
        zipCode: "34732"
      },
      billingAddress: {
        contactName: "Test Veli",
        city: "Istanbul",
        country: "Turkey",
        address: "Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1",
        zipCode: "34732"
      },
      basketItems: [
        {
          id: `ITEM_${planId}`,
          name: `Eğitim Paketi - ${planId}`,
          category1: "Eğitim",
          category2: "Abonelik",
          itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
          price: price
        }
      ]
    };

    return new Promise((resolve) => {
      this.iyzipay.checkoutFormInitialize.create(request as any, function (err: any, result: any) {
        if (err || result.status === 'failure') {
          console.error("Iyzico Error:", err || result);
          resolve({ error: result?.errorMessage || "Iyzico initialization failed" });
        } else {
          resolve({
            checkoutFormContent: result.checkoutFormContent,
            paymentPageUrl: result.paymentPageUrl,
            token: result.token
          });
        }
      });
    });
  }

  async verifyPayment(params: VerifyParams): Promise<VerifyResponse> {
    const { token } = params;

    if (token.startsWith("mock_tok_")) {
      if (process.env.NODE_ENV === "production" || !this.isMockMode) {
        return { success: false, error: "Mock payments are disabled in this environment." };
      }
      // Mock payment is always verified successfully for this demo
      return { success: true };
    }

    const request = {
      locale: Iyzipay.LOCALE.TR,
      token: token
    };

    return new Promise((resolve) => {
      this.iyzipay.checkoutForm.retrieve(request as any, function (err: any, result: any) {
        if (err || result.status === 'failure' || result.paymentStatus !== 'SUCCESS') {
          console.error("Iyzico Payment Failed:", err || result);
          resolve({ success: false, error: "Payment verification failed" });
        } else {
          resolve({ success: true, conversationId: result.conversationId });
        }
      });
    });
  }
}
