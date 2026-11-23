type Envelope<T> = {
  ok: boolean;
  data?: T;
  error?: { code?: string; message?: string; hint?: string };
  metadata?: Record<string, unknown>;
};

export class InfraiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

const BASE_URL = "https://api.infrai.cc";

export class InfraiClient {
  private key: string;

  constructor(key: string) {
    this.key = key;
  }

  async request<T>(path: string, method: "POST", body: unknown, idempotencyKey: string): Promise<T> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${this.key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey
        },
        body: JSON.stringify(body)
      });
      const envelope = (await response.json()) as Envelope<T>;
      if (envelope.ok && envelope.data !== undefined) return envelope.data;
      if (response.status === 429 && attempt < 2) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      const error = envelope.error ?? { code: "REQUEST_REJECTED", message: "The request was rejected" };
      throw new InfraiError(error.code ?? "REQUEST_REJECTED", error.message ?? error.hint ?? "The request was rejected", response.status);
    }
    throw new Error("Request retry limit reached");
  }

  email = {
    send: (body: Record<string, unknown>, idempotencyKey: string) =>
      this.request<{ message_id: string }>("/v1/email/send", "POST", body, idempotencyKey),
    template: {
      create: (body: Record<string, unknown>, idempotencyKey: string) =>
        this.request<{ id: string }>("/v1/email/template/create", "POST", body, idempotencyKey)
    }
  };
}

export const infrai = {
  email: {
    send: (body: Record<string, unknown>, idempotencyKey: string) =>
      new InfraiClient(process.env.INFRAI_API_KEY ?? "").email.send(body, idempotencyKey),
    template: {
      create: (body: Record<string, unknown>, idempotencyKey: string) =>
        new InfraiClient(process.env.INFRAI_API_KEY ?? "").email.template.create(body, idempotencyKey)
    }
  }
};
