const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** `2026-12-21` menjadi "21 Des". */
export const formatShortDate = (value: string) => {
  const [, month, day] = value.split("-").map(Number);

  return `${day} ${MONTHS[month - 1]}`;
};

export const dayOfMonth = (value: string) => Number(value.split("-")[2]);
