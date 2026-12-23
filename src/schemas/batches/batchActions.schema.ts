import { z } from "zod";
import type { BatchStatusAction } from "../../types/batches";
import { formatBatchQuantity } from "../../utils/batches.utils";
import { isDateOnlyAfterToday, isValidIsoDateOnly } from "../../utils/date.utils";

function parseNumberField(value: number | string): number | null {
  if (value === "" || value === null || value === undefined) return null;
  const num = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(num) ? num : Number.NaN;
}

function validateExpireDate(
  expirationDate: string | null,
  requireExpirationDate: boolean,
  ctx: z.RefinementCtx,
) {
  const trimmed = expirationDate?.trim() ?? "";
  if (requireExpirationDate && !trimmed) {
    ctx.addIssue({
      code: "custom",
      path: ["expirationDate"],
      message: "Informe a nova data de validade.",
    });
    return;
  }
  if (!trimmed) return;

  if (!isValidIsoDateOnly(trimmed)) {
    ctx.addIssue({
      code: "custom",
      path: ["expirationDate"],
      message: "Informe uma data de validade válida.",
    });
    return;
  }

  if (isDateOnlyAfterToday(trimmed)) {
    ctx.addIssue({
      code: "custom",
      path: ["expirationDate"],
      message: "A data de validade deve ser menor ou igual à data atual.",
    });
  }
}

export function createUpdateExpiredDateSchema(allowNull: boolean) {
  return z
    .object({
      expirationDate: z.string().nullable(),
    })
    .superRefine((data, ctx) => {
      const trimmed = data.expirationDate?.trim() ?? "";
      if (!trimmed) {
        if (!allowNull) {
          ctx.addIssue({
            code: "custom",
            path: ["expirationDate"],
            message: "A data de validade é obrigatória para este tipo de item.",
          });
        }
        return;
      }
      if (!isValidIsoDateOnly(trimmed)) {
        ctx.addIssue({
          code: "custom",
          path: ["expirationDate"],
          message: "Informe uma data de validade válida.",
        });
      }
    });
}

export function createStatusActionSchema(
  action: BatchStatusAction,
  options?: { requireExpirationDate?: boolean },
) {
  return z
    .object({
      reason: z.string(),
      temperatureRecorded: z.union([z.number(), z.string()]),
      expirationDate: z.string().nullable(),
    })
    .superRefine((data, ctx) => {
      const trimmed = data.reason.trim();
      if (action === "quarantine" && trimmed.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["reason"],
          message: "O motivo da quarentena é obrigatório.",
        });
      }
      if (trimmed.length > 500) {
        ctx.addIssue({
          code: "custom",
          path: ["reason"],
          message: "O motivo deve ter no máximo 500 caracteres.",
        });
      }
      const temp = parseNumberField(data.temperatureRecorded);
      if (temp !== null && Number.isNaN(temp)) {
        ctx.addIssue({
          code: "custom",
          path: ["temperatureRecorded"],
          message: "Informe uma temperatura válida.",
        });
      }
      if (action === "expire") {
        validateExpireDate(data.expirationDate, Boolean(options?.requireExpirationDate), ctx);
      }
    });
}

export function createReceiveBatchSchema(minAllowedReceived: number) {
  return z
    .object({
      quantity: z.union([z.number(), z.string()]),
      unitCost: z.union([z.number(), z.string()]),
      notes: z
        .string()
        .refine(
          (v) => v.trim().length <= 500,
          "As observações devem ter no máximo 500 caracteres.",
        ),
    })
    .superRefine((data, ctx) => {
      const qty = parseNumberField(data.quantity);
      if (qty === null || Number.isNaN(qty) || qty < 1) {
        ctx.addIssue({
          code: "custom",
          path: ["quantity"],
          message: "A quantidade recebida deve ser no mínimo 1.",
        });
      } else if (qty < minAllowedReceived) {
        ctx.addIssue({
          code: "custom",
          path: ["quantity"],
          message: `Não é possível reduzir abaixo da quantidade já movimentada (${formatBatchQuantity(minAllowedReceived)}).`,
        });
      }
      const cost = parseNumberField(data.unitCost);
      if (cost !== null && (Number.isNaN(cost) || cost < 0)) {
        ctx.addIssue({
          code: "custom",
          path: ["unitCost"],
          message: "O custo unitário deve ser maior ou igual a zero.",
        });
      }
    });
}

export const adjustBatchSchema = z
  .object({
    physicalCountedQty: z.union([z.number(), z.string()]),
    reason: z
      .string()
      .refine((v) => v.trim().length >= 1, "O motivo do ajuste é obrigatório.")
      .refine((v) => v.trim().length <= 500, "O motivo deve ter no máximo 500 caracteres."),
  })
  .superRefine((data, ctx) => {
    const qty = parseNumberField(data.physicalCountedQty);
    if (qty === null || Number.isNaN(qty) || qty < 0) {
      ctx.addIssue({
        code: "custom",
        path: ["physicalCountedQty"],
        message: "Informe uma quantidade contada válida (>= 0).",
      });
    }
  });
