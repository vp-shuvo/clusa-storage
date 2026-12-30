import { LinkIcon } from "lucide-react"

import { DownloadFilesButton } from "@/components/download-files-button"
import { RemoveFilesButton } from "@/components/remove-files-button"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { StoredFile } from "@/lib/files"
import { copyShareLink } from "@/lib/share"

/** Bulk actions for the selected files, or for all files if none is selected. */
export function FileToolbar({
  files,
  selected,
  onSelect,
  onRemoved,
}: {
  files: StoredFile[]
  selected: StoredFile[]
  onSelect: (ids: string[]) => void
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
          onClick={() =>
            copyShareLink((none ? files : selected).map((file) => file.id))
          }
        >
          <LinkIcon data-icon="inline-start" />
          {none ? "Copy link to all" : "Copy link"}
        </Button>
        {!none && (
          <DownloadFilesButton
            ids={selected.map((file) => file.id)}
            aria-label="Download selected files"
          >
            <span className="hidden sm:inline">Download</span>
          </DownloadFilesButton>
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
