export const site = {
  name: "EduVault",
  description:
    "Engineering notes, previous year question papers, important questions, and premium study materials for Indian university students.",
  defaultUniversity: "SPPU",
  supportEmail: "support@eduvault.in",
  siteUrl: import.meta.env.VITE_SITE_URL || "https://eduvault.example.com"
};

export const premiumPlans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "forever",
    features: ["Public notes", "Public question papers", "Saved notes", "Download history"]
  },
  {
    id: "semester",
    name: "Semester Premium",
    price: 299,
    period: "180 days",
    features: ["Premium notes", "Important questions", "Priority papers", "Ad-light experience"]
  },
  {
    id: "annual",
    name: "Annual Premium",
    price: 499,
    period: "365 days",
    features: ["All semester benefits", "Full-year access", "Featured materials", "Best value"]
  }
];

