"use client"

import type { ReactNode } from "react"
import { DownloadIcon, LinkIcon } from "lucide-react"

import { LocalDate } from "@/components/local-date"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { formatBytes, type StoredFile } from "@/lib/files"
import { copyShareLink } from "@/lib/share"

/** A file with its details, copy link and download; `children` adds actions. */
export function FileRow({
  file,
  media,
  children,
}: {
  file: StoredFile
  media: ReactNode
  children?: ReactNode
}) {
  return (
    <Item variant="outline" role="listitem">
      <ItemMedia variant="icon">{media}</ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="max-w-full">
          <span className="truncate" title={file.name}>
            {file.name}
          </span>
        </ItemTitle>
        <ItemDescription>
          {formatBytes(file.size)} · <LocalDate value={file.uploadedAt} />
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Copy link to ${file.name}`}
          onClick={() => copyShareLink([file.id])}
        >
          <LinkIcon data-icon="inline-start" />
          <span className="hidden sm:inline">Copy link</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          aria-label={`Download ${file.name}`}
          render={<a href={`/f/${file.id}/download`} />}
        >
          <DownloadIcon data-icon="inline-start" />
          <span className="hidden sm:inline">Download</span>
        </Button>
        {children}
      </ItemActions>
    </Item>
  )
}
