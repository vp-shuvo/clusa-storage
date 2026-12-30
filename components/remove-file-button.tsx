"use client"

import { useState } from "react"
import { Trash2Icon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import type { StoredFile } from "@/lib/files"

export function RemoveFileButton({
  file,
  onRemoved,
}: {
  file: StoredFile
  onRemoved: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [removing, setRemoving] = useState(false)

  async function remove() {
    setRemoving(true)
    try {
      const response = await fetch(`/api/files/${file.id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error ?? "Could not remove the file.")
      }
      setOpen(false)
      toast.add({
        type: "success",
        title: "File removed",
        description: file.name,
      })
      onRemoved(file.id)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not remove file",
        description: error instanceof Error ? error.message : undefined,
      })
    } finally {
      setRemoving(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="destructive"
            size="icon-sm"
            aria-label={`Remove ${file.name}`}
          />
        }
      >
        <Trash2Icon />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this file?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            {file.name} will be deleted for everyone and its link will stop
            working. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={removing}>Cancel</AlertDialogCancel>
          <Button variant="destructive" disabled={removing} onClick={remove}>
            {removing && <Spinner data-icon="inline-start" />}
            Remove
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
