import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { gateService } from "../services";

export const useGateMutations = () => {
  const queryClient = useQueryClient();

  const lookup = useMutation({
    mutationFn: gateService.lookup,
    onError: (error) => {
      const isMissing = error instanceof HTTPError && error.response.status === 404;

      toast.add({
        title: isMissing ? "Izin tidak ditemukan." : toErrorMessage(error),
        type: "error",
      });
    },
  });

  const record = useMutation({
    mutationFn: gateService.record,
    onSuccess: (_, { direction }) => {
      toast.add({
        title: direction === "OUT" ? "Keluar dicatat" : "Kembali dicatat",
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({ title: toErrorMessage(error), type: "error" });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["gate", "list"] }),
  });

  return { lookup, record };
};
