import { Scanner } from "@yudiel/react-qr-scanner";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GateScannerDialogProps } from "../types";

export const GateScannerDialog = ({ open, onOpenChange, onScan }: GateScannerDialogProps) => {
  const [hasError, setHasError] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pindai QR</DialogTitle>
          <DialogDescription>Arahkan kamera ke QR pada surat izin.</DialogDescription>
        </DialogHeader>

        {hasError && (
          <Alert variant="destructive">
            <AlertDescription>
              Kamera tidak dapat dibuka. Periksa izin kamera atau ketik nomor izin.
            </AlertDescription>
          </Alert>
        )}

        {open && (
          <Scanner
            formats={["qr_code"]}
            onScan={(codes) => {
              if (codes[0]) onScan(codes[0].rawValue);
            }}
            onError={() => setHasError(true)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
