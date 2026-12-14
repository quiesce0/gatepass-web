import { Button } from "@/components/ui/button";

export const TemporaryPassword = ({ password }: { password: string }) => (
  <div className="flex flex-col gap-2">
    <p className="text-sm text-muted-foreground">
      Salin sekarang. Password ini tidak akan ditampilkan lagi.
    </p>
    <div className="flex items-center justify-between gap-2 rounded-md border p-3">
      <code className="select-all break-all text-base">{password}</code>
      <Button variant="outline" size="sm" onClick={() => navigator.clipboard?.writeText(password)}>
        Salin
      </Button>
    </div>
  </div>
);
