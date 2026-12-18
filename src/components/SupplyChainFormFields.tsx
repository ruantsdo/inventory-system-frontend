import { Box, Divider, Grid, Select, Stack, Switch, TextInput, Title } from "@mantine/core";
import { useEffect, useState } from "react";
import { type Control, Controller, type FieldErrors, type UseFormSetValue } from "react-hook-form";
import { withMask } from "use-mask-input";
import { brazilianStates, countries } from "../enums";
import type { SupplyChainBaseFormValues } from "../schemas/supplyChain";
import { getCitiesByState } from "../services/geo";

interface SelectOption {
  value: string;
  label: string;
}

interface SupplyChainFormFieldsProps<TFieldValues extends SupplyChainBaseFormValues> {
  control: Control<TFieldValues>;
  errors: FieldErrors<TFieldValues>;
  setValue: UseFormSetValue<TFieldValues>;
  selectedCountry: string;
  selectedState: string;
  idPrefix: string;
  namePlaceholder: string;
  tradeNamePlaceholder: string;
  websitePlaceholder: string;
  activeSwitchLabel: string;
}

export function SupplyChainFormFields<TFieldValues extends SupplyChainBaseFormValues>({
  control,
  errors,
  setValue,
  selectedCountry,
  selectedState,
  idPrefix,
  namePlaceholder,
  tradeNamePlaceholder,
  websitePlaceholder,
  activeSwitchLabel,
}: SupplyChainFormFieldsProps<TFieldValues>) {
  const [citiesCache, setCitiesCache] = useState<{
    state: string;
    options: SelectOption[];
  } | null>(null);

  const isBrazil = selectedCountry === "BR";

  useEffect(() => {
    if (!isBrazil || !selectedState) return;
    let isMounted = true;

    getCitiesByState(selectedState)
      .then((data) => {
        if (!isMounted) return;
        setCitiesCache({
          state: selectedState,
          options: data.map((c) => ({ value: c.id, label: c.name })),
        });
      })
      .catch(() => {
        if (!isMounted) return;
        setCitiesCache({ state: selectedState, options: [] });
      });

    return () => {
      isMounted = false;
    };
  }, [isBrazil, selectedState]);

  const citiesLoading = Boolean(isBrazil && selectedState && citiesCache?.state !== selectedState);
  const stateCities =
    isBrazil && selectedState && citiesCache?.state === selectedState ? citiesCache.options : [];

  const baseControl = control as unknown as Control<SupplyChainBaseFormValues>;
  const baseSetValue = setValue as unknown as UseFormSetValue<SupplyChainBaseFormValues>;
  const baseErrors = errors as FieldErrors<SupplyChainBaseFormValues>;

  return (
    <>
      <Box>
        <Title order={6} c="var(--text-secondary)" mb="xs">
          Informações Cadastrais
        </Title>
        <Stack gap="sm">
          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 7 }}>
              <Controller
                name="name"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-name`}
                    label="Razão Social"
                    placeholder={namePlaceholder}
                    withAsterisk
                    radius="md"
                    {...field}
                    error={baseErrors.name?.message}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 5 }}>
              <Controller
                name="tradeName"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-tradename`}
                    label="Nome Fantasia / Marca"
                    placeholder={tradeNamePlaceholder}
                    radius="md"
                    {...field}
                    error={baseErrors.tradeName?.message}
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="country"
                control={baseControl}
                render={({ field }) => (
                  <Select
                    id={`${idPrefix}-form-country`}
                    label="País de Origem"
                    placeholder="Selecione o país"
                    data={[...countries]}
                    searchable
                    withAsterisk
                    radius="md"
                    value={field.value || "BR"}
                    onChange={(val) => {
                      const nextCountry = val ?? "BR";
                      field.onChange(nextCountry);
                      if (nextCountry !== "BR") {
                        baseSetValue("cnpj", "");
                        baseSetValue("state", "");
                        baseSetValue("cityId", "");
                      }
                    }}
                    error={baseErrors.country?.message}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="cnpj"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-cnpj`}
                    label={isBrazil ? "CNPJ" : "CNPJ (opcional)"}
                    placeholder="00.000.000/0000-00"
                    withAsterisk={isBrazil}
                    radius="md"
                    {...field}
                    ref={(el) => {
                      field.ref(el);
                      if (el && isBrazil) withMask("99.999.999/9999-99")(el);
                    }}
                    error={baseErrors.cnpj?.message}
                    maxLength={18}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="stateRegistration"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-state-registration`}
                    label="Inscrição Estadual"
                    placeholder="Ex: 123.456.789.110"
                    radius="md"
                    {...field}
                    error={baseErrors.stateRegistration?.message}
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Controller
                name="regulatoryCode"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-regulatory-code`}
                    label="Código Regulatório / AFE"
                    placeholder="Ex: AFE 1.23456.7"
                    radius="md"
                    {...field}
                    error={baseErrors.regulatoryCode?.message}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Controller
                name="website"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-website`}
                    label="Website Oficial"
                    placeholder={websitePlaceholder}
                    radius="md"
                    {...field}
                    error={baseErrors.website?.message}
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          <Controller
            name="isActive"
            control={baseControl}
            render={({ field }) => (
              <Switch
                id={`${idPrefix}-form-is-active`}
                label={activeSwitchLabel}
                checked={field.value}
                onChange={(event) => field.onChange(event.currentTarget.checked)}
              />
            )}
          />
        </Stack>
      </Box>

      <Divider />

      <Box>
        <Title order={6} c="var(--text-secondary)" mb="xs">
          Endereço e Localização
        </Title>
        <Stack gap="sm">
          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="zipCode"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-zipcode`}
                    label="CEP"
                    placeholder="00000-000"
                    radius="md"
                    {...field}
                    ref={(el) => {
                      field.ref(el);
                      if (el && isBrazil) withMask("99999-999")(el);
                    }}
                    error={baseErrors.zipCode?.message}
                    maxLength={9}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 8 }}>
              <Controller
                name="street"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-street`}
                    label="Logradouro"
                    placeholder="Ex: Av. das Indústrias"
                    radius="md"
                    {...field}
                    error={baseErrors.street?.message}
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="number"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-number`}
                    label="Número"
                    placeholder="1000"
                    radius="md"
                    {...field}
                    error={baseErrors.number?.message}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="complement"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-complement`}
                    label="Complemento"
                    placeholder="Galpão 2"
                    radius="md"
                    {...field}
                    error={baseErrors.complement?.message}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="neighborhood"
                control={baseControl}
                render={({ field }) => (
                  <TextInput
                    id={`${idPrefix}-form-neighborhood`}
                    label="Bairro"
                    placeholder="Distrito Industrial"
                    radius="md"
                    {...field}
                    error={baseErrors.neighborhood?.message}
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="state"
                control={baseControl}
                render={({ field }) => (
                  <Select
                    id={`${idPrefix}-form-state`}
                    label="UF"
                    placeholder="UF"
                    data={[...brazilianStates]}
                    searchable
                    clearable
                    disabled={!isBrazil}
                    radius="md"
                    nothingFoundMessage="Nenhum estado encontrado"
                    value={field.value || null}
                    onChange={(val) => {
                      field.onChange(val ?? "");
                      baseSetValue("cityId", "");
                    }}
                  />
                )}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 8 }}>
              <Controller
                name="cityId"
                control={baseControl}
                render={({ field }) => (
                  <Select
                    id={`${idPrefix}-form-city`}
                    label="Cidade"
                    placeholder={
                      !isBrazil
                        ? "Não aplicável para exterior"
                        : citiesLoading
                          ? "Carregando cidades..."
                          : selectedState
                            ? "Selecione uma cidade"
                            : "Selecione o estado primeiro"
                    }
                    data={stateCities}
                    searchable
                    clearable
                    disabled={
                      !isBrazil || citiesLoading || !selectedState || stateCities.length === 0
                    }
                    radius="md"
                    nothingFoundMessage="Nenhuma cidade encontrada"
                    {...field}
                    value={field.value || null}
                    onChange={(val) => field.onChange(val ?? "")}
                    error={baseErrors.cityId?.message}
                  />
                )}
              />
            </Grid.Col>
          </Grid>
        </Stack>
      </Box>

      <Divider />

      <Box>
        <Title order={6} c="var(--text-secondary)" mb="xs">
          Informações de Contato
        </Title>
        <Stack gap="sm">
          <Controller
            name="contactPerson"
            control={baseControl}
            render={({ field }) => (
              <TextInput
                id={`${idPrefix}-form-contact-person`}
                label="Pessoa de Contato"
                placeholder="Ex: João Silva"
                radius="md"
                {...field}
                error={baseErrors.contactPerson?.message}
              />
            )}
          />
          <Controller
            name="email"
            control={baseControl}
            render={({ field }) => (
              <TextInput
                id={`${idPrefix}-form-email`}
                label="E-mail"
                placeholder="contato@empresa.com"
                radius="md"
                type="email"
                {...field}
                error={baseErrors.email?.message}
              />
            )}
          />
          <Controller
            name="phone"
            control={baseControl}
            render={({ field }) => (
              <TextInput
                id={`${idPrefix}-form-phone`}
                label="Telefone"
                placeholder="(00) 00000-0000"
                radius="md"
                {...field}
                ref={(el) => {
                  field.ref(el);
                  if (el && isBrazil) withMask("(99) 99999-9999")(el);
                }}
                error={baseErrors.phone?.message}
                maxLength={16}
              />
            )}
          />
        </Stack>
      </Box>
    </>
  );
}
