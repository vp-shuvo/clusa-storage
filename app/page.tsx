import { FileManager } from "@/components/file-manager"

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Commercial Lending USA Storage</h1>
      <FileManager />
    </main>
  )
}
