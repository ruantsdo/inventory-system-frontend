import { z } from "zod";
import { parseBrDateToIsoDateOnly } from "../../utils/date.utils";

export const resetPasswordFirstStepSchema = z.object({
  cpf: z
    .string()
    .min(1, "CPF é obrigatório")
    .transform((val) => val.replace(/\D/g, ""))
    .refine((val) => val.length === 11, "CPF deve conter 11 dígitos"),

  email: z.email("E-mail inválido").min(1, "E-mail é obrigatório"),

  birthDate: z
    .string()
    .min(1, "Data de nascimento é obrigatória")
    .refine((val) => parseBrDateToIsoDateOnly(val) !== null, "Data inválida (DD/MM/AAAA)"),
});

export type ResetPasswordFirstStepRequest = z.infer<typeof resetPasswordFirstStepSchema>;

