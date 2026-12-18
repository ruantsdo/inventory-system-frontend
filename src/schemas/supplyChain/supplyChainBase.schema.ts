import { z } from "zod";

export const supplyChainBaseObjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nome é obrigatório.")
    .min(2, "Nome deve ter ao menos 2 caracteres."),
  tradeName: z.string(),
  country: z.string().min(2, "País é obrigatório."),
  cnpj: z.string(),
  stateRegistration: z.string(),
  regulatoryCode: z.string(),
  website: z.string().refine(
    (v) => {
      if (!v || v.trim() === "") return true;
      try {
        const urlToTest = v.startsWith("http://") || v.startsWith("https://") ? v : `https://${v}`;
        new URL(urlToTest);
        return true;
      } catch {
        return false;
      }
    },
    {
      message: "Website inválido.",
    },
  ),
  state: z.string(),
  cityId: z.string(),
  zipCode: z.string(),
  street: z.string(),
  number: z.string(),
  complement: z.string(),
  neighborhood: z.string(),
  contactPerson: z.string(),
  email: z.string().refine((v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), {
    message: "E-mail inválido.",
  }),
  phone: z.string().refine(
    (v) => {
      if (!v.trim()) return true;
      const digits = v.replace(/\D/g, "");
      return digits.length === 0 || digits.length >= 10;
    },
    {
      message: "Telefone inválido.",
    },
  ),
  isActive: z.boolean(),
});

export type SupplyChainBaseFormValues = z.infer<typeof supplyChainBaseObjectSchema>;

export const EMPTY_SUPPLY_CHAIN_BASE_FORM: SupplyChainBaseFormValues = {
  name: "",
  tradeName: "",
  country: "BR",
  cnpj: "",
  stateRegistration: "",
  regulatoryCode: "",
  website: "",
  state: "",
  cityId: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  contactPerson: "",
  email: "",
  phone: "",
  isActive: true,
};

export function applyBrazilCnpjValidation(
  data: { country: string; cnpj: string },
  ctx: z.RefinementCtx,
): void {
  if (data.country !== "BR") return;
  const cnpjDigits = data.cnpj.replace(/\D/g, "");
  if (!data.cnpj.trim() || cnpjDigits.length === 0) {
    ctx.addIssue({
      code: "custom",
      message: "CNPJ é obrigatório para empresas no Brasil.",
      path: ["cnpj"],
    });
  } else if (cnpjDigits.length !== 14) {
    ctx.addIssue({
      code: "custom",
      message: "CNPJ deve ter 14 dígitos.",
      path: ["cnpj"],
    });
  }
}
