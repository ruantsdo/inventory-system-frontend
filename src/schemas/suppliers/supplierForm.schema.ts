import { z } from "zod";
import { applyBrazilCnpjValidation, supplyChainBaseObjectSchema } from "../supplyChain";

export const supplierFormSchema = supplyChainBaseObjectSchema
  .extend({
    defaultLeadTimeDays: z.union([z.number(), z.string()]).refine((v) => {
      if (v === "" || v === null || v === undefined) return true;
      const num = typeof v === "number" ? v : Number(String(v).trim());
      return Number.isInteger(num) && num >= 0;
    }, "Prazo médio de entrega deve ser um número inteiro maior ou igual a zero."),
    minOrderValue: z.union([z.number(), z.string()]).refine((v) => {
      if (v === "" || v === null || v === undefined) return true;
      const num = typeof v === "number" ? v : Number(String(v).replace(",", "."));
      return Number.isFinite(num) && num >= 0;
    }, "Valor mínimo do pedido deve ser maior ou igual a zero."),
    paymentTerms: z.string(),
    notes: z.string(),
  })
  .superRefine(applyBrazilCnpjValidation);

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;
export type SupplierFormRequest = SupplierFormValues;
