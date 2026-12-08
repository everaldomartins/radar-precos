    export function isPdf(url) {
  return /\.pdf($|\?)/i.test(url || "");
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}