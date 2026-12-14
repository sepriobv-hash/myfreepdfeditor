export const imageAccept =
  "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp";
export const documentAccept = "application/pdf,.pdf," + imageAccept;
export function isScreenshot(file: File) {
  return (
    /^image\/(png|jpeg|webp)$/i.test(file.type) ||
    ((!file.type || file.type === "application/octet-stream") &&
      /\.(png|jpe?g|webp)$/i.test(file.name))
  );
}
export function isPdf(file: File) {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}
export async function readBitmap(file: File) {
  if (!isScreenshot(file)) throw new Error("IMAGE");
  if (file.size > 100 * 1024 * 1024) throw new Error("LIMIT");
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const tag = (i: number, n: number) =>
    String.fromCharCode(...head.slice(i, i + n));
  if (
    !(
      (head[0] === 137 && tag(1, 3) === "PNG") ||
      (head[0] === 255 && head[1] === 216 && head[2] === 255) ||
      (tag(0, 4) === "RIFF" && tag(8, 4) === "WEBP")
    )
  )
    throw new Error("IMAGE");
  const bitmap = await createImageBitmap(file);
  if (
    !bitmap.width ||
    !bitmap.height ||
    bitmap.width * bitmap.height > 40_000_000 ||
    Math.max(bitmap.width, bitmap.height) >
      50 * Math.min(bitmap.width, bitmap.height)
  ) {
    bitmap.close();
    throw new Error("LIMIT");
  }
  return bitmap;
}
