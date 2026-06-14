// src/utils/validation.js

import { DIY_BOUNDS } from "../constants/options";

export const required = (v) =>
  v !== undefined && v !== null && String(v).trim() !== ""
    ? null
    : "Field ini wajib diisi";

export const isNumber = (v) =>
  v !== "" && !isNaN(Number(v)) ? null : "Harus berupa angka";

export const isPositive = (v) =>
  Number(v) >= 0 ? null : "Tidak boleh negatif";

export const isPhone = (v) =>
  /^\d{10,}$/.test(String(v).replace(/\s/g, ""))
    ? null
    : "Nomor HP minimal 10 digit angka";

export const isLat = (v) => {
  if (v === undefined || v === null || String(v).trim() === "") return null;
  const sanitized = String(v).replace(",", ".");
  const n = Number(sanitized);
  if (isNaN(n)) return "Harus berupa angka desimal";
  if (n < DIY_BOUNDS.lat.min || n > DIY_BOUNDS.lat.max)
    return `Di luar wilayah DIY (${DIY_BOUNDS.lat.min} s/d ${DIY_BOUNDS.lat.max})`;
  return null;
};

export const isLng = (v) => {
  if (v === undefined || v === null || String(v).trim() === "") return null;
  const sanitized = String(v).replace(",", ".");
  const n = Number(sanitized);
  if (isNaN(n)) return "Harus berupa angka desimal";
  if (n < DIY_BOUNDS.lng.min || n > DIY_BOUNDS.lng.max)
    return `Di luar wilayah DIY (${DIY_BOUNDS.lng.min} s/d ${DIY_BOUNDS.lng.max})`;
  return null;
};

// Jalankan array validator, return pesan error pertama yang ditemukan
export const validate = (value, validators) => {
  for (const fn of validators) {
    const err = fn(value);
    if (err) return err;
  }
  return null;
};

// Validasi seluruh schema form
// schema: { fieldName: [validators] }
// values: { fieldName: value }
// return: { fieldName: errorMsg | null }
export const validateAll = (values, schema) => {
  const errors = {};
  let hasError = false;
  for (const [field, validators] of Object.entries(schema)) {
    const err = validate(values[field], validators);
    errors[field] = err;
    if (err) hasError = true;
  }
  return { errors, hasError };
};
