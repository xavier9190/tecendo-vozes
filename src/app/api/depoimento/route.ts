import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  checkTestimonyRateLimit,
  getClientIp,
} from "@/lib/testimony/rate-limit";
import {
  TESTIMONY_RECIPIENT_EMAIL,
  testimonySchema,
} from "@/lib/testimony/schema";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkTestimonyRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Muitos envios seguidos. Aguarde alguns minutos antes de enviar novamente.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dados inválidos. Recarregue a página e tente novamente." },
      { status: 400 },
    );
  }

  const parsed = testimonySchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstMessage =
      parsed.error.issues[0]?.message ??
      "Verifique os campos do depoimento e tente novamente.";
    return NextResponse.json({ error: firstMessage }, { status: 400 });
  }

  const { isAnonymous, authorName, neighborhood, email, message, website } =
    parsed.data;

  // Honeypot: silently accept bot submissions without sending email.
  if (website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[api/depoimento] RESEND_API_KEY is not configured.");
    return NextResponse.json(
      {
        error:
          "O serviço de envio de depoimentos ainda não está configurado no servidor.",
      },
      { status: 503 },
    );
  }

  const toEmail = process.env.RESEND_TO_EMAIL || TESTIMONY_RECIPIENT_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Tecendo Vozes <onboarding@resend.dev>";

  const authorLabel = isAnonymous
    ? "Anônima"
    : authorName || "Não informado";
  const neighborhoodLabel = neighborhood || "Não informado";
  const emailLabel = isAnonymous
    ? "Não informado (envio anônimo)"
    : email || "Não informado";

  const textBody = [
    "Novo depoimento recebido pelo mapa Tecendo Vozes",
    "",
    `Autora: ${authorLabel}`,
    `Bairro/Distrito: ${neighborhoodLabel}`,
    `E-mail: ${emailLabel}`,
    "",
    "Depoimento:",
    message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #2b183d; line-height: 1.5; max-width: 600px;">
      <h2 style="margin-bottom: 12px; color: #472765;">Novo depoimento — Tecendo Vozes</h2>
      <p style="margin: 4px 0;"><strong>Autora:</strong> ${escapeHtml(authorLabel)}</p>
      <p style="margin: 4px 0;"><strong>Bairro / Distrito:</strong> ${escapeHtml(neighborhoodLabel)}</p>
      <p style="margin: 4px 0;"><strong>E-mail:</strong> ${escapeHtml(emailLabel)}</p>
      <hr style="margin: 16px 0; border: none; border-top: 1px solid #d9cde6;" />
      <p style="margin: 0 0 8px;"><strong>Depoimento:</strong></p>
      <p style="white-space: pre-wrap; background: #f9f6e7; padding: 12px; border-radius: 8px; border: 1px solid #d9cde6;">${escapeHtml(message)}</p>
    </div>
  `.trim();

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject: `Novo depoimento — Tecendo Vozes (${authorLabel})`,
      text: textBody,
      html: htmlBody,
    });

    if (error) {
      console.error("[api/depoimento] Resend error:", error);
      return NextResponse.json(
        {
          error:
            "Não foi possível enviar seu depoimento agora. Tente novamente em instantes.",
        },
        { status: 502 },
      );
    }

    if (!isAnonymous && email) {
      const greeting = authorName ? `Olá, ${authorName}!` : "Olá!";
      const confirmationText = [
        greeting,
        "",
        "Recebemos o seu depoimento no mapa Tecendo Vozes.",
        "Obrigada por compartilhar sua história com a nossa equipe.",
        "",
        "Este canal não substitui atendimento de urgência. Em situação de risco, ligue 180, 190 ou 192.",
      ].join("\n");

      const confirmationHtml = `
        <div style="font-family: Arial, sans-serif; color: #2b183d; line-height: 1.6; max-width: 600px;">
          <h2 style="margin-bottom: 12px; color: #472765;">Depoimento recebido — Tecendo Vozes</h2>
          <p>${escapeHtml(greeting)}</p>
          <p>Recebemos o seu depoimento no mapa <strong>Tecendo Vozes</strong>. Obrigada por compartilhar sua história com a nossa equipe.</p>
          <p style="font-size: 12px; color: #5b3a7d; margin-top: 20px;">
            Este canal não substitui atendimento de urgência. Em situação de risco, ligue 180, 190 ou 192.
          </p>
        </div>
      `.trim();

      try {
        const { error: confirmError } = await resend.emails.send({
          from: fromEmail,
          to: [email],
          subject: "Recebemos seu depoimento — Tecendo Vozes",
          text: confirmationText,
          html: confirmationHtml,
        });

        if (confirmError) {
          console.warn(
            "[api/depoimento] Confirmation email not sent:",
            confirmError,
          );
        }
      } catch (confirmErr) {
        console.warn(
          "[api/depoimento] Unexpected error sending confirmation email:",
          confirmErr,
        );
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("[api/depoimento] Unexpected error:", err);
    return NextResponse.json(
      {
        error:
          "Não foi possível enviar seu depoimento agora. Tente novamente em instantes.",
      },
      { status: 502 },
    );
  }
}
