/** One price format across the site: "Rs 1,400" (paisa only when there are any). */
export function formatRs(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "";
  return `Rs ${num.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/** Display price like Rs 4,050 when currency is PKR; otherwise Intl currency. */
export function formatProductPrice(item) {
  const raw = item?.price ?? "";
  const code = item?.currency || "PKR";
  const num = parseFloat(String(raw).replace(/[^0-9.]/g, ""));
  if (Number.isNaN(num)) return String(raw);
  if (code === "PKR") {
    return formatRs(num);
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(num);
  } catch {
    return `${code} ${num.toFixed(2)}`;
  }
}
