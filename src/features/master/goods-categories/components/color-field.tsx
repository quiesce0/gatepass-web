import { ColorPicker } from "cromia";
import { cn } from "cn";
import { GOODS_CATEGORY_PRESET_COLORS } from "../constants";
import type { ColorFieldProps } from "../types";

const thumbClass =
  "size-4 -translate-x-1/2 rounded-full border-2 border-white shadow-sm ring-1 ring-black/25 select-none touch-none";

export const ColorField = ({ value, onChange, disabled }: ColorFieldProps) => (
  <ColorPicker.Root
    color={value}
    onColorChange={onChange}
    disabled={disabled}
    className="flex flex-col gap-3 select-none"
  >
    <ColorPicker.Area className="relative h-36 w-full cursor-crosshair overflow-hidden rounded-lg select-none touch-none">
      <ColorPicker.AreaBackground className="absolute inset-0" />
      <ColorPicker.AreaThumb className={cn(thumbClass, "-translate-y-1/2")} />
    </ColorPicker.Area>

    <ColorPicker.ChannelSlider
      channel="hue"
      className="relative h-3 w-full cursor-pointer select-none touch-none"
    >
      <ColorPicker.ChannelSliderTrack className="absolute inset-0 rounded-full" />
      <ColorPicker.ChannelSliderThumb className={cn(thumbClass, "top-1/2 -translate-y-1/2")} />
    </ColorPicker.ChannelSlider>

    <div className="flex items-center gap-3">
      <span
        className="size-9 shrink-0 rounded-md border"
        style={{ backgroundColor: value }}
        aria-hidden
      />

      <ColorPicker.Input
        channel="hex"
        aria-label="Kode warna hex"
        className="h-9 w-full select-text rounded-md border bg-transparent px-3 text-sm uppercase tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      />
    </div>

    <ColorPicker.SwatchGroup className="flex flex-wrap gap-2">
      {GOODS_CATEGORY_PRESET_COLORS.map((preset) => (
        <ColorPicker.Swatch
          key={preset}
          value={preset}
          selected={value.toLowerCase() === preset.toLowerCase()}
          onSelect={onChange}
          aria-label={`Warna ${preset}`}
          style={{ backgroundColor: preset }}
          className="size-6 select-none rounded-full border border-foreground/10 ring-offset-2 ring-offset-background data-selected:ring-2 data-selected:ring-foreground"
        />
      ))}
    </ColorPicker.SwatchGroup>
  </ColorPicker.Root>
);
