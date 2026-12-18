export const fromFilterValue = <T extends string>(value: string, allValue = "all"): T | undefined =>
  value === allValue ? undefined : (value as T);
