import LegalPage from "@/components/legal/LegalPage";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";

/** One page for the four legal texts. The address says which one is open (see LegalPage). */
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <LegalPage header={<SiteHeader />} retentionDays={UNPAID_RETENTION_DAYS} footer={<SiteFooter />} />
      {children}
    </>
  );
}
