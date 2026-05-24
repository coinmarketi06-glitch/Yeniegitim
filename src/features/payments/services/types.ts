export interface CheckoutParams {
  userId: string;
  userEmail: string;
  planId: string;
  price: string;
  conversationId: string;
}

export interface CheckoutResponse {
  paymentPageUrl?: string;
  token?: string;
  checkoutFormContent?: string;
  error?: string;
}

export interface VerifyParams {
  token: string;
  conversationId?: string; // Some providers like Iyzico (mock) might need this
}

export interface VerifyResponse {
  success: boolean;
  conversationId?: string;
  error?: string;
}

export interface IPaymentProvider {
  initializeCheckout(params: CheckoutParams): Promise<CheckoutResponse>;
  verifyPayment(params: VerifyParams): Promise<VerifyResponse>;
}
