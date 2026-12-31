export interface SampleRequest {
  id: string;
  title: string;
  domain: string;
  ambiguity: "High" | "Medium" | "Low";
  summary: string;
  requestText: string;
  sampleReply: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "bakery-ecommerce",
    title: "Bakery E-Commerce Website",
    domain: "E-Commerce",
    ambiguity: "High",
    summary: "Classic Round 1 demo case with vague design, timeline, and missing fulfillment details.",
    requestText:
      "I need a simple e-commerce website for my bakery by next month. It should look modern and accept online payments. Customers should be able to view products and place orders.",
    sampleReply:
      "We need both delivery and store pickup. Around 25 cakes and pastries to start, and we will provide all product photos and descriptions. Let's use Razorpay for payments. Target launch date is February 15, 2027. Pages: Home, Menu, About, Contact, Cart, Checkout.",
  },
  {
    id: "college-event-portal",
    title: "College Event Management Portal",
    domain: "Education",
    ambiguity: "High",
    summary: "Ambiguous portal scope with subjective terms and unstated organizer permissions.",
    requestText:
      "We want a fast, user-friendly college event management portal ASAP. Students should browse events and complete event registration. Organizers need an admin dashboard to manage events. It should be scalable and secure, and please keep it affordable.",
    sampleReply:
      "It is for about 1,500 engineering students and 20 club organizers. We need student login with college email, QR code check-in at the venue, and no online payments since all events are free. Deadline is March 10, 2027. Budget is ₹45,000.",
  },
  {
    id: "food-delivery-app",
    title: "Mobile Food Delivery Application",
    domain: "Mobile App",
    ambiguity: "Medium",
    summary: "Feature-rich request with missing platform targets, map integrations, and acceptance criteria.",
    requestText:
      "Looking to build an attractive mobile food delivery application with a food menu, shopping cart, live delivery tracking, and online payments. It should be easy to use and high quality. We also need push notifications for order status. We do not need a loyalty program right now.",
    sampleReply:
      "Please build for both iOS and Android using Flutter. We need Stripe for payments and Google Maps for delivery tracking. Initial launch covers 12 local restaurants, and we have a brand kit and logo ready. Budget is $12,000. Acceptance criteria: tested end-to-end order flow on iOS and Android.",
  },
  {
    id: "hospital-appointment",
    title: "Hospital Appointment Booking System",
    domain: "Healthcare",
    ambiguity: "Medium",
    summary: "Sensitive domain missing compliance standards, cancellation rules, and integration specs.",
    requestText:
      "Our clinic needs a professional and secure appointment booking system where patients can search and filter doctors and book appointments online. Send SMS reminders before visits. Needs to launch soon. We do not need online payments since patients pay at the clinic reception.",
    sampleReply:
      "Patients can book 30-minute slots and cancel up to 4 hours in advance. Please send SMS reminders 24 hours before appointments via Twilio. Doctors need a simple schedule view. Target launch is within 6 weeks, and we will handle domain and hosting.",
  },
  {
    id: "business-portfolio",
    title: "Business Portfolio Website",
    domain: "Marketing",
    ambiguity: "Low",
    summary: "Better-scoped request with explicit pages, deadline, budget, and content ownership.",
    requestText:
      "We need a business portfolio website for our architecture firm with Pages: Home, About, Case Studies, Contact. Include a contact form and showcase our past work with high-resolution galleries. We will provide all project photos, copy, and our brand logo. Target launch is January 30, 2027, budget is $3,500. It should look modern and responsive.",
    sampleReply:
      "By modern we mean minimal editorial layouts similar to https://www.herzogdemeuron.com. Acceptance criteria: Lighthouse score 90+ on desktop and mobile, contact form delivers to hello@studio-example.com, and you will handle Vercel deployment.",
  },
  {
    id: "negation-edge-case",
    title: "Simple Store (With Explicit Exclusions)",
    domain: "Edge Case",
    ambiguity: "High",
    summary: "Tests negation handling — explicitly excludes payments, login, and mobile apps.",
    requestText:
      "Need a simple catalog website for my plant nursery by next month. Customers should browse products and submit an inquiry form. I do not need online payments, without user login or accounts, and skip building a mobile app. Just make it clean and easy to use.",
    sampleReply:
      "About 40 plant varieties with categories (indoor, outdoor, succulents). I will send photos on WhatsApp. Final launch date is February 20, 2027.",
  },
];
