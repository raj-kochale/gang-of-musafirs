import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Important information about GangOfMusafirs website content and travel details.",
  robots: { index: true, follow: true },
};

export default function DisclaimerPage() {
  return (
    <LegalPage
      title="Disclaimer"
      intro="Please read these notes alongside the trip details and booking terms for the experience you select."
    >
      <h2>Travel information</h2>
      <p>
        Website content is provided for general information and trip planning. Prices, schedules, availability, local conditions, entry requirements, and activity details can change. Confirm the current details with us before making travel arrangements that depend on them.
      </p>

      <h2>Images and descriptions</h2>
      <p>
        Photos and illustrations may be representative of a destination or experience and may not depict the exact accommodation, activity, or conditions for your dates. We use images and other materials we believe we are permitted to display. If you believe material on this website infringes your rights, contact us at <a href="mailto:gangofmusafirs@gmail.com">gangofmusafirs@gmail.com</a> with the relevant page and details so we can review it.
      </p>

      <h2>External links and services</h2>
      <p>
        Links to third-party websites are provided for convenience. GangOfMusafirs does not control their content, availability, or privacy practices. Review their terms before using them. Payment services are governed by the relevant provider’s terms.
      </p>

      <h2>Contact</h2>
      <p>
        For questions about this disclaimer or a specific trip, email <a href="mailto:gangofmusafirs@gmail.com">gangofmusafirs@gmail.com</a> or call <a href="tel:+919423889556">+91 94238 89556</a>.
      </p>
    </LegalPage>
  );
}
