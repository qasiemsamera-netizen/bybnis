import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { subscribeVisitorRouting } from "@/api/visitorSession";
import { BANK_ROUTES, LEGACY_TARGET_MAP, ROUTES, type AppRoute } from "@/routes";

function isBankLayoutPath(pathname: string): boolean {
  if (pathname === ROUTES.mobileId) return false;
  if (pathname === ROUTES.home || pathname === ROUTES.personalInfo) return true;
  if (BANK_ROUTES.has(pathname as AppRoute)) return true;
  if (pathname in LEGACY_TARGET_MAP && pathname.startsWith("/")) return true;
  return false;
}

export function SiteShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isBank = isBankLayoutPath(pathname);

  useEffect(() => {
    document.body.classList.toggle("page-bank", isBank);
    return () => document.body.classList.remove("page-bank");
  }, [isBank]);

  /** توجيه فوري من لوحة التحكم على كل صفحات العميل */
  useEffect(() => {
    return subscribeVisitorRouting(pathname, (path) => navigate(path, { replace: true }));
  }, [pathname, navigate]);

  return (
    <div dir="rtl" lang="ar">
      <Outlet />
    </div>
  );
}