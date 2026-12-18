import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { GOODS_CATEGORY_KEYS, GOODS_CATEGORY_TOAST } from "../constants";
import { goodsCategoryService } from "../services";
import type { CreateGoodsCategoryInput, UpdateGoodsCategoryInput } from "../types";
import { toErrorMessage } from "@/lib/utils/api";

export const useGoodsCategoryMutations = () => {
  const queryClient = useQueryClient();

  const refreshList = () => {
    void queryClient.invalidateQueries({ queryKey: GOODS_CATEGORY_KEYS.all });
  };

  const onError = (error: Error) => {
    toast.add(GOODS_CATEGORY_TOAST.error(toErrorMessage(error)));
  };

  const create = useMutation({
    mutationFn: (input: CreateGoodsCategoryInput) => goodsCategoryService.create(input),
    onSuccess: () => {
      toast.add(GOODS_CATEGORY_TOAST.created);
      refreshList();
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateGoodsCategoryInput }) =>
      goodsCategoryService.update(id, input),
    onSuccess: () => {
      toast.add(GOODS_CATEGORY_TOAST.updated);
      refreshList();
    },
    onError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => goodsCategoryService.remove(id),
    onSuccess: (result) => {
      toast.add({ title: result.message, type: "success" });
      refreshList();
    },
    onError,
  });

  return { create, update, remove };
};
