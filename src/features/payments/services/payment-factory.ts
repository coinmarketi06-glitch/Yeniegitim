import { IPaymentProvider } from "./types";
import { IyzicoProvider } from "./providers/iyzico";

export class PaymentFactory {
  private static provider: IPaymentProvider;

  static getProvider(): IPaymentProvider {
    if (!this.provider) {
      // In the future, this can dynamically choose between Stripe, PayTR, Iyzico
      // based on an environment variable like process.env.ACTIVE_PAYMENT_PROVIDER
      const activeProvider = process.env.ACTIVE_PAYMENT_PROVIDER || "iyzico";

      switch (activeProvider) {
        case "iyzico":
        default:
          this.provider = new IyzicoProvider();
          break;
      }
    }
    return this.provider;
  }
}
