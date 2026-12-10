export async function limitedJSON(
  request: Request,
  limit = 16000,
): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw Error("A JSON body is required.");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      throw Error("Request body exceeds 16 KB.");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
