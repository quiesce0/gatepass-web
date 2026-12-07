import { CAMEL_CASE_BOUNDARY, ACRONYM_BOUNDARY, WORD_SEPARATOR } from "@/constants/string";
import type { NormalizeOptions } from "@/types/utils/string";

/**
 * @example
 * normalizeText("Hello_World"); // "hello world"
 */
export const normalizeText = (
  value: string | null | undefined,
  options: NormalizeOptions = {},
): string => {
  const { separator = " ", lowercase = true, trim = true, capitalize = false } = options;

  if (!value) return "";

  let result = value
    .replace(CAMEL_CASE_BOUNDARY, "$1 $2")
    .replace(ACRONYM_BOUNDARY, "$1 $2")
    .replace(WORD_SEPARATOR, " ");

  if (trim) {
    result = result.trim().replace(/\s+/g, " ");
  }

  if (lowercase) {
    result = result.toLowerCase();
  }

  if (capitalize && result) {
    result = result.charAt(0).toUpperCase() + result.slice(1);
  }

  if (separator !== " ") {
    result = result.replace(/ /g, separator);
  }

  return result;
};

/**
 * @example
 * prettifyText("hello_world"); // "Hello world"
 */
export const prettifyText = (
  value: string | null | undefined,
  options: NormalizeOptions = {},
): string => {
  return normalizeText(value, {
    ...options,
    lowercase: options.lowercase ?? true,
    capitalize: options.capitalize ?? true,
  });
};

/**
 * @example
 * toTitleCase("hello world"); // "Hello World"
 */
export const toTitleCase = (value: string | null | undefined): string => {
  return normalizeText(value)
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/**
 * @example
 * toSnakeCase("Hello World"); // "hello_world"
 */
export const toSnakeCase = (value: string | null | undefined): string => {
  return normalizeText(value, {
    separator: "_",
  });
};

/**
 * @example
 * toKebabCase("Hello World"); // "hello-world"
 */
export const toKebabCase = (value: string | null | undefined): string => {
  return normalizeText(value, {
    separator: "-",
  });
};
