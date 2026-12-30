import { deleteErrorMessage, deleteFile } from "@/lib/s3"

/** Permanently removes a file; its share link stops working. */
export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/files/[id]">
) {
  const { id } = await ctx.params

  try {
    // Removing a file that is already gone counts as success.
    await deleteFile(id)
    return new Response(null, { status: 204 })
  } catch (error) {
    console.error(error)
    return Response.json({ error: deleteErrorMessage(error) }, { status: 500 })
  }
}
