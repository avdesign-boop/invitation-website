import { authedRoute } from "@/server/lib/http";

export const PUT = authedRoute("wedding.updateEvent");
export const DELETE = authedRoute("wedding.deleteEvent");
