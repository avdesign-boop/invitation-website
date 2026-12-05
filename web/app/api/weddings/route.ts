import { authedRoute } from "@/server/lib/http";

export const GET = authedRoute("wedding.list");
export const POST = authedRoute("wedding.create");
