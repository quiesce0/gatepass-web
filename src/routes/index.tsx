import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "@/lib/toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

const SIDES = ["top", "right", "bottom", "left"] as const;

const TOAST_TYPES = [
  { type: "success", title: "Berhasil", description: "Perubahan sudah disimpan." },
  { type: "info", title: "Informasi", description: "Ada pembaruan tersedia." },
  { type: "warning", title: "Peringatan", description: "Kuota hampir habis." },
  { type: "error", title: "Gagal", description: "Terjadi kesalahan jaringan." },
] as const;

function RouteComponent() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const showLoading = () => {
    const id = toast.add({
      type: "loading",
      title: "Memproses",
      description: "Mohon tunggu sebentar...",
      timeout: 0,
    });

    setTimeout(() => {
      toast.update(id, {
        type: "success",
        title: "Selesai",
        description: "Proses berhasil dijalankan.",
        timeout: 4000,
      });
    }, 2000);
  };

  const showAction = () => {
    toast.add({
      type: "info",
      title: "Item dihapus",
      description: "Item dipindahkan ke sampah.",
      actionProps: {
        children: "Urungkan",
        onClick: () => toast.add({ type: "success", title: "Dikembalikan" }),
      },
    });
  };

  const showStack = () => {
    TOAST_TYPES.forEach((item, index) => {
      setTimeout(() => toast.add(item), index * 150);
    });
  };

  const handleDelete = () => {
    toast.add({
      type: "success",
      title: "Item dihapus",
      description: "Item berhasil dihapus.",
    });
  };

  const handleAsyncDelete = async () => {
    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setConfirmOpen(false);

      toast.add({
        type: "success",
        title: "Berhasil dihapus",
        description: "Data berhasil dihapus secara permanen.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-10 p-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Tooltip</h2>

        <div className="flex flex-wrap gap-3">
          {SIDES.map((side) => (
            <Tooltip key={side}>
              <TooltipTrigger render={<Button variant="default" />}>{side}</TooltipTrigger>
              <TooltipContent side={side}>Tooltip di sisi {side}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Toast</h2>

        <div className="flex flex-wrap gap-3">
          {TOAST_TYPES.map((item) => (
            <Button key={item.type} variant="outline" onClick={() => toast.add(item)}>
              {item.type}
            </Button>
          ))}

          <Button variant="outline" onClick={showLoading}>
            loading
          </Button>
          <Button variant="outline" onClick={showAction}>
            dengan action
          </Button>
          <Button variant="outline" onClick={showStack}>
            stack 4 toast
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Dropdown Menu</h2>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" className="w-fit">
                Open
              </Button>
            }
          />
          <DropdownMenuContent className="w-40" align="start" side="bottom">
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem>
                Profile
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                Billing
                <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                Settings
                <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>GitHub</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuItem disabled>API</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                Log out
                <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Dialog</h2>

        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Open Dialog</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Are you absolutely sure?</DialogTitle>
              <DialogDescription>
                This action cannot be undone. This will permanently delete your account and remove
                your data from our servers.
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Alert Dialog</h2>

        <div className="flex flex-wrap gap-3">
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              Hapus Item
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus item?</AlertDialogTitle>
                <AlertDialogDescription>
                  Item yang dihapus tidak dapat dikembalikan. Apakah kamu yakin ingin melanjutkan?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel render={<Button variant="outline" />}>Batal</AlertDialogCancel>
                <AlertDialogAction render={<Button variant="destructive" />} onClick={handleDelete}>
                  Ya, hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>
              Konfirmasi
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Simpan perubahan?</AlertDialogTitle>
                <AlertDialogDescription>
                  Perubahan yang dibuat akan diterapkan pada data ini.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel render={<Button variant="outline" />}>Kembali</AlertDialogCancel>
                <AlertDialogAction
                  render={<Button />}
                  onClick={() =>
                    toast.add({
                      type: "success",
                      title: "Perubahan disimpan",
                    })
                  }
                >
                  Simpan
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              Hapus dengan loading
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus secara permanen?</AlertDialogTitle>
                <AlertDialogDescription>
                  Data akan dihapus secara permanen. Proses ini tidak dapat dibatalkan.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel render={<Button variant="outline" disabled={loading} />}>
                  Batal
                </AlertDialogCancel>
                <Button variant="destructive" disabled={loading} onClick={handleAsyncDelete}>
                  {loading ? "Menghapus..." : "Hapus permanen"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </div>
  );
}
