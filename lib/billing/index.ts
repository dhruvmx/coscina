export interface Entitlement {
  tier: "free" | "pro";
  credits: number;
}
export interface BillingProvider {
  entitlement(userId: string): Promise<Entitlement>;
  checkout(userId: string): Promise<URL>;
}
export interface UsageLedger {
  reserve(userId: string, host: string, delaySeconds: number): Promise<boolean>;
}
