import { Trash2Icon } from "lucide-react"

import { ConfirmRemove } from "@/components/confirm-remove"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import type { StoredFile } from "@/lib/files"

export function RemoveFileButton({
  file,
  onRemoved,
}: {
  file: StoredFile
  onRemoved: (ids: string[]) => void
}) {
  async function remove() {
    const response = await fetch(`/api/files/${file.id}`, { method: "DELETE" })
    if (!response.ok) {
      const data = await response.json().catch(() => null)
      throw new Error(data?.error ?? "Could not remove the file.")
    }
    toast.add({
      type: "success",
      title: "File removed",
      description: file.name,
    })
    onRemoved([file.id])
  }

  return (
    <ConfirmRemove
      trigger={
        <Button
          variant="destructive"
          size="icon-sm"
          aria-label={`Remove ${file.name}`}
        />
      }
      title="Remove this file?"
      description={`${file.name} will be deleted for everyone and its link will stop working. This can't be undone.`}
      confirmLabel="Remove"
      onConfirm={remove}
    >
      <Trash2Icon />
    </ConfirmRemove>
  )
}
