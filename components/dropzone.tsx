"use client"

import { useEffect, useRef, useState } from "react"
import { UploadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { toast } from "@/components/ui/toast"
import { MAX_FILE_SIZE, formatBytes } from "@/lib/files"
import { cn } from "@/lib/utils"

function droppedFiles(data: DataTransfer) {
  const items = Array.from(data.items).filter((item) => item.kind === "file")
  const files = items
    .filter((item) => !item.webkitGetAsEntry()?.isDirectory)
    .map((item) => item.getAsFile())
    .filter((file) => file !== null)
  if (files.length < items.length) {
    toast.add({
      type: "warning",
      title: "Folders can't be uploaded",
      description: "Zip the folder first, or drop the files inside it.",
    })
  }
  return files
}

export function Dropzone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  // Files can be dropped anywhere on the page, not only on the box.
  useEffect(() => {
    let depth = 0
    const hasFiles = (event: DragEvent) =>
      event.dataTransfer?.types.includes("Files") ?? false

    const onEnter = (event: DragEvent) => {
      if (!hasFiles(event)) return
      depth++
      setDragging(true)
    }
    const onLeave = (event: DragEvent) => {
      if (!hasFiles(event)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragging(false)
    }
    const onOver = (event: DragEvent) => {
      if (hasFiles(event)) event.preventDefault()
    }
    const onDrop = (event: DragEvent) => {
      if (!event.dataTransfer || !hasFiles(event)) return
      event.preventDefault()
      depth = 0
      setDragging(false)
      const files = droppedFiles(event.dataTransfer)
      if (files.length) onFiles(files)
    }

    window.addEventListener("dragenter", onEnter)
    window.addEventListener("dragleave", onLeave)
    window.addEventListener("dragover", onOver)
    window.addEventListener("drop", onDrop)
    return () => {
      window.removeEventListener("dragenter", onEnter)
      window.removeEventListener("dragleave", onLeave)
      window.removeEventListener("dragover", onOver)
      window.removeEventListener("drop", onDrop)
    }
  }, [onFiles])

  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        aria-label="Choose files to upload"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          // Lets the same file be picked again.
          event.target.value = ""
          if (files.length) onFiles(files)
        }}
      />
      <Empty
        data-dragging={dragging}
        className={cn(
          "min-h-64 cursor-pointer border-2 transition-colors hover:bg-muted/50",
          dragging && "border-primary bg-muted"
        )}
        onClick={() => input.current?.click()}
      >
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UploadIcon />
          </EmptyMedia>
          <EmptyTitle>
            {dragging ? "Drop to upload" : "Drag and drop files here"}
          </EmptyTitle>
          <EmptyDescription>
            Up to {formatBytes(MAX_FILE_SIZE)} per file. Everything you upload
            is public.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          {/* The click bubbles to the box, which opens the file picker. */}
          <Button type="button">Choose files</Button>
        </EmptyContent>
      </Empty>
    </>
  )
}
