"use client"

import { useState } from "react"
import { CircleAlertIcon } from "lucide-react"

import { FileList, FileListSkeleton } from "@/components/file-list"
import { FileToolbar } from "@/components/file-toolbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { StoredFile } from "@/lib/files"

/** A file list with selection and bulk actions. */
export function FilesCard({
  title,
  description,
  emptyDescription,
  files,
  error,
  onRemoved,
}: {
  title: string
  description: string
  emptyDescription: string
  files: StoredFile[] | undefined
  error: string | undefined
  onRemoved: (ids: string[]) => void
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  // Derived, so files that are gone never count as selected.
  const selected = files?.filter((file) => selectedIds.includes(file.id)) ?? []

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>Something went wrong</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {files && files.length > 0 && (
          <FileToolbar
            files={files}
            selected={selected}
            onSelect={setSelectedIds}
            onRemoved={onRemoved}
          />
        )}
        {files ? (
          <FileList
            files={files}
            emptyDescription={emptyDescription}
            selectedIds={selectedIds}
            onSelect={setSelectedIds}
            onRemoved={onRemoved}
          />
        ) : (
          !error && <FileListSkeleton />
        )}
      </CardContent>
    </Card>
  )
}
