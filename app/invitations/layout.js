import { InvitationPageBreadcrumb } from '@/components/PageBreadcrumb';

export default function InvitationsLayout({ children }) {
  return (
    <>
      <InvitationPageBreadcrumb />
      {children}
    </>
  );
}
