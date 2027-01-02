import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import { format, isValid, parseISO, startOfDay } from "date-fns";
import { id as indonesiaLocale } from "date-fns/locale";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type BaseDatePickerProps = {
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

type SingleDatePickerProps = BaseDatePickerProps & {
  mode?: "single";
  value: string;
  onChange: (value: string) => void;
  minDate?: Date;
  invalid?: boolean;
};

type RangeDatePickerProps = BaseDatePickerProps & {
  mode: "range";
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
  maxDate?: Date;
  numberOfMonths?: number;
  invalid?: boolean;
};

export type DatePickerProps = SingleDatePickerProps | RangeDatePickerProps;

const SINGLE_DATE_FORMAT = "d MMMM yyyy";
const RANGE_DATE_FORMAT = "d MMM yyyy";
const ISO_DATE_FORMAT = "yyyy-MM-dd";

const parseDate = (value?: string): Date | undefined => {
  if (!value) return undefined;

  const date = parseISO(value);

  return isValid(date) ? date : undefined;
};

const formatDateLabel = (date: Date | undefined, pattern: string, fallback: string) => {
  return date ? format(date, pattern, { locale: indonesiaLocale }) : fallback;
};

const toDateString = (date: Date) => format(date, ISO_DATE_FORMAT);

export const DatePicker = (props: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState<Date>();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    setDraftFrom(undefined);
  };

  if (props.mode === "range") {
    const {
      id,
      from,
      to,
      onChange,
      placeholder = "Pilih rentang tanggal",
      disabled = false,
      invalid = false,
      className,
      maxDate = new Date(),
      numberOfMonths = 2,
    } = props;

    const fromDate = parseDate(from);
    const toDate = parseDate(to);

    const selected: DateRange | undefined =
      fromDate || toDate ? { from: fromDate, to: toDate } : undefined;

    const hasValue = Boolean(from || to);

    const label = hasValue
      ? `${formatDateLabel(fromDate, RANGE_DATE_FORMAT, "...")} – ${formatDateLabel(
        toDate,
        RANGE_DATE_FORMAT,
        "...",
      )}`
      : placeholder;

    const handleSelect = (_range: DateRange | undefined, day: Date) => {
      if (!draftFrom) {
        setDraftFrom(day);
        return;
      }

      const [start, end] = day < draftFrom ? [day, draftFrom] : [draftFrom, day];

      onChange({ from: toDateString(start), to: toDateString(end) });
      handleOpenChange(false);
    };

    const handleClear = () => {
      setDraftFrom(undefined);
      onChange({ from: undefined, to: undefined });
    };

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              aria-invalid={invalid}
              className={cn(
                "h-8.5 w-full justify-between gap-2 px-3 font-normal",
                !hasValue && "text-muted-foreground",
                invalid && "border-destructive",
                className,
              )}
            />
          }
        >
          <span className="flex min-w-0 items-center gap-2 truncate">
            <HugeiconsIcon icon={Calendar03Icon} size={16} className="shrink-0" />
            <span className="truncate">{label}</span>
          </span>

          {hasValue && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Hapus rentang tanggal"
              className="shrink-0 rounded-sm opacity-60 transition-opacity hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  handleClear();
                }
              }}
            >
              <HugeiconsIcon icon={Cancel01Icon} size={14} />
            </span>
          )}
        </PopoverTrigger>

        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="range"
            selected={draftFrom ? { from: draftFrom, to: undefined } : selected}
            onSelect={handleSelect}
            numberOfMonths={numberOfMonths}
            disabled={{ after: startOfDay(maxDate) }}
            defaultMonth={fromDate ?? toDate ?? maxDate}
            locale={indonesiaLocale}
          />
        </PopoverContent>
      </Popover>
    );
  }

  const {
    id,
    value,
    onChange,
    minDate,
    placeholder = "Pilih tanggal",
    disabled = false,
    invalid = false,
    className,
  } = props;

  const selectedDate = parseDate(value);

  const handleSelect = (date: Date | undefined) => {
    if (!date) return;

    onChange(toDateString(date));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid}
            className={cn(
              "h-8.5 w-full justify-between gap-2 px-3 font-normal",
              !selectedDate && "text-muted-foreground",
              invalid && "border-destructive",
              className,
            )}
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <HugeiconsIcon icon={Calendar03Icon} size={16} className="shrink-0" />
          <span className="truncate">
            {formatDateLabel(selectedDate, SINGLE_DATE_FORMAT, placeholder)}
          </span>
        </span>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          disabled={minDate ? { before: startOfDay(minDate) } : undefined}
          defaultMonth={selectedDate ?? minDate}
          locale={indonesiaLocale}
        />
      </PopoverContent>
    </Popover>
  );
};
