import { DownloadIcon, FolderOpenIcon, LinkIcon } from "lucide-react"

import { RemoveFileButton } from "@/components/remove-file-button"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import { formatBytes, type StoredFile } from "@/lib/files"

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})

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
  selectedIds,
  onSelect,
  onCopyLink,
  onRemoved,
}: {
  files: StoredFile[]
  selectedIds: string[]
  onSelect: (ids: string[]) => void
  onCopyLink: (id: string) => void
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
          <EmptyDescription>Uploaded files will show up here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ItemGroup className="gap-2">
      {files.map((file) => (
        <Item key={file.id} variant="outline" role="listitem">
          <ItemMedia variant="icon">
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
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="max-w-full">
              <span className="truncate" title={file.name}>
                {file.name}
              </span>
            </ItemTitle>
            <ItemDescription>
              {formatBytes(file.size)} ·{" "}
              {dateFormat.format(new Date(file.uploadedAt))}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              variant="outline"
              size="sm"
              aria-label={`Copy link to ${file.name}`}
              onClick={() => onCopyLink(file.id)}
            >
              <LinkIcon data-icon="inline-start" />
              <span className="hidden sm:inline">Copy link</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              aria-label={`Download ${file.name}`}
              render={<a href={`/f/${file.id}`} />}
            >
              <DownloadIcon data-icon="inline-start" />
              <span className="hidden sm:inline">Download</span>
            </Button>
            <RemoveFileButton file={file} onRemoved={onRemoved} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}
