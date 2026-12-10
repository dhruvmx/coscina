import type { ExtractionRequest, ExtractionResult } from "@/lib/schema";
export interface ExtractionService {
  extract(input: ExtractionRequest, userId: string): Promise<ExtractionResult>;
}
export interface ExtractionQueue {
  enqueue(input: ExtractionRequest, userId: string): Promise<{ jobId: string }>;
  status(
    jobId: string,
    userId: string,
  ): Promise<"queued" | "running" | "complete" | "failed">;
}
export interface ApiKeyVerifier {
  verify(
    rawKey: string,
  ): Promise<{ userId: string; scopes: readonly string[] } | null>;
}
