import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms for using GangOfMusafirs and booking a trip with us.",
  robots: { index: true, follow: true },
};

export default function TermsAndConditionsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro="These terms apply when you use the GangOfMusafirs website, send us a trip inquiry, or book a travel experience with us."
    >
      <p>
        By using this website or booking a trip, you agree to these terms and the trip-specific details shown during booking or in your confirmation. If you do not agree, please do not use the booking services. “GangOfMusafirs”, “we”, and “us” refer to the travel service operating this website.
      </p>

      <h2>Website information</h2>
      <p>
        We work to keep trip descriptions, images, itineraries, prices, and availability useful and current. Details may change before a booking is confirmed. The package details and price shown at checkout and in your booking confirmation govern your booking. Website images may be illustrative and may not show the exact accommodation, vehicle, activity, or seasonal conditions.
      </p>

      <h2>Booking and payment</h2>
      <ul>
        <li>Provide accurate contact, traveler, and travel-date information when making an inquiry or booking.</li>
        <li>A booking is confirmed only after the required payment has been successfully received and confirmation has been issued.</li>
        <li>Payments are processed through Razorpay or another payment provider displayed at checkout. Their payment terms also apply.</li>
        <li>Unless the package page or confirmation says otherwise, a confirmed booking is for the named travelers and cannot be exchanged or transferred. Cancellation and refund eligibility is governed by the terms shown for that trip and applicable law. Contact us promptly if you need to change or cancel a booking.</li>
      </ul>

      <h2>Traveler responsibilities and safety</h2>
      <ul>
        <li>Follow reasonable safety instructions from the trip organizer, guides, transport providers, accommodation, and campsite staff.</li>
        <li>Carry valid government-issued identification and any permits or documents required for the trip.</li>
        <li>Narcotics, banned substances, weapons, fireworks, and toxic or otherwise unlawful items are prohibited during trips and at campsites.</li>
        <li>Respect other travelers, local communities, accommodation rules, property, and the environment. We may remove a traveler for serious misconduct or a safety risk, subject to applicable law and the trip’s stated cancellation terms.</li>
        <li>Only registered travelers may use campsite facilities unless the organizer has approved a guest in advance. Amenities such as hot water may depend on location and availability.</li>
        <li>Travelers are responsible for their personal belongings. Damage to property caused by a traveler may be charged at the reasonable repair or replacement cost.</li>
      </ul>

      <h2>Itinerary changes and delays</h2>
      <p>
        Weather, road or transport conditions, safety concerns, local restrictions, natural events, and other circumstances outside reasonable control can delay or change a trip. The organizer may adjust the itinerary when reasonably needed for safety or to keep the trip operating. We will share material updates as soon as reasonably practical. Any refunds or alternatives are handled under the applicable trip terms and law.
      </p>

      <h2>Third-party services</h2>
      <p>
        A trip may include services supplied by independent transport operators, accommodation providers, activity operators, or payment providers. Their own terms may apply to those services. We will identify material third-party arrangements in the trip information or booking confirmation where applicable.
      </p>

      <h2>Website use and intellectual property</h2>
      <p>
        Website text, branding, and other materials belong to GangOfMusafirs or their respective owners. Do not copy, misuse, disrupt, or attempt unauthorized access to the website or its data. You may use the website for personal trip planning and booking purposes.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms from time to time; the latest revision date appears at the top of this page. Changes apply prospectively and do not remove rights attached to an already confirmed booking. For booking or terms questions, email <a href="mailto:gangofmusafirs@gmail.com">gangofmusafirs@gmail.com</a> or call <a href="tel:+919423889556">+91 94238 89556</a>.
      </p>
    </LegalPage>
  );
}
