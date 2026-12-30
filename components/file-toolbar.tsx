import { DownloadIcon, LinkIcon } from "lucide-react"

import { RemoveFilesButton } from "@/components/remove-files-button"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { StoredFile } from "@/lib/files"

/** Starts one download per file; the browser may ask to allow several. */
function downloadFiles(files: StoredFile[]) {
  for (const file of files) {
    // A frame each, because a new navigation would cancel the previous one.
    const frame = document.createElement("iframe")
    frame.hidden = true
    frame.src = `/f/${file.id}`
    document.body.append(frame)
    setTimeout(() => frame.remove(), 60_000)
  }
}

/** Bulk actions for the selected files, or for all files if none is selected. */
export function FileToolbar({
  files,
  selected,
  onSelect,
  onCopyLinks,
  onRemoved,
}: {
  files: StoredFile[]
  selected: StoredFile[]
  onSelect: (ids: string[]) => void
  onCopyLinks: (files: StoredFile[]) => void
  onRemoved: (ids: string[]) => void
}) {
  const none = selected.length === 0
  const all = selected.length === files.length

  return (
    <div className="flex items-center justify-between gap-2 pl-3">
      <Label>
        <Checkbox
          checked={all}
          indeterminate={!none && !all}
          onCheckedChange={(checked) =>
            onSelect(checked ? files.map((file) => file.id) : [])
          }
        />
        {none ? "Select all" : `${selected.length} selected`}
      </Label>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onCopyLinks(none ? files : selected)}
        >
          <LinkIcon data-icon="inline-start" />
          {none ? "Copy all links" : "Copy links"}
        </Button>
        {!none && (
          <Button
            variant="outline"
            size="sm"
            aria-label="Download selected files"
            onClick={() => downloadFiles(selected)}
          >
            <DownloadIcon data-icon="inline-start" />
            <span className="hidden sm:inline">Download</span>
          </Button>
        )}
        <RemoveFilesButton
          files={none ? files : selected}
          all={none || all}
          onRemoved={onRemoved}
        />
      </div>
    </div>
  )
}
