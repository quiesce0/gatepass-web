import { UAParser } from "ua-parser-js";
import { DEVICE_TYPE_LABELS } from "@/constants/user-agent";
import type { ParsedDevice } from "@/types/utils/user-agent";

export const parseUserAgent = (userAgent: string | null): ParsedDevice => {
  if (!userAgent) {
    return {
      browser: "Tidak diketahui",
      operatingSystem: "Tidak diketahui",
      device: "Perangkat tidak diketahui",
    };
  }

  const { browser, os, device } = new UAParser(userAgent).getResult();

  const browserLabel = [browser.name, browser.version?.split(".")[0]].filter(Boolean).join(" ");

  const osVersion = os.name === "Windows" && os.version === "10" ? "10/11" : os.version;
  const osLabel = [os.name, osVersion].filter(Boolean).join(" ");
  const deviceType = DEVICE_TYPE_LABELS[device.type ?? ""] ?? "Desktop";
  const deviceLabel = device.model ? `${deviceType} · ${device.model}` : deviceType;

  return {
    browser: browserLabel || "Browser tidak diketahui",
    operatingSystem: osLabel || "OS tidak diketahui",
    device: deviceLabel,
  };
};
