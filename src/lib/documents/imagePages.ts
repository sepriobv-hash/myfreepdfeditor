import type { Job } from "../pdf/toolkit/core";
import { checkCancelled, fileBase } from "../pdf/toolkit/core";
import { imagesToPdf } from "../pdf/toolkit/pages";

// Preserve the aspect ratio. Reuse the normal review and export paths, including
// their page and byte limits. The label tool crops native pixels directly.
export async function imageDocument(files: File[], job: Job) {
  const out = await imagesToPdf(files, "fit", job);
  checkCancelled(job.signal);
  return new File(
    [out.blob],
    files.length === 1 ? fileBase(files[0].name) + ".pdf" : "images.pdf",
    { type: "application/pdf" },
  );
}
