import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { id as idLocale } from "date-fns/locale";
import { cn } from "cn";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate, toDate, toISODate } from "@/lib/utils/date";

type DateRangePickerProps = {
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
  placeholder?: string;
  className?: string;
};

const LABEL_PATTERN = "d MMM yyyy";

export const DateRangePicker = ({
  from,
  to,
  onChange,
  placeholder = "Pilih tanggal",
  className,
}: DateRangePickerProps) => {
  const [open, setOpen] = useState(false);

  const fromDate = toDate(from);
  const toDateValue = toDate(to);

  const selected: DateRange | undefined = fromDate
    ? { from: fromDate, to: toDateValue ?? undefined }
    : undefined;

  const hasValue = Boolean(fromDate || toDateValue);

  const label = fromDate
    ? toDateValue
      ? `${formatDate(fromDate, LABEL_PATTERN)} – ${formatDate(toDateValue, LABEL_PATTERN)}`
      : formatDate(fromDate, LABEL_PATTERN)
    : null;

  const handleSelect = (range: DateRange | undefined) => {
    onChange({
      from: toISODate(range?.from),
      to: toISODate(range?.to),
    });

    // Tutup hanya saat kedua ujung rentang sudah dipilih
    if (range?.from && range?.to) {
      setOpen(false);
    }
  };

  return (
    <div className={cn("relative", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              className={cn(
                "h-8 w-full justify-start gap-2 px-2.5 font-normal",
                hasValue && "pe-8",
                !label && "text-muted-foreground",
              )}
              aria-label="Filter rentang tanggal"
            >
              <HugeiconsIcon icon={Calendar03Icon} size={16} strokeWidth={2} />
              <span className="truncate text-sm">{label ?? placeholder}</span>
            </Button>
          }
        />
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={selected?.from}
            selected={selected}
            onSelect={handleSelect}
            numberOfMonths={2}
            locale={idLocale}
            disabled={{ after: new Date() }}
          />
        </PopoverContent>
      </Popover>

      {hasValue && (
        <button
          type="button"
          onClick={() => onChange({ from: undefined, to: undefined })}
          className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
          aria-label="Hapus rentang tanggal"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} />
        </button>
      )}
    </div>
  );
};
