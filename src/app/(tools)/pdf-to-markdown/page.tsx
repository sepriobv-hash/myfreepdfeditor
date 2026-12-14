import { createToolMetadata, ToolRoutePage } from "../toolRoute";
export const metadata = createToolMetadata("pdf-to-markdown");
export default function Page() { return <ToolRoutePage slug="pdf-to-markdown" />; }
