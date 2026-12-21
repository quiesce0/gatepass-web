import { FilterRemoveIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type TableActionsProps = {
  hasFilter: boolean;
  isFetching: boolean;
  refreshLabel: string;
  onReset: () => void;
  onRefresh: () => void;
};

export const TableActions = ({
  hasFilter,
  isFetching,
  refreshLabel,
  onReset,
  onRefresh,
}: TableActionsProps) => (
  <>
    {hasFilter && (
      <Tooltip>
        <TooltipTrigger
          render={
            <Button variant="outline" size="icon" onClick={onReset} aria-label="Reset filter">
              <HugeiconsIcon icon={FilterRemoveIcon} strokeWidth={2} />
            </Button>
          }
        />
        <TooltipContent side="top">Reset filter</TooltipContent>
      </Tooltip>
    )}

    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label={refreshLabel}
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              strokeWidth={2}
              className={isFetching ? "animate-spin" : ""}
            />
          </Button>
        }
      />
      <TooltipContent side="top">Refresh data</TooltipContent>
    </Tooltip>
  </>
);
