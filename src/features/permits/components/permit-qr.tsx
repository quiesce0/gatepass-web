import { QRCodeSVG } from "qrcode.react";

import type { PermitQrProps } from "../types";

export const PermitQr = ({ token }: PermitQrProps) => (
  <div className="w-fit rounded-md bg-white p-3">
    <QRCodeSVG value={`${window.location.origin}/verify/${token}`} size={176} marginSize={0} />
  </div>
);
