import { S3ConfigError, deleteFile } from "@/lib/s3"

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
    let message = "Could not remove the file."
    if (error instanceof S3ConfigError) message = error.message
    else if (error instanceof Error && error.name === "AccessDenied") {
      message = "The AWS key is not allowed to delete files (s3:DeleteObject)."
    }
    return Response.json({ error: message }, { status: 500 })
  }
}
