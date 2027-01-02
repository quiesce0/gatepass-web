import { LoaderCircleIcon, PrinterIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { pdf } from "@react-pdf/renderer";
import { QRCodeCanvas } from "qrcode.react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { PrintPermitButtonProps } from "@/features/verify/types";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { permitService } from "../services";
import { PermitDocument } from "./permit-document";

type Props = PrintPermitButtonProps & {
  iconOnly?: boolean;
};

export const PrintPermitButton = ({
  permitId,
  token,
  permitNo,
  variant = "ghost",
  iconOnly = false,
}: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPending, setIsPending] = useState(false);

  const print = async () => {
    const tab = window.open("", "_blank");

    if (!tab) {
      toast.add({
        title: "Izinkan pop-up untuk mencetak surat.",
        type: "error",
      });
      return;
    }

    setIsPending(true);

    try {
      const data = await permitService.print(permitId);
      const qrImage = canvasRef.current?.toDataURL("image/png") ?? "";
      const blob = await pdf(
        <PermitDocument permit={data} qrImage={qrImage} />,
      ).toBlob();

      tab.location.href = URL.createObjectURL(blob);
    } catch (error) {
      tab.close();
      toast.add({
        title: toErrorMessage(error),
        type: "error",
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant={variant}
              size={iconOnly ? "icon" : "icon-sm"}
              disabled={isPending}
              aria-label={`Cetak surat ${permitNo}`}
              onClick={print}
            >
              <HugeiconsIcon
                icon={isPending ? LoaderCircleIcon : PrinterIcon}
                strokeWidth={2}
                className={isPending ? "animate-spin" : ""}
              />
            </Button>
          }
        />
        <TooltipContent side="top">Cetak surat</TooltipContent>
      </Tooltip>

      <QRCodeCanvas
        ref={canvasRef}
        value={`${window.location.origin}/verify/${token}`}
        size={384}
        style={{ display: "none" }}
      />
    </>
  );
};
