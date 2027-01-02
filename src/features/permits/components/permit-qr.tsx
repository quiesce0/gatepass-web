import { QRCodeSVG } from "qrcode.react";
import type { PermitQrProps } from "../types";

export const PermitQr = ({ token }: PermitQrProps) => (
  <div className="flex w-full items-center justify-center rounded-lg border border-border bg-muted/40 bg-[repeating-linear-gradient(-45deg,transparent,transparent_6px,color-mix(in_oklab,var(--border)_45%,transparent)_6px,color-mix(in_oklab,var(--border)_45%,transparent)_7px)] py-5">
    <div className="w-fit rounded-md border border-border/60 bg-white p-3 shadow-xs">
      <QRCodeSVG value={`${window.location.origin}/verify/${token}`} size={120} marginSize={0} />
    </div>
  </div>
);
