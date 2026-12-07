import type { PageItem } from "@/types/components/pagination";

const range = (start: number, end: number): number[] =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

export const getPageItems = (current: number, last: number, siblingCount = 1): PageItem[] => {
  const totalSlots = siblingCount * 2 + 5;

  if (last <= totalSlots) return range(1, last);

  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, last);

  const showLeftEllipsis = leftSibling > 3;
  const showRightEllipsis = rightSibling < last - 2;

  const edgeCount = 3 + siblingCount * 2;

  if (!showLeftEllipsis && showRightEllipsis) {
    return [...range(1, edgeCount), "ellipsis-end", last];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    return [1, "ellipsis-start", ...range(last - edgeCount + 1, last)];
  }

  return [1, "ellipsis-start", ...range(leftSibling, rightSibling), "ellipsis-end", last];
};
