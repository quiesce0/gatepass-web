import { DEFAULT_AVATAR_BACKGROUND_COLORS, DICEBEAR_BASE_URL } from "@/constants/avatar";
import type { AvatarOptions } from "@/types/components/avatar";

export const getAvatarUrl = ({
  seed,
  backgroundColor = DEFAULT_AVATAR_BACKGROUND_COLORS,
}: AvatarOptions): string => {
  const params = new URLSearchParams();

  params.set("tags", "animation");

  for (const color of backgroundColor) {
    params.append("backgroundColor", color.replace(/^#/, ""));
  }

  if (seed) {
    params.set("seed", seed);
  }

  return `${DICEBEAR_BASE_URL}?${params.toString()}`;
};
