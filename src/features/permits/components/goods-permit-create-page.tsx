import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getPersona, MOCK_CATEGORIES, MOCK_EMPLOYEES, PERSONA_LABELS, type Persona } from "../mock";
import { GoodsPermitForm } from "./goods-permit-form";

export const GoodsPermitCreatePage = () => {
  // PRATINJAU: ganti `persona` dengan data pengguna login (meQuery) saat API terhubung.
  const [persona, setPersona] = useState<Persona>("staff");
  const me = getPersona(persona);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Ajukan Izin Barang</h1>
        <p className="text-sm text-muted-foreground">
          Isi data barang yang akan dibawa keluar area. Izin dikirim ke atasan untuk disetujui.
        </p>
      </div>

      <GoodsPermitForm
        key={persona}
        me={me}
        employees={MOCK_EMPLOYEES}
        categories={MOCK_CATEGORIES}
      />
    </div>
  );
};
