"use client"

import { useState, type ReactElement, type ReactNode } from "react"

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

/** Asks before running `onConfirm`; stays open if it throws. */
export function ConfirmRemove({
  trigger,
  children,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  trigger: ReactElement
  children: ReactNode
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [removing, setRemoving] = useState(false)

  async function confirm() {
    setRemoving(true)
    try {
      await onConfirm()
      setOpen(false)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not remove",
        description: error instanceof Error ? error.message : undefined,
      })
    } finally {
      setRemoving(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger}>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={removing}>Cancel</AlertDialogCancel>
          <Button variant="destructive" disabled={removing} onClick={confirm}>
            {removing && <Spinner data-icon="inline-start" />}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
