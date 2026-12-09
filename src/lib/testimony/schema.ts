import { z } from "zod";

export const TESTIMONY_RECIPIENT_EMAIL = "tecendovozes433@gmail.com";

export const TESTIMONY_LIMITS = {
  minMessageLength: 10,
  maxMessageLength: 2000,
  maxNameLength: 100,
  maxNeighborhoodLength: 100,
  maxEmailLength: 120,
} as const;

export const testimonySchema = z.object({
  isAnonymous: z.boolean().default(false),
  authorName: z
    .string()
    .trim()
    .max(
      TESTIMONY_LIMITS.maxNameLength,
      `O nome deve ter no máximo ${TESTIMONY_LIMITS.maxNameLength} caracteres.`,
    )
    .optional()
    .default(""),
  neighborhood: z
    .string()
    .trim()
    .max(
      TESTIMONY_LIMITS.maxNeighborhoodLength,
      `O bairro ou distrito deve ter no máximo ${TESTIMONY_LIMITS.maxNeighborhoodLength} caracteres.`,
    )
    .optional()
    .default(""),
  email: z
    .string()
    .trim()
    .max(
      TESTIMONY_LIMITS.maxEmailLength,
      `O e-mail deve ter no máximo ${TESTIMONY_LIMITS.maxEmailLength} caracteres.`,
    )
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Informe um e-mail válido ou deixe o campo em branco.",
    )
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(
      TESTIMONY_LIMITS.minMessageLength,
      `Escreva pelo menos ${TESTIMONY_LIMITS.minMessageLength} caracteres no seu depoimento.`,
    )
    .max(
      TESTIMONY_LIMITS.maxMessageLength,
      `O depoimento deve ter no máximo ${TESTIMONY_LIMITS.maxMessageLength} caracteres.`,
    ),
  website: z.string().optional().default(""),
});

export type TestimonyPayload = z.infer<typeof testimonySchema>;
