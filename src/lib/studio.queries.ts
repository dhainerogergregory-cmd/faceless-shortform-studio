import { queryOptions } from "@tanstack/react-query";
import { getStudioFn, listConversationsFn, getStudioAdminFn } from "./studio.functions";
export const conversationsQuery = queryOptions({
  queryKey: ["studio-conversations"],
  queryFn: () => listConversationsFn(),
});
export const studioQuery = (conversationId: string) =>
  queryOptions({
    queryKey: ["studio", conversationId],
    queryFn: () => getStudioFn({ data: { conversationId } }),
  });
export const studioAdminQuery = queryOptions({
  queryKey: ["studio-admin"],
  queryFn: () => getStudioAdminFn(),
});
