"use client"

import { useCallback } from "react"

import { Dropzone } from "@/components/dropzone"
import { FilesCard } from "@/components/files-card"
import { toast } from "@/components/ui/toast"
import { UploadList } from "@/components/upload-list"
import { fetchFilesById, useFiles } from "@/hooks/use-files"
import { useUploads } from "@/hooks/use-uploads"
import { addMyFileId, getMyFileIds, removeMyFileIds } from "@/lib/my-files"
import { copyShareLink } from "@/lib/share"

async function fetchMyFiles() {
  const ids = getMyFileIds()
  // Throws when loading fails, so a failed request never forgets any file.
  const files = await fetchFilesById(ids)

  // Forget files that were deleted elsewhere, such as on /all-files.
  const found = new Set(files.map((file) => file.id))
  const missing = ids.filter((id) => !found.has(id))
  if (missing.length) removeMyFileIds(missing)

  return files
}

/** Uploads files and lists the ones uploaded from this browser. */
export function FileManager() {
  const { files, error, refresh, onRemoved } = useFiles(fetchMyFiles)

  const onUploaded = useCallback(
    (id: string, file: File) => {
      addMyFileId(id)
      toast.add({
        type: "success",
        title: "Upload complete",
        description: file.name,
        actionProps: {
          children: "Copy link",
          onClick: () => copyShareLink([id]),
        },
      })
      void refresh()
    },
    [refresh]
  )

  const { uploads, add, remove, retry } = useUploads(onUploaded)

  return (
    <>
      <Dropzone onFiles={add} />
      <UploadList uploads={uploads} onRemove={remove} onRetry={retry} />
      <FilesCard
        title="Your files"
        description="Uploaded from this browser. Anyone with a link can download them."
        emptyDescription="Files you upload from this browser will show up here."
        files={files}
        error={error}
        onRemoved={onRemoved}
      />
    </>
  )
}
