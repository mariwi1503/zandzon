"use client";

import { useId, useState } from "react";
import { useApp } from "@/components/app/context";
import type { Address, Country } from "@/lib/types";

export const EMPTY_ADDRESS: Address = { id: "", name: "", street: "", houseNumber: "", postcode: "", city: "", country: "NL", isDefault: false };

export function normalizePostcode(pc: string, country: Country): string {
  const v = pc.trim().toUpperCase().replace(/\s+/g, "");
  if (country === "NL" && /^\d{4}[A-Z]{2}$/.test(v)) return `${v.slice(0, 4)} ${v.slice(4)}`;
  return v;
}

export function validatePostcode(pc: string, country: Country): boolean {
  const v = pc.trim().toUpperCase();
  return country === "NL" ? /^\d{4}\s?[A-Z]{2}$/.test(v) : /^\d{4}$/.test(v);
}

export function validateAddress(a: Address): Partial<Record<keyof Address, "required" | "postcode">> {
  const e: Partial<Record<keyof Address, "required" | "postcode">> = {};
  for (const k of ["name", "street", "houseNumber", "postcode", "city"] as const) if (!a[k].trim()) e[k] = "required";
  if (a.postcode.trim() && !validatePostcode(a.postcode, a.country)) e.postcode = "postcode";
  return e;
}

export function AddressFields({
  value,
  onChange,
  errors,
  showDefault = false,
}: {
  value: Address;
  onChange: (a: Address) => void;
  errors: Partial<Record<keyof Address, "required" | "postcode">>;
  showDefault?: boolean;
}) {
  const { t } = useApp();
  const id = useId();
  const set = (k: keyof Address, v: string | boolean) => onChange({ ...value, [k]: v });
  const err = (k: keyof Address) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="mt-1 text-xs text-terracotta">
        {errors[k] === "postcode" ? (value.country === "NL" ? t("address.postcodeNL") : t("address.postcodeBE")) : t("checkout.required")}
      </p>
    ) : null;
  const field = (k: "name" | "street" | "houseNumber" | "postcode" | "city", autoComplete: string, extra = "") => (
    <div className={extra}>
      <label htmlFor={`${id}-${k}`} className="label">{t(`address.${k}`)}</label>
      <input
        id={`${id}-${k}`}
        value={value[k]}
        autoComplete={autoComplete}
        onChange={(e) => set(k, e.target.value)}
        onBlur={k === "postcode" ? () => set("postcode", normalizePostcode(value.postcode, value.country)) : undefined}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${id}-${k}-err` : k === "postcode" ? `${id}-pc-hint` : undefined}
        placeholder={k === "postcode" ? (value.country === "NL" ? "1234 AB" : "2000") : undefined}
        className="field"
      />
      {err(k)}
      {k === "postcode" && !errors.postcode && (
        <p id={`${id}-pc-hint`} className="mt-1 text-xs text-muted">{value.country === "NL" ? t("address.postcodeNL") : t("address.postcodeBE")}</p>
      )}
    </div>
  );
  return (
    <div className="grid grid-cols-6 gap-4">
      {field("name", "name", "col-span-6")}
      <div className="col-span-6">
        <label htmlFor={`${id}-country`} className="label">{t("address.country")}</label>
        <select id={`${id}-country`} value={value.country} onChange={(e) => onChange({ ...value, country: e.target.value as Country })} className="field" autoComplete="country">
          <option value="NL">{t("address.NL")}</option>
          <option value="BE">{t("address.BE")}</option>
        </select>
      </div>
      {field("street", "address-line1", "col-span-4")}
      {field("houseNumber", "address-line2", "col-span-2")}
      {field("postcode", "postal-code", "col-span-6 sm:col-span-2")}
      {field("city", "address-level2", "col-span-6 sm:col-span-4")}
      {showDefault && (
        <label className="col-span-6 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={value.isDefault} onChange={(e) => set("isDefault", e.target.checked)} className="h-4 w-4 accent-forest" />
          {t("address.makeDefault")}
        </label>
      )}
    </div>
  );
}

export function useAddressForm(initial: Address) {
  const [value, setValue] = useState<Address>(initial);
  const [errors, setErrors] = useState<ReturnType<typeof validateAddress>>({});
  const [touched, setTouched] = useState(false);
  const change = (a: Address) => {
    setValue(a);
    if (touched) setErrors(validateAddress(a));
  };
  const validate = () => {
    setTouched(true);
    const e = validateAddress(value);
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  return { value, setValue, change, errors, validate };
}

export function AddressText({ a }: { a: Address }) {
  const { t } = useApp();
  return (
    <span className="block text-sm leading-relaxed">
      {a.name}
      <br />
      {a.street} {a.houseNumber}
      <br />
      {a.postcode} {a.city}
      <br />
      {t(`address.${a.country}`)}
    </span>
  );
}
