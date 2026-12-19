import { z } from "zod";

export const LOCATION_CODE_REGEX = /^[A-Z0-9][A-Z0-9._-]*$/;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createLocationFormSchema(requireFacilityId: boolean) {
  return z
    .object({
      facilityId: z.string(),
      code: z
        .string()
        .refine((v) => v.trim().length >= 2, "O código deve ter no mínimo 2 caracteres.")
        .refine((v) => v.trim().length <= 50, "O código deve ter no máximo 50 caracteres.")
        .refine(
          (v) => LOCATION_CODE_REGEX.test(v.trim().toUpperCase()),
          "Use apenas letras, números, ponto, hífen ou sublinhado, iniciando por letra ou número.",
        ),
      name: z
        .string()
        .refine(
          (v) => v.trim().length === 0 || v.trim().length >= 2,
          "O nome deve ter no mínimo 2 caracteres.",
        )
        .refine((v) => v.trim().length <= 120, "O nome deve ter no máximo 120 caracteres."),
      description: z
        .string()
        .refine((v) => v.trim().length <= 500, "A descrição deve ter no máximo 500 caracteres."),
      isActive: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (requireFacilityId && !UUID_REGEX.test(data.facilityId.trim())) {
        ctx.addIssue({
          code: "custom",
          path: ["facilityId"],
          message: "Selecione uma unidade.",
        });
      }
    });
}
