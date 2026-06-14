// src/utils/helpers.js

const BULAN_INDONESIA = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const BULAN_INDONESIA_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agt", "Sep", "Okt", "Nov", "Des"
];

// format date: ISO string to "7 Juni 2026"
export function formatDate(isoString) {
  if (!isoString) return "-";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    
    const day = d.getDate();
    const month = BULAN_INDONESIA[d.getMonth()];
    const year = d.getFullYear();
    
    return `${day} ${month} ${year}`;
  } catch (e) {
    return isoString;
  }
}

// format date and time: ISO string to "7 Juni 2026, 21:03"
export function formatDateTime(isoString) {
  if (!isoString) return "-";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    
    const day = d.getDate();
    const month = BULAN_INDONESIA[d.getMonth()];
    const year = d.getFullYear();
    
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
  } catch (e) {
    return isoString;
  }
}

// format date short: ISO string to "7 Jun 2026"
export function formatDateShort(isoString) {
  if (!isoString) return "-";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    
    const day = d.getDate();
    const month = BULAN_INDONESIA_SHORT[d.getMonth()];
    const year = d.getFullYear();
    
    return `${day} ${month} ${year}`;
  } catch (e) {
    return isoString;
  }
}

// format range date: "1 Jun - 7 Jun 2026"
export function formatDateRange(startIso, endIso) {
  if (!startIso || !endIso) return "-";
  try {
    const start = new Date(startIso);
    const end = new Date(endIso);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return `${startIso} - ${endIso}`;
    
    const startDay = start.getDate();
    const startMonth = BULAN_INDONESIA_SHORT[start.getMonth()];
    const startYear = start.getFullYear();
    
    const endDay = end.getDate();
    const endMonth = BULAN_INDONESIA_SHORT[end.getMonth()];
    const endYear = end.getFullYear();
    
    if (startYear === endYear) {
      if (startMonth === endMonth) {
        return `${startDay} – ${endDay} ${endMonth} ${endYear}`;
      }
      return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${endYear}`;
    }
    return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`;
  } catch (e) {
    return `${startIso} - ${endIso}`;
  }
}

// format currency: 15000 to "Rp 15.000"
export function formatCurrency(value) {
  if (value === undefined || value === null || value === "") return "-";
  const num = Number(value);
  if (isNaN(num)) return value;
  
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

// format number with dot thousands separator: 1200.5 to "1.200,5"
export function formatNumber(value) {
  if (value === undefined || value === null || value === "") return "0";
  const num = Number(value);
  if (isNaN(num)) return value;
  
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  }).format(num);
}
