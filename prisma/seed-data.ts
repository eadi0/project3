// Banners, coupons and Q&A for the Dukan demo store. The product catalogue lives in demo-catalog.ts.

export const questionTemplates = [
  { text: "Is this product covered under warranty?", answer: "Yes, it comes with the manufacturer's warranty mentioned in the specifications. Please keep your invoice safe." },
  { text: "Is Cash on Delivery available for this item?", answer: "Yes, Cash on Delivery is available for most PIN codes. You can check at checkout." },
  { text: "How long does delivery usually take?", answer: null },
];

export const banners = [
  { title: "All in one place", subtitle: "All in one place — no need to search anywhere else.", ctaText: "Start shopping", link: "/search", bgFrom: "#131921", bgTo: "#37475a", image: "🛍️" },
  { title: "Mega Electronics Sale", subtitle: "Up to 60% off on headphones, smartwatches, laptops and TVs", ctaText: "Shop electronics", link: "/category/electronics", bgFrom: "#1e3a8a", bgTo: "#3b82f6", image: "🎧" },
  { title: "Fashion Fest", subtitle: "Min. 50% off on men's and women's fashion — new styles every day", ctaText: "Explore women's fashion", link: "/category/womens-fashion", bgFrom: "#9d174d", bgTo: "#f472b6", image: "👗" },
  { title: "Fresh Groceries, Fast", subtitle: "Atta, rice, dal, oil and more. FREE delivery over ₹499", ctaText: "Shop grocery", link: "/category/grocery-gourmet", bgFrom: "#365314", bgTo: "#84cc16", image: "🛒" },
  { title: "Home Makeover Days", subtitle: "Sofas, beds, décor and appliances with free installation", ctaText: "Shop furniture", link: "/category/furniture-decor", bgFrom: "#7c2d12", bgTo: "#ea580c", image: "🛋️" },
];

export const coupons = [
  { code: "WELCOME10", description: "10% off your first order (up to ₹500)", type: "PERCENT" as const, value: 10, minOrder: 299, maxDiscount: 500 },
  { code: "FLAT200", description: "Flat ₹200 off on orders above ₹1,999", type: "FLAT" as const, value: 200, minOrder: 1999, maxDiscount: null },
  { code: "DUKAN25", description: "25% off up to ₹1,000 on orders above ₹2,999", type: "PERCENT" as const, value: 25, minOrder: 2999, maxDiscount: 1000 },
];
