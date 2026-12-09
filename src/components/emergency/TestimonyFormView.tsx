"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { TESTIMONY_LIMITS, testimonySchema } from "@/lib/testimony/schema";

export interface TestimonyFormViewProps {
  onBack: () => void;
  onClose: () => void;
}

export function TestimonyFormView({ onBack, onClose }: TestimonyFormViewProps) {
  const nameId = useId();
  const neighborhoodId = useId();
  const emailId = useId();
  const messageId = useId();
  const anonymousId = useId();

  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const resetForm = () => {
    setIsAnonymous(false);
    setAuthorName("");
    setNeighborhood("");
    setEmail("");
    setMessage("");
    setWebsite("");
    setErrorMessage(null);
    setIsSuccess(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const payload = {
      isAnonymous,
      authorName: isAnonymous ? "" : authorName,
      neighborhood,
      email: isAnonymous ? "" : email,
      message,
      website,
    };

    const parsed = testimonySchema.safeParse(payload);
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ??
          "Verifique os campos preenchidos e tente novamente.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/depoimento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setErrorMessage(
          data?.error ??
            "Não foi possível enviar seu depoimento. Tente novamente em instantes.",
        );
        return;
      }

      setIsSuccess(true);
    } catch {
      setErrorMessage(
        "Sem conexão no momento. Verifique sua internet e tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-xl border-2 border-tv-purple-deep bg-tv-cream-warm px-3 py-2 text-sm font-bold text-tv-purple-deep transition-colors hover:bg-tv-cream-butter"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Voltar</span>
        </button>
        <h2 className="text-lg font-extrabold text-tv-purple-deep">
          Faça depoimento
        </h2>
      </div>

      {isSuccess ? (
        <div
          data-testid="testimony-success"
          className="flex flex-col items-center gap-3 rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-warm p-5 text-center"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-tv-purple-deep bg-tv-cream-butter text-tv-purple-deep">
            <CheckCircle2 className="h-6 w-6 text-tv-purple-mid" aria-hidden="true" />
          </span>
          <h3 className="text-base font-extrabold text-tv-purple-deep">
            Depoimento enviado com sucesso
          </h3>
          <p className="text-xs leading-relaxed text-tv-purple-dark">
            Obrigada por compartilhar sua história com a equipe do Tecendo
            Vozes. Sua mensagem foi encaminhada com cuidado.
          </p>
          <div className="mt-1 flex w-full flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-11 min-w-11 flex-1 items-center justify-center rounded-xl border-2 border-tv-purple-deep bg-tv-cream-mint px-4 py-2 text-sm font-bold text-tv-purple-deep transition-colors hover:bg-tv-cream-butter"
            >
              Enviar outro
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 min-w-11 flex-1 items-center justify-center rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-2 text-sm font-bold text-tv-cream-mint transition-colors hover:bg-tv-purple-dark"
            >
              Fechar
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
          <p className="text-xs leading-relaxed text-tv-purple-dark">
            Compartilhe seu relato, vivência ou sugestão com a equipe do
            Tecendo Vozes. Você pode enviar de forma anônima se preferir.
          </p>

          <label
            htmlFor={anonymousId}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-tv-lavender bg-tv-cream-warm px-3 py-2 text-xs font-bold text-tv-purple-deep"
          >
            <input
              id={anonymousId}
              type="checkbox"
              checked={isAnonymous}
              onChange={(event) => setIsAnonymous(event.target.checked)}
              className="h-4 w-4 accent-tv-purple-deep"
            />
            <span>Enviar de forma anônima</span>
          </label>

          {!isAnonymous ? (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={nameId}
                className="text-xs font-bold text-tv-purple-deep"
              >
                Nome ou apelido (opcional)
              </label>
              <input
                id={nameId}
                name="authorName"
                type="text"
                maxLength={TESTIMONY_LIMITS.maxNameLength}
                value={authorName}
                onChange={(event) => setAuthorName(event.target.value)}
                placeholder="Como prefere ser chamada"
                className="min-h-11 w-full rounded-xl border-2 border-tv-purple-deep/40 bg-white px-3 py-2 text-sm text-tv-purple-deep placeholder:text-tv-purple-dark/50 focus:border-tv-purple-deep focus:outline-none"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <label
              htmlFor={neighborhoodId}
              className="text-xs font-bold text-tv-purple-deep"
            >
              Bairro ou distrito (opcional)
            </label>
            <input
              id={neighborhoodId}
              name="neighborhood"
              type="text"
              maxLength={TESTIMONY_LIMITS.maxNeighborhoodLength}
              value={neighborhood}
              onChange={(event) => setNeighborhood(event.target.value)}
              placeholder="Ex.: Centro, Serra do Vento, Água Fria..."
              className="min-h-11 w-full rounded-xl border-2 border-tv-purple-deep/40 bg-white px-3 py-2 text-sm text-tv-purple-deep placeholder:text-tv-purple-dark/50 focus:border-tv-purple-deep focus:outline-none"
            />
          </div>

          {!isAnonymous ? (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={emailId}
                className="text-xs font-bold text-tv-purple-deep"
              >
                E-mail (opcional)
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={TESTIMONY_LIMITS.maxEmailLength}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="seuemail@exemplo.com"
                className="min-h-11 w-full rounded-xl border-2 border-tv-purple-deep/40 bg-white px-3 py-2 text-sm text-tv-purple-deep placeholder:text-tv-purple-dark/50 focus:border-tv-purple-deep focus:outline-none"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={messageId}
                className="text-xs font-bold text-tv-purple-deep"
              >
                Seu depoimento *
              </label>
              <span className="text-[11px] font-semibold text-tv-purple-dark/80">
                {message.trim().length}/{TESTIMONY_LIMITS.maxMessageLength}
              </span>
            </div>
            <textarea
              id={messageId}
              name="message"
              required
              rows={4}
              maxLength={TESTIMONY_LIMITS.maxMessageLength}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Escreva aqui o seu depoimento..."
              className="w-full resize-y rounded-xl border-2 border-tv-purple-deep/40 bg-white px-3 py-2.5 text-sm text-tv-purple-deep placeholder:text-tv-purple-dark/50 focus:border-tv-purple-deep focus:outline-none"
            />
          </div>

          {/* Honeypot anti-spam */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            className="hidden"
          />

          {errorMessage ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border-2 border-tv-coral bg-tv-cream-butter p-3 text-xs font-bold text-tv-purple-deep"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-tv-coral"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 min-w-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-2.5 text-sm font-bold text-tv-cream-mint shadow-sm transition-colors hover:bg-tv-purple-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Enviando...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Enviar depoimento</span>
              </>
            )}
          </button>

          <p className="text-[11px] leading-snug text-tv-purple-dark/90">
            Este formulário não substitui atendimento de urgência. Em situação
            de risco, ligue 180, 190 ou 192.
          </p>
        </form>
      )}
    </div>
  );
}
