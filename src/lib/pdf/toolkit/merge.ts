import { parsePages, selectionError } from "./selection";

export type MergeInput = {
  id: number;
  file: File;
  selection: string;
  count?: number;
  error?: string;
};

async function readSource(file: File) {
  const { PDFDocument } = await import("pdf-lib");
  const source = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  if (!source.getPageCount()) throw new Error("Empty PDF");
  return source;
}

/** Do not retain parsed documents for the entire queue. */
export async function inspectInput(file: File) {
  try {
    return { count: (await readSource(file)).getPageCount() };
  } catch (error) {
    return { error: error instanceof Error && /encrypt|password/i.test(error.message)
      ? "Unlock password-protected PDFs before using this tool."
      : "The file could not be processed. Try a smaller or different file." };
  }
}

export function selectionStatus(input: MergeInput) {
  if (!input.count) return { count: 0, error: input.error };
  try {
    const count = input.selection.trim() ? parsePages(input.selection, input.count).length : input.count;
    return { count, error: undefined };
  } catch (error) {
    return { count: 0, error: selectionError(error) };
  }
}

export async function mergePdfs(inputs: MergeInput[], signal: AbortSignal, progress: (done: number) => void) {
  const { PDFDocument } = await import("pdf-lib");
  const output = await PDFDocument.create();

  for (const [index, input] of inputs.entries()) {
    signal.throwIfAborted();
    const source = await readSource(input.file);
    signal.throwIfAborted();
    const selected = parsePages(input.selection, source.getPageCount());
    for (const page of await output.copyPages(source, selected)) output.addPage(page);
    progress(index + 1);
  }
  signal.throwIfAborted();
  const bytes = await output.save({ useObjectStreams: true });
  signal.throwIfAborted();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
