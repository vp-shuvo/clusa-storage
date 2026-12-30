"use client"

import { useSyncExternalStore } from "react"

const format = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})
const subscribe = () => () => {}

/** Shows a date in the visitor's time zone, which the server doesn't know. */
export function LocalDate({ value }: { value: string }) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  return (
    <time dateTime={value}>
      {inBrowser ? format.format(new Date(value)) : "…"}
    </time>
  )
}
