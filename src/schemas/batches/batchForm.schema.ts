import { z } from "zod";
import { isValidIsoDateOnly } from "../../utils/date.utils";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toOptionalNumber(value: number | string): number | null {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function validateNonNegativeOptional(
  value: number | string,
  path: string,
  message: string,
  ctx: z.RefinementCtx,
): number | null {
  const num = toOptionalNumber(value);
  if (num !== null && (Number.isNaN(num) || num < 0)) {
    ctx.addIssue({ code: "custom", path: [path], message });
    return null;
  }
  return num;
}

function validateCreateQuantities(
  quantityReceived: number | string,
  quantityAvailable: number | string,
  ctx: z.RefinementCtx,
) {
  const received = toOptionalNumber(quantityReceived);
  if (received === null || Number.isNaN(received)) {
    ctx.addIssue({
      code: "custom",
      path: ["quantityReceived"],
      message: "Informe a quantidade recebida.",
    });
  } else if (received < 1) {
    ctx.addIssue({
      code: "custom",
      path: ["quantityReceived"],
      message: "A quantidade recebida deve ser no mínimo 1.",
    });
  }

  const available = validateNonNegativeOptional(
    quantityAvailable,
    "quantityAvailable",
    "A quantidade disponível deve ser maior ou igual a zero.",
    ctx,
  );
  if (received !== null && !Number.isNaN(received) && available !== null && available > received) {
    ctx.addIssue({
      code: "custom",
      path: ["quantityAvailable"],
      message: "A quantidade disponível não pode ser maior que a recebida.",
    });
  }
}

function validateExpirationDate(
  expirationDate: string | null,
  itemId: string,
  isEditing: boolean,
  isExpirationDateRequired: ((itemId: string) => boolean) | undefined,
  ctx: z.RefinementCtx,
) {
  const trimmedDate = expirationDate?.trim() ?? "";
  if (trimmedDate && !isValidIsoDateOnly(trimmedDate)) {
    ctx.addIssue({
      code: "custom",
      path: ["expirationDate"],
      message: "Informe uma data de validade válida.",
    });
    return;
  }
  const expirationRequired = isExpirationDateRequired
    ? isExpirationDateRequired(itemId)
    : !isEditing;
  if (expirationRequired && !trimmedDate) {
    ctx.addIssue({
      code: "custom",
      path: ["expirationDate"],
      message: "A data de validade é obrigatória para este tipo de item.",
    });
  }
}

export function createBatchFormSchema(
  isEditing: boolean,
  isExpirationDateRequired?: (itemId: string) => boolean,
) {
  return z
    .object({
      itemId: z.string(),
      supplierId: z.string(),
      manufacturerId: z.string(),
      batchCode: z
        .string()
        .refine((v) => v.trim().length <= 80, "O código do lote deve ter no máximo 80 caracteres."),
      expirationDate: z.string().nullable(),
      quantityReceived: z.union([z.number(), z.string()]),
      quantityAvailable: z.union([z.number(), z.string()]),
      unitCost: z.union([z.number(), z.string()]),
      status: z.enum(["OPEN", "QUARANTINED"]),
    })
    .superRefine((data, ctx) => {
      if (!isEditing && !UUID_REGEX.test(data.itemId.trim())) {
        ctx.addIssue({
          code: "custom",
          path: ["itemId"],
          message: "Selecione um item.",
        });
      }
      validateExpirationDate(
        data.expirationDate,
        data.itemId,
        isEditing,
        isExpirationDateRequired,
        ctx,
      );
      validateNonNegativeOptional(
        data.unitCost,
        "unitCost",
        "O custo unitário deve ser maior ou igual a zero.",
        ctx,
      );
      if (!isEditing) {
        validateCreateQuantities(data.quantityReceived, data.quantityAvailable, ctx);
      }
    });
}
