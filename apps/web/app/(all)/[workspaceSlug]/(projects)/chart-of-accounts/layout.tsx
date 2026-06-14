import { Outlet } from "react-router";
import { AppHeader } from "@/components/core/app-header";
import { ContentWrapper } from "@/components/core/content-wrapper";

export default function ChartOfAccountsLayout() {
  return (
    <>
      <AppHeader />
      <ContentWrapper>
        <Outlet />
      </ContentWrapper>
    </>
  );
}
