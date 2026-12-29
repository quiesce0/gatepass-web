export const extractCode = (value: string) => {
  const code = value.trim();

  return /^https?:\/\//i.test(code) ? (code.split("/").filter(Boolean).pop() ?? "") : code;
};
