import { FolderOpenIcon } from "lucide-react"

import { FileRow } from "@/components/file-row"
import { RemoveFileButton } from "@/components/remove-file-button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { ItemGroup } from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import type { StoredFile } from "@/lib/files"

export function FileListSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-label="Loading files">
      {[0, 1, 2].map((row) => (
        <Skeleton key={row} className="h-16" />
      ))}
    </div>
  )
}

export function FileList({
  files,
  emptyDescription,
  selectedIds,
  onSelect,
  onRemoved,
}: {
  files: StoredFile[]
  emptyDescription: string
  selectedIds: string[]
  onSelect: (ids: string[]) => void
  onRemoved: (ids: string[]) => void
}) {
  if (!files.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderOpenIcon />
          </EmptyMedia>
          <EmptyTitle>No files yet</EmptyTitle>
          <EmptyDescription>{emptyDescription}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ItemGroup className="gap-2">
      {files.map((file) => (
        <FileRow
          key={file.id}
          file={file}
          media={
            <Checkbox
              aria-label={`Select ${file.name}`}
              checked={selectedIds.includes(file.id)}
              onCheckedChange={(checked) =>
                onSelect(
                  checked
                    ? [...selectedIds, file.id]
                    : selectedIds.filter((id) => id !== file.id)
                )
              }
            />
          }
        >
          <RemoveFileButton file={file} onRemoved={onRemoved} />
        </FileRow>
      ))}
    </ItemGroup>
  )
}
