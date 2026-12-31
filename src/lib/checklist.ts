import type { MissingInformationItem, QuestionCategory } from "./types";

export interface CoreChecklistRule {
  key: string;
  label: string;
  category: MissingInformationItem["category"];
  impact: MissingInformationItem["impact"];
  description: string;
  question: string;
  questionCategory: QuestionCategory;
  presencePatterns: RegExp[];
  // A topic is considered "resolved" only if a positive concrete detail exists,
  // not just a vague word like "ASAP" or "next month"
  vagueOnlyPatterns?: RegExp[];
}

export const CORE_SCOPE_CHECKLIST: CoreChecklistRule[] = [
  {
    key: "pages",
    label: "Required pages or screens",
    category: "pages",
    impact: "critical",
    description:
      "The exact list of pages, views, or app screens required at launch is not specified.",
    question: "Which specific pages or screens must be included in the initial launch?",
    questionCategory: "critical_blocker",
    presencePatterns: [
      /\b(home\s*page|about\s*page|contact\s*page|checkout\s*page|product\s*page|landing\s*page|dashboard|admin\s*panel|profile\s*page|cart\s*page|screens?:|pages?:)\b/i,
      /\b\d+\s*(pages|screens)\b/i,
      /\b(home|about|menu|catalog|booking|login|signup|settings)\s*(,|and|\/)\s*(home|about|menu|catalog|booking|login|signup|settings|contact|cart|checkout)\b/i,
    ],
  },
  {
    key: "deadline",
    label: "Exact deadline / launch date",
    category: "deadline",
    impact: "critical",
    description:
      "No firm calendar launch date or milestone schedule is stated.",
    question:
      "What exact target date do you need this delivered or launched, and are there interim milestones?",
    questionCategory: "timeline",
    presencePatterns: [
      /\b(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?|\d{4}-\d{2}-\d{2})\b/,
      /\b(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+\d{1,2}(?:st|nd|rd|th)?\b/i,
      /\bby\s+end\s+of\s+(q[1-4]|january|february|march|april|may|june|july|august|september|october|november|december)\b/i,
      /\bwithin\s+\d+\s+(weeks?|days?|months?)\b/i,
    ],
    vagueOnlyPatterns: [/\b(asap|soon|next month|next week|this month|urgent|quickly)\b/i],
  },
  {
    key: "budget",
    label: "Budget range",
    category: "budget",
    impact: "high",
    description:
      "No target budget, ceiling, or pricing constraint is mentioned.",
    question: "Do you have a target budget range or cap we should scope around?",
    questionCategory: "budget",
    presencePatterns: [
      /(\$|₹|€|£|usd|inr|eur|gbp)\s*\d[\d,]*/i,
      /\b\d[\d,]*\s*(usd|inr|rs\.?|dollars?|euros?|pounds?|k\b|lakh|lakhs)\b/i,
      /\bbudget\s*(is|of|:)\s*\$?\d/i,
    ],
  },
  {
    key: "content",
    label: "Content & asset ownership",
    category: "content",
    impact: "high",
    description:
      "It is unclear who will provide copy, product photos, logo, branding, and seed data.",
    question:
      "Who will provide the text copy, images, product catalog, and brand assets, and when will they be ready?",
    questionCategory: "content",
    presencePatterns: [
      /\b(we|i|client|our\s+team|our\s+marketing\s+lead|marketing\s+team|staff|owner)\s+(?:will\s+)?(?:provide|supply|send|share|have)\s+(?:all\s+)?(?:the\s+)?(?:product\s+)?(?:photos?|images?|copy|text|content|logo|brand(?:ing)?\s+(?:assets?|guidelines?)|descriptions?|menu|catalog)\b/i,
      /\b(will provide|i have photos|brand assets ready|copy is ready|logo is ready|we have content|content provided by|already have the logo)\b/i,
      /\b(developer writes|you write the copy|need copywriting|we supply)\b/i,
    ],
  },
  {
    key: "acceptance",
    label: "Definition of done / acceptance criteria",
    category: "acceptance",
    impact: "critical",
    description:
      "No objective acceptance criteria define when the project is complete and ready for sign-off.",
    question:
      "What specific outcomes or checks must pass for you to approve the final delivery as done?",
    questionCategory: "acceptance",
    presencePatterns: [
      /\b(definition of done|acceptance criteria|ready for sign[\s-]?off|done when|complete when|lighthouse score|uat|test pass|sign off after)\b/i,
    ],
  },
  {
    key: "audience",
    label: "Target users / audience",
    category: "audience",
    impact: "medium",
    description:
      "The primary user group, device mix, or role permissions are not explicitly described.",
    question:
      "Who are the primary target users, and will they mostly use mobile, desktop, or both?",
    questionCategory: "scope",
    presencePatterns: [
      /\b(students?|doctors?|patients?|customers?|parents?|teachers?|faculty|admins?|staff|drivers?|restaurants?|b2b|b2c|local shoppers?|small businesses?|enterprises?)\b/i,
    ],
  },
  {
    key: "technical",
    label: "Technical & integration requirements",
    category: "technical",
    impact: "high",
    description:
      "Preferred tech stack, hosting, payment gateway, authentication, or third-party integrations are unstated.",
    question:
      "Are there required tools, hosting platforms, payment providers (e.g., Razorpay/Stripe), or third-party integrations we must use?",
    questionCategory: "technical",
    presencePatterns: [
      /\b(stripe|razorpay|paypal|shopify|wordpress|next\.?js|react|flutter|react native|ios|android|firebase|supabase|aws|vercel|postgresql|mongodb|google maps|twilio|sendgrid|oauth|sso|rest api)\b/i,
    ],
  },
  {
    key: "responsibilities",
    label: "Client vs. developer responsibilities",
    category: "responsibilities",
    impact: "medium",
    description:
      "Domain purchase, hosting setup, maintenance, analytics, and QA ownership are not assigned.",
    question:
      "Will you handle domain, hosting, and third-party account setup, or should our team manage those?",
    questionCategory: "content",
    presencePatterns: [
      /\b(hosting|domain)\b.*\b(we own|i own|already have|you handle|team will handle|our side|client side)\b/i,
      /\b(ongoing maintenance|post[\s-]launch support|handover|training)\b/i,
    ],
  },
  {
    key: "constraints",
    label: "Dependencies & constraints",
    category: "constraints",
    impact: "medium",
    description:
      "External approvals, compliance rules, legacy systems, or operational constraints are not documented.",
    question:
      "Are there any regulatory, accessibility, browser, or external approval dependencies we need to plan around?",
    questionCategory: "technical",
    presencePatterns: [
      /\b(gdpr|hipaa|wcag|pci|compliance|accessible|accessibility|offline|multilingual|bilingual|tamil|hindi|spanish|legacy)\b/i,
    ],
  },
];

/**
 * Checks domain-specific missing details triggered by keywords in the message.
 */
export function detectContextualGaps(text: string): MissingInformationItem[] {
  const gaps: MissingInformationItem[] = [];
  const lower = text.toLowerCase();

  // E-commerce / Bakery / Ordering signals (unless payments explicitly excluded)
  const hasOrders = /\b(orders?|e[\s-]?commerce|shop|store|sell|cart|checkout|bakery|products?)\b/i.test(
    text
  );
  const mentionsDeliveryOrPickup = /\b(delivery|pickup|pick[\s-]?up|shipping|curbside|dine[\s-]?in)\b/i.test(
    text
  );
  const mentionsProductCount = /\b(\d+\s*(?:products?|items?|skus?|dishes?|menu items?)|catalog size|number of products)\b/i.test(
    text
  );
  const mentionsPayments = /\b(online\s+payments?|payments?|pay\s+online|checkout)\b/i.test(text);
  const negatedPayments =
    /\b(no|not|don't\s+need|do\s+not\s+need|without)\s+(?:online\s+)?payments?\b/i.test(text);
  const mentionsPaymentProvider = /\b(stripe|razorpay|paypal|square|paytm|upi|phonepe)\b/i.test(
    text
  );

  if (hasOrders && !mentionsDeliveryOrPickup) {
    gaps.push({
      id: "gap_fulfillment",
      key: "fulfillment",
      label: "Fulfillment method (delivery / pickup)",
      category: "features",
      description:
        "Ordering is mentioned, but it is unknown whether customers get delivery, store pickup, or shipping.",
      impact: "critical",
      resolved: false,
    });
  }

  if (hasOrders && !mentionsProductCount) {
    gaps.push({
      id: "gap_product_count",
      key: "product_count",
      label: "Product quantity & catalog structure",
      category: "content",
      description:
        "The number of products, categories, or variants (size, flavor, customization) is not stated.",
      impact: "high",
      resolved: false,
    });
  }

  if (mentionsPayments && !negatedPayments && !mentionsPaymentProvider) {
    gaps.push({
      id: "gap_payment_provider",
      key: "payment_provider",
      label: "Payment provider & methods",
      category: "technical",
      description:
        "Online payments are requested, but no provider (e.g., Razorpay, Stripe, UPI) or refund rule is specified.",
      impact: "critical",
      resolved: false,
    });
  }

  if (lower.includes("appointment") || lower.includes("booking")) {
    if (!/\b(cancellation|cancel\s+up\s+to|reschedul\w*|slot\s+duration|\d+[\s-]min(?:ute)?\s+slots?)\b/i.test(text)) {
      gaps.push({
        id: "gap_booking_rules",
        key: "booking_rules",
        label: "Cancellation, rescheduling & slot rules",
        category: "features",
        description:
          "Booking is requested, but cancellation policies, rescheduling rules, and slot durations are undefined.",
        impact: "high",
        resolved: false,
      });
    }
  }

  if (/\b(mobile app|ios|android|app)\b/i.test(text) && !/\b(ios|android|flutter|react native|cross[\s-]platform|web app)\b/i.test(text)) {
    gaps.push({
      id: "gap_platforms",
      key: "target_platforms",
      label: "Target platforms (iOS / Android / Web)",
      category: "technical",
      description:
        "An app is mentioned without clarifying iOS, Android, cross-platform, or web-app requirements.",
      impact: "critical",
      resolved: false,
    });
  }

  if (/\b(event|college|registration|ticket)\b/i.test(text) && !/\b(qr|badge|certificate|attendance|check[\s-]?in|roles?)\b/i.test(text)) {
    gaps.push({
      id: "gap_event_ops",
      key: "event_roles",
      label: "Event roles & check-in workflow",
      category: "features",
      description:
        "Participant vs. organizer permissions, capacity limits, and check-in rules are unstated.",
      impact: "high",
      resolved: false,
    });
  }

  return gaps;
}

/**
 * Evaluates the fixed core scope checklist against the raw request text.
 */
export function runCoreChecklist(text: string): MissingInformationItem[] {
  const missing: MissingInformationItem[] = [];

  for (const rule of CORE_SCOPE_CHECKLIST) {
    const matchedConcrete = rule.presencePatterns.some((pat) => pat.test(text));
    if (!matchedConcrete) {
      missing.push({
        id: `missing_${rule.key}`,
        key: rule.key,
        label: rule.label,
        category: rule.category,
        description: rule.description,
        impact: rule.impact,
        resolved: false,
      });
    }
  }

  // Merge contextual gaps without duplicating keys
  const existingKeys = new Set(missing.map((m) => m.key));
  for (const gap of detectContextualGaps(text)) {
    if (!existingKeys.has(gap.key)) {
      missing.push(gap);
      existingKeys.add(gap.key);
    }
  }

  return missing;
}
