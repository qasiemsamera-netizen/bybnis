import { handleVisitorsApi } from "./lib/visitors-api.mjs";

function apiPathFromRequest(url) {
  const pathname = url.pathname;
  const fnPrefix = "/.netlify/functions/visitors";
  if (pathname.startsWith(fnPrefix)) {
    const rest = pathname.slice(fnPrefix.length);
    return `/api/visitors${rest}`;
  }
  if (pathname.startsWith("/api/visitors")) return pathname;
  return "/api/visitors";
}

export default async (request) => {
  return handleVisitorsApi(request, apiPathFromRequest(new URL(request.url)));
};