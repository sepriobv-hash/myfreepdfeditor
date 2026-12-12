import { toolReference } from "@/lib/toolReference";

export const dynamic = "force-static";

export function GET() {
  return toolReference(false);
}
