"use client"

import { FilesCard } from "@/components/files-card"
import { fetchAllFiles, useFiles } from "@/hooks/use-files"

/** Lists every file in storage, whoever uploaded it. */
export function AllFiles() {
  const { files, error, onRemoved } = useFiles(fetchAllFiles)

  return (
    <FilesCard
      title="All files"
      description="Everything uploaded by anyone."
      emptyDescription="Uploaded files will show up here."
      files={files}
      error={error}
      onRemoved={onRemoved}
    />
  )
}
