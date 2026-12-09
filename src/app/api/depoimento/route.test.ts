import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetTestimonyRateLimit } from "@/lib/testimony/rate-limit";

const sendMock = vi.fn();

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: sendMock,
    };
  },
}));

import { POST } from "./route";

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/depoimento", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/depoimento", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    sendMock.mockReset();
    resetTestimonyRateLimit();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns 400 for invalid JSON", async () => {
    const response = await POST(makeRequest("{invalid"));
    expect(response.status).toBe(400);
  });

  it("returns 400 when message is too short", async () => {
    const response = await POST(makeRequest({ message: "curta" }));
    expect(response.status).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("silently returns 200 without sending email when honeypot is filled", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    const response = await POST(
      makeRequest({
        message: "Depoimento legítimo com mais de dez caracteres.",
        website: "https://spam.example.com",
      }),
    );

    expect(response.status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("returns 503 when RESEND_API_KEY is not configured", async () => {
    delete process.env.RESEND_API_KEY;
    const response = await POST(
      makeRequest({
        message: "Depoimento válido com mais de dez caracteres.",
      }),
    );

    expect(response.status).toBe(503);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("returns 400 when optional email is invalid", async () => {
    const response = await POST(
      makeRequest({
        email: "email-invalido",
        message: "Depoimento válido com mais de dez caracteres.",
      }),
    );
    expect(response.status).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("sends email to tecendovozes433@gmail.com with escaped HTML and sends confirmation when email is provided", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    sendMock.mockResolvedValue({ data: { id: "email_1" }, error: null });

    const response = await POST(
      makeRequest({
        isAnonymous: false,
        authorName: "Maria <script>",
        neighborhood: "Centro",
        email: "maria@example.com",
        message: "O mapa me ajudou muito a encontrar atendimento.",
      }),
    );

    expect(response.status).toBe(200);
    expect(sendMock).toHaveBeenCalledTimes(2);

    const teamPayload = sendMock.mock.calls[0]?.[0] as {
      to: string[];
      subject: string;
      html: string;
      text: string;
    };
    expect(teamPayload.to).toEqual(["tecendovozes433@gmail.com"]);
    expect(teamPayload.subject).toContain("Maria <script>");
    expect(teamPayload.html).toContain("Maria &lt;script&gt;");
    expect(teamPayload.html).not.toContain("<script>");
    expect(teamPayload.text).toContain("Centro");
    expect(teamPayload.text).toContain("maria@example.com");

    const confirmPayload = sendMock.mock.calls[1]?.[0] as {
      to: string[];
      subject: string;
      html: string;
    };
    expect(confirmPayload.to).toEqual(["maria@example.com"]);
    expect(confirmPayload.subject).toContain("Recebemos seu depoimento");
    expect(confirmPayload.html).toContain("Maria &lt;script&gt;");
  });

  it("still returns 200 if confirmation email fails after main email succeeds", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    sendMock
      .mockResolvedValueOnce({ data: { id: "email_1" }, error: null })
      .mockResolvedValueOnce({
        data: null,
        error: { message: "Domain not verified" },
      });

    const response = await POST(
      makeRequest({
        isAnonymous: false,
        email: "maria@example.com",
        message: "Depoimento válido com mais de dez caracteres.",
      }),
    );

    expect(response.status).toBe(200);
    expect(sendMock).toHaveBeenCalledTimes(2);
  });

  it("returns 429 when exceeding 3 requests from the same IP", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    sendMock.mockResolvedValue({ data: { id: "email_1" }, error: null });

    const makeIpRequest = () =>
      new Request("http://localhost/api/depoimento", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.10",
        },
        body: JSON.stringify({
          isAnonymous: true,
          message: "Depoimento válido com mais de dez caracteres.",
        }),
      });

    for (let i = 0; i < 3; i += 1) {
      const res = await POST(makeIpRequest());
      expect(res.status).toBe(200);
    }

    const blocked = await POST(makeIpRequest());
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
    expect(sendMock).toHaveBeenCalledTimes(3);
  });

  it("returns 502 when Resend returns an error", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    sendMock.mockResolvedValue({
      data: null,
      error: { message: "Resend failure" },
    });

    const response = await POST(
      makeRequest({
        isAnonymous: true,
        message: "Depoimento anônimo com mais de dez caracteres.",
      }),
    );

    expect(response.status).toBe(502);
  });
});
