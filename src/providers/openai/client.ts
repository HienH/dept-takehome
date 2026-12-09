import OpenAI from "openai"
import { run } from "../../shared/config"

/**
 * SDK retries are off: the one retry wrapper in `shared/lib` owns retries, so
 * every try counts against the call cap.
 */
export function createClient(apiKey: string): OpenAI {
  return new OpenAI({ apiKey, timeout: run.timeoutMs, maxRetries: 0 })
}
