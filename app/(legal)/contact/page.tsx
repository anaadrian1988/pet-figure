import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Contact · PetFigure" };

export default function ContactPage() {
  return (
    <>
      <h1>Contact</h1>
      <p>
        Questions about your figure, a problem with a payment, or a privacy request? Email us at{" "}
        <strong>{LEGAL.email}</strong>. If it&apos;s about a figure you made, include the link to its page. We usually reply
        within 2 working days.
      </p>

      <h2>Company details</h2>
      <ul>
        <li>{LEGAL.companyName}</li>
        <li>{LEGAL.address}</li>
        <li>Trade register no. {LEGAL.registrationNumber}</li>
        <li>Tax ID (CUI) {LEGAL.taxId}</li>
      </ul>
    </>
  );
}
