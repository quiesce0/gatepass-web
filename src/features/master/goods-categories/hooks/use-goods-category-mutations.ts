import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { GOODS_CATEGORY_KEYS, GOODS_CATEGORY_TOAST } from "../constants";
import { goodsCategoryService } from "../services";
import type { CreateGoodsCategoryInput, UpdateGoodsCategoryInput } from "../types";

export const useGoodsCategoryMutations = () => {
  const queryClient = useQueryClient();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: GOODS_CATEGORY_KEYS.all });

  const onError = (error: Error) => {
    toast.add(GOODS_CATEGORY_TOAST.error(toErrorMessage(error)));
  };

  const create = useMutation({
    mutationFn: (input: CreateGoodsCategoryInput) => goodsCategoryService.create(input),
    onSuccess: async () => {
      toast.add(GOODS_CATEGORY_TOAST.created);
      await invalidate();
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateGoodsCategoryInput }) =>
      goodsCategoryService.update(id, input),
    onSuccess: async () => {
      toast.add(GOODS_CATEGORY_TOAST.updated);
      await invalidate();
    },
    onError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => goodsCategoryService.remove(id),
    onSuccess: async (result) => {
      toast.add({ title: result.message, type: "success" });
      await invalidate();
    },
    onError,
  });

  return { create, update, remove };
};
