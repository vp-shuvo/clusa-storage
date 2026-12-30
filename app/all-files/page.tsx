import type { Metadata } from "next"

import { AllFiles } from "@/components/all-files"

export const metadata: Metadata = {
  title: "All files | Commercial Lending USA Storage",
  // Open to anyone who knows the address, but kept out of search engines.
  robots: { index: false },
}

export default function AllFilesPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Commercial Lending USA Storage
      </h1>
      <AllFiles />
    </main>
  )
}
