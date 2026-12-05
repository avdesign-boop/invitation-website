import { register } from "@/server/lib/call";
import { inviteUrl } from "./urls";

declare module "@/server/lib/call" {
  interface Operations {
    "entry.inviteUrl": { input: { slug: string; token: string }; output: { url: string } };
  }
}

register("entry.inviteUrl", async ({ slug, token }) => ({ url: inviteUrl(slug, token) }));
