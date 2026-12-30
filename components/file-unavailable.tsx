import { FileXIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

/** Shown on share pages when there is nothing to download. */
export function FileUnavailable({ failed }: { failed: boolean }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileXIcon />
        </EmptyMedia>
        <EmptyTitle>
          {failed ? "Could not load from storage" : "File not found"}
        </EmptyTitle>
        <EmptyDescription>
          {failed
            ? "Please try again in a moment."
            : "The link is wrong or the file was removed."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
