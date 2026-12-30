import { Suspense } from "react"
import type { Metadata } from "next"
import { connection } from "next/server"
import { DownloadIcon } from "lucide-react"

import { FileUnavailable } from "@/components/file-unavailable"
import { LocalDate } from "@/components/local-date"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatBytes } from "@/lib/files"
import { getFile } from "@/lib/s3"

export const metadata: Metadata = {
  title: "Shared file | Commercial Lending USA Storage",
}

/** Public share page: file details and a download button. */
export default function SharePage({ params }: PageProps<"/f/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <h1 className="text-center text-lg font-semibold tracking-tight">
        Commercial Lending USA Storage
      </h1>
      <Suspense fallback={<Skeleton className="h-56" />}>
        <SharedFile params={params} />
      </Suspense>
    </main>
  )
}

async function SharedFile({ params }: Pick<PageProps<"/f/[id]">, "params">) {
  // Storage is read per visit, never while prerendering.
  await connection()
  const { id } = await params
  const file = await getFile(id).catch((error: unknown) => {
    console.error(error)
    return "error" as const
  })

  if (!file || file === "error") {
    return <FileUnavailable failed={file === "error"} />
  }

  const extension = file.name.match(/[^.]\.([a-z0-9]{1,10})$/i)?.[1]
  const details = [
    { label: "Type", value: extension?.toUpperCase() ?? "File" },
    { label: "Size", value: formatBytes(file.size) },
    { label: "Uploaded", value: <LocalDate value={file.uploadedAt} /> },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="wrap-anywhere">{file.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-2 text-sm">
          {details.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          nativeButton={false}
          render={<a href={`/f/${file.id}/download`} />}
        >
          <DownloadIcon data-icon="inline-start" />
          Download
        </Button>
      </CardFooter>
    </Card>
  )
}
