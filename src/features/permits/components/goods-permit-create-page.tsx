import { useSuspenseQuery } from "@tanstack/react-query";
import { goodsPermitOptionsQuery } from "../queries";
import { GoodsPermitForm } from "./goods-permit-form";

export const GoodsPermitCreatePage = () => {
  const { data: options } = useSuspenseQuery(goodsPermitOptionsQuery());

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Ajukan Izin Barang</h1>
        <p className="text-sm text-muted-foreground">
          Isi data barang yang akan dibawa keluar area. Izin dikirim ke atasan untuk disetujui.
        </p>
      </div>

      <GoodsPermitForm options={options} />
    </div>
  );
};
