import ky from "ky";

export const API_ORIGIN: string = import.meta.env.VITE_API_ORIGIN || window.location.origin;

const getCookie = (name: string): string | null => {
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
};

/**
 * Laravel expects the XSRF cookie value back as a request header.
 * ky does not do this automatically like axios does.
 */
const attachXsrfToken = ({ request }: { request: Request }): void => {
  const token = getCookie("XSRF-TOKEN");

  if (token) {
    request.headers.set("X-XSRF-TOKEN", token);
  }
};

export const http = ky.create({
  prefix: `${API_ORIGIN}/api`,
  timeout: 15000,
  credentials: "include",
  headers: {
    Accept: "application/json",
  },
  hooks: {
    beforeRequest: [attachXsrfToken],
  },
});

const root = http.extend({ prefix: API_ORIGIN });

/**
 * Fetches the CSRF and session cookies. Sanctum serves this route outside
 * `/api`, hence the separate client. Call it before login.
 */
export const csrf = (): Promise<Response> => root.get("sanctum/csrf-cookie");
