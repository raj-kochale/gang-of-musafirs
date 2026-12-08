import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How GangOfMusafirs collects, uses, and protects personal information.",
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information GangOfMusafirs collects when you browse, contact us, sign in, or book a trip, and how we use it."
    >
      <p>
        GangOfMusafirs (“we”, “us”, or “our”) respects your privacy. We collect and use personal information to respond to trip requests, provide travel and booking services, operate your account, process payments, and improve this website. We do not sell personal information.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>Contact and inquiry details you provide, such as your name, email address, phone number, destination, travel date, number of travelers, budget, and message.</li>
        <li>Booking details, including traveler names, selected trip, travel date, contact details, special requests, booking status, and payment/order references.</li>
        <li>Account information used for one-time-code or Google sign-in, such as your email address, name, and profile image when provided by Google.</li>
        <li>Basic device and usage information that may be collected by our hosting, security, and analytics services.</li>
      </ul>
      <p>
        Payments are handled by Razorpay. We receive payment status and transaction references to confirm a booking; we do not ask you to send card or bank credentials to us by email or chat.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>To respond to inquiries and help plan trips.</li>
        <li>To create and manage bookings, verify payments, and send booking or service updates.</li>
        <li>To provide account sign-in and protect the website from misuse.</li>
        <li>To maintain records, resolve disputes, meet legal obligations, and improve our services.</li>
      </ul>

      <h2>When information is shared</h2>
      <p>
        We may share the minimum information needed with service providers that help us operate the website and deliver a trip, such as hosting and database providers, Google sign-in, Razorpay, and email or analytics providers when those services are configured. These providers process information for their service functions under their own terms and privacy policies. We may also disclose information when required by law or to address fraud, safety, or a legal claim. We do not sell your information or share it for unrelated third-party marketing.
      </p>

      <h2>Cookies and similar technologies</h2>
      <p>
        Sign-in and security features may use cookies to keep your session working. This website also stores your theme preference in your browser. If Google Analytics is enabled, it may use cookies or similar technologies to measure website usage. You can manage or clear cookies and local storage through your browser settings; blocking essential cookies may affect sign-in and other site features.
      </p>

      <h2>Retention and security</h2>
      <p>
        We keep information for as long as reasonably needed to provide the requested service, maintain business records, resolve issues, and meet applicable legal requirements. We use access controls and technical safeguards appropriate to the services we operate, but no website or method of electronic storage can be guaranteed completely secure.
      </p>

      <h2>Your choices and requests</h2>
      <p>
        You may contact us to ask about, correct, or request deletion of personal information you provided, subject to records we need to retain for a booking, security, or legal reasons. You can also opt out of browser cookies through your browser settings. We will review and respond to privacy requests using the contact details below.
      </p>

      <h2>Third-party websites</h2>
      <p>
        Our website may link to third-party services, including payment, social media, and travel providers. Their privacy practices are governed by their own policies; please review those policies before providing information to them.
      </p>

      <h2>Updates and contact</h2>
      <p>
        We may update this policy as our services or practices change. The latest revision date appears at the top of this page. For privacy questions or a grievance, contact GangOfMusafirs at <a href="mailto:gangofmusafirs@gmail.com">gangofmusafirs@gmail.com</a> or call <a href="tel:+919423889556">+91 94238 89556</a>.
      </p>
    </LegalPage>
  );
}
