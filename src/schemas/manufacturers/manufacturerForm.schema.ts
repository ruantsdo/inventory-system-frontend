import type { z } from "zod";
import { applyBrazilCnpjValidation, supplyChainBaseObjectSchema } from "../supplyChain";

export const manufacturerFormSchema =
  supplyChainBaseObjectSchema.superRefine(applyBrazilCnpjValidation);

export type ManufacturerFormValues = z.infer<typeof manufacturerFormSchema>;
export type ManufacturerFormRequest = ManufacturerFormValues;
