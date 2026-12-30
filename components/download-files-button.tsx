"use client"

import type { ComponentProps } from "react"
import { DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

/** Starts one download per file; the browser may ask to allow several. */
function downloadFiles(ids: string[]) {
  for (const id of ids) {
    // A frame each, because a new navigation would cancel the previous one.
    const frame = document.createElement("iframe")
    frame.hidden = true
    frame.src = `/f/${id}/download`
    document.body.append(frame)
    setTimeout(() => frame.remove(), 60_000)
  }
}

export function DownloadFilesButton({
  ids,
  children,
  ...props
}: { ids: string[] } & ComponentProps<typeof Button>) {
  return (
    <Button
      variant="outline"
      size="sm"
      {...props}
      onClick={() => downloadFiles(ids)}
    >
      <DownloadIcon data-icon="inline-start" />
      {children}
    </Button>
  )
}
