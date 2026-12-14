export const UNAUTHORIZED_MESSAGE = "Sesi Anda telah berakhir atau Anda tidak memiliki akses.";

export const DEFAULT_AUTHENTICATED_PATH = "/dashboard" as const;

export const AUTH_KEYS = {
  me: ["auth", "me"] as const,
};

export const AUTH_TOAST = {
  loginSuccess: (name?: string) => ({
    type: "success" as const,
    title: name ? `Halo, ${name}!` : "Halo!",
    description: "Selamat datang kembali.",
  }),
  logoutSuccess: {
    type: "success" as const,
    title: "Sampai jumpa!",
    description: "Sesi Anda telah diakhiri.",
  },
  logoutError: {
    type: "error" as const,
    title: "Gagal keluar",
    description: "Terjadi kesalahan. Silakan coba lagi.",
  },
  passwordChanged: { title: "Password berhasil diganti", type: "success" },
} as const;
