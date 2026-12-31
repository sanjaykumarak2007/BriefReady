export interface TestRequestCase {
  id: string;
  label: string;
  text: string;
  expectVagueTerms?: string[];
  expectMissingKeys?: string[];
  expectNotMissingKeys?: string[];
  expectNegationGuard?: boolean;
  expectMinConfirmed?: number;
  expectNoPositivePayment?: boolean;
}

/**
 * 15 varied test requests covering the full QA matrix required for Round 2.
 */
export const TEST_REQUESTS: TestRequestCase[] = [
  {
    id: "01-fully-specified",
    label: "Fully specified request",
    text: "We need a bakery e-commerce website for local customers. Pages: Home, Menu, About, Contact, Cart, Checkout. Features: product catalog, place orders, online payments using Razorpay, delivery and pickup. We will provide all product photos, descriptions, and our logo. Budget is $4,000. Target launch is February 28, 2027. Acceptance criteria: end-to-end checkout tested on mobile and desktop. You will handle Vercel hosting setup. Must be WCAG AA compliant.",
    expectNotMissingKeys: ["budget", "deadline", "pages", "content", "acceptance", "technical", "audience"],
    expectMinConfirmed: 5,
  },
  {
    id: "02-extremely-vague",
    label: "Extremely vague request",
    text: "I need a nice modern website that looks professional and is easy to use. Make it fast and ASAP please.",
    expectVagueTerms: ["attractive", "modern", "professional", "easy to use", "fast", "ASAP"],
    expectMissingKeys: ["deadline", "budget", "pages", "content", "acceptance"],
  },
  {
    id: "03-missing-deadline",
    label: "Missing deadline",
    text: "Build an online store with product catalog, shopping cart, and Stripe online payments. Budget is $5,000. We will provide all product photos.",
    expectMissingKeys: ["deadline"],
    expectNotMissingKeys: ["budget", "technical", "content"],
  },
  {
    id: "04-missing-budget",
    label: "Missing budget",
    text: "Need a college event portal for students by March 15, 2027. Features: event registration and admin dashboard. We have content ready.",
    expectMissingKeys: ["budget", "acceptance"],
    expectNotMissingKeys: ["deadline", "audience"],
  },
  {
    id: "05-missing-content",
    label: "Missing content details",
    text: "Please build a portfolio website with Pages: Home, About, Contact. Include a contact form. Budget $2,500 by January 30, 2027.",
    expectMissingKeys: ["content", "acceptance"],
    expectNotMissingKeys: ["pages", "budget", "deadline"],
  },
  {
    id: "06-contradictory",
    label: "Contradictory requirements",
    text: "I need a simple e-commerce website with advanced analytics, custom automation, and live delivery tracking. Keep it affordable and launch ASAP.",
    expectVagueTerms: ["simple", "advanced", "affordable", "ASAP"],
    expectMissingKeys: ["budget", "deadline", "acceptance"],
  },
  {
    id: "07-negative-requirements",
    label: "Negative requirements (no payments)",
    text: "Need a bakery website where customers can view products. I do not need online payments. Without user login or accounts. Skip mobile app.",
    expectNegationGuard: true,
    expectNoPositivePayment: true,
  },
  {
    id: "08-ambiguous-timeline",
    label: "Ambiguous timeline",
    text: "We need a booking system for our clinic by next month, ideally soon. Send SMS reminders.",
    expectVagueTerms: ["next month", "soon"],
    expectMissingKeys: ["deadline", "booking_rules"],
  },
  {
    id: "09-subjective-design",
    label: "Subjective design requirements",
    text: "Create a modern, attractive, high quality, user-friendly, responsive business portfolio website with seamless navigation.",
    expectVagueTerms: ["modern", "attractive", "high quality", "user-friendly", "responsive", "seamless"],
  },
  {
    id: "10-mixed-requirements",
    label: "Mixed concrete and vague",
    text: "I need a simple e-commerce website for my bakery by next month. It should look modern and accept online payments. Customers should be able to view products and place orders.",
    expectVagueTerms: ["simple", "next month", "modern"],
    expectMissingKeys: ["fulfillment", "product_count", "payment_provider", "content", "acceptance"],
    expectMinConfirmed: 3,
  },
  {
    id: "11-very-short",
    label: "Very short valid input",
    text: "Need an app ASAP.",
    expectVagueTerms: ["ASAP"],
    expectMissingKeys: ["deadline", "budget", "pages", "content", "acceptance", "target_platforms"],
  },
  {
    id: "12-long-input",
    label: "Long detailed multi-paragraph message",
    text: `Hi team,\n\nWe run a growing regional bakery chain with three shops serving local shoppers every morning. We want a modern e-commerce website where customers can browse products, filter by allergens, and place orders for home delivery or store pickup.\n\nWe also need an admin dashboard for store staff to update stock and mark orders ready. Please include Razorpay for online payments and send email notifications for order confirmations.\n\nOur marketing lead will provide all product photos, descriptions, and branding guidelines before kickoff. We do not need a native mobile app right now and we do not need a loyalty points system.\n\nOur budget is ₹1,20,000 and we want to launch by April 10, 2027. Let us know what else you need from us to confirm acceptance criteria and hosting responsibilities.`,
    expectVagueTerms: ["modern"],
    expectNegationGuard: true,
    expectNotMissingKeys: ["budget", "deadline", "technical", "content", "audience"],
    expectMinConfirmed: 5,
  },
  {
    id: "13-client-reply-like",
    label: "Client reply with concrete answers",
    text: "We need both delivery and store pickup. Let's use Razorpay for payments. About 25 cakes and pastries, and we will provide all photos. Launch date is February 15, 2027.",
    expectNotMissingKeys: ["deadline", "technical"],
    expectMinConfirmed: 2,
  },
  {
    id: "14-multiple-features",
    label: "Multiple features in one sentence",
    text: "Build a scalable, secure food delivery platform with food menu, shopping cart, live delivery tracking, online payments, search and filter, push notifications, and an admin dashboard.",
    expectVagueTerms: ["scalable", "secure"],
    expectMinConfirmed: 5,
  },
  {
    id: "15-unclear-acceptance",
    label: "Missing/unclear acceptance criteria",
    text: "I want a high quality hospital appointment booking system for patients using React and PostgreSQL. Must launch within 6 weeks for $8,000.",
    expectVagueTerms: ["high quality"],
    expectMissingKeys: ["acceptance"],
    expectNotMissingKeys: ["budget", "deadline", "technical", "audience"],
  },
];
