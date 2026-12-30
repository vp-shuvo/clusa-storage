"use client"

import { useCallback, useEffect, useState } from "react"
import { CircleAlertIcon } from "lucide-react"

import { Dropzone } from "@/components/dropzone"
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
import { toast } from "@/components/ui/toast"
import { UploadList } from "@/components/upload-list"
import { useUploads } from "@/hooks/use-uploads"
import { copyText } from "@/lib/clipboard"
import type { StoredFile } from "@/lib/files"

const shareUrl = (id: string) => `${window.location.origin}/f/${id}`

async function copyLink(id: string) {
  const url = shareUrl(id)
  try {
    await copyText(url)
    toast.add({ type: "success", title: "Link copied", description: url })
  } catch {
    // Show the link so it can be copied by hand.
    toast.add({ type: "info", title: "Copy this link", description: url })
  }
}

/** Copies the share links of several files, one per line. */
async function copyLinks(files: StoredFile[]) {
  try {
    await copyText(files.map((file) => shareUrl(file.id)).join("\n"))
    toast.add({
      type: "success",
      title: files.length === 1 ? "1 link copied" : `${files.length} links copied`,
    })
  } catch {
    toast.add({
      type: "error",
      title: "Could not copy the links",
      description: "Your browser blocked access to the clipboard.",
    })
  }
}

async function fetchFiles(): Promise<StoredFile[]> {
  const response = await fetch("/api/files")
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "Could not load files.")
  }
  return data.files
}

export function FileManager() {
  const [files, setFiles] = useState<StoredFile[]>()
  const [error, setError] = useState<string>()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  // Derived, so files that are gone never count as selected.
  const selected = files?.filter((file) => selectedIds.includes(file.id)) ?? []

  const refresh = useCallback(
    () =>
      fetchFiles().then(
        (loaded) => {
          setFiles(loaded)
          setError(undefined)
        },
        (reason: Error) => setError(reason.message)
      ),
    []
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  const onUploaded = useCallback(
    (id: string, file: File) => {
      toast.add({
        type: "success",
        title: "Upload complete",
        description: file.name,
        actionProps: { children: "Copy link", onClick: () => copyLink(id) },
      })
      void refresh()
    },
    [refresh]
  )

  const onRemoved = useCallback((ids: string[]) => {
    setFiles((all) => all?.filter((file) => !ids.includes(file.id)))
  }, [])

  const { uploads, add, remove, retry } = useUploads(onUploaded)

  return (
    <>
      <Dropzone onFiles={add} />
      <UploadList uploads={uploads} onRemove={remove} onRetry={retry} />
      <Card>
        <CardHeader>
          <CardTitle>Files</CardTitle>
          <CardDescription>
            Anyone with a link can download the file.
          </CardDescription>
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
              onCopyLinks={copyLinks}
              onRemoved={onRemoved}
            />
          )}
          {files ? (
            <FileList
              files={files}
              selectedIds={selectedIds}
              onSelect={setSelectedIds}
              onCopyLink={copyLink}
              onRemoved={onRemoved}
            />
          ) : (
            !error && <FileListSkeleton />
          )}
        </CardContent>
      </Card>
    </>
  )
}
