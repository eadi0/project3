// Sample catalogue for Dukan. Prices are in whole rupees.
export type SeedProduct = {
  title: string;
  brand: string;
  price: number;
  mrp: number;
  stock: number;
  emoji: string;
  bullets: string[];
  specs: Record<string, string>;
  description?: string;
  colors?: string[];
  sizes?: string[];
  featured?: boolean;
  deal?: boolean;
};

export type SeedCategory = {
  name: string;
  slug: string;
  icon: string;
  color: string;
  description: string;
  products: SeedProduct[];
};

export const categories: SeedCategory[] = [
  {
    name: "Electronics",
    slug: "electronics",
    icon: "🎧",
    color: "#1e3a8a",
    description: "Headphones, laptops, smartwatches, cameras and more.",
    products: [
      { title: "SoundWave Pro Wireless Noise Cancelling Headphones with 40-Hour Battery", brand: "SoundWave", price: 4999, mrp: 9999, stock: 42, emoji: "🎧", featured: true, deal: true, colors: ["Black", "Silver", "Midnight Blue"], bullets: ["Active noise cancellation blocks up to 35 dB of ambient sound", "40 hours of playback on a single charge; 10-minute quick charge gives 5 hours", "Bluetooth 5.3 with multipoint pairing for two devices", "Soft memory-foam ear cushions for all-day comfort"], specs: { "Connectivity": "Bluetooth 5.3, 3.5 mm AUX", "Battery Life": "40 hours", "Weight": "250 g", "Warranty": "1 year" } },
      { title: "Boltz Buds Air True Wireless Earbuds with ENC Mic", brand: "Boltz", price: 1299, mrp: 3999, stock: 120, emoji: "🎵", deal: true, colors: ["Black", "White"], bullets: ["13 mm drivers deliver deep bass", "Environmental noise cancellation for clear calls", "IPX5 sweat and water resistance", "Up to 30 hours total playtime with case"], specs: { "Driver Size": "13 mm", "Playtime": "30 hours", "Water Resistance": "IPX5", "Warranty": "1 year" } },
      { title: "Nimbus 14 Thin & Light Laptop (Intel Core i5, 16GB RAM, 512GB SSD)", brand: "Nimbus", price: 54990, mrp: 72990, stock: 15, emoji: "💻", featured: true, bullets: ["14-inch Full HD IPS anti-glare display", "13th Gen Intel Core i5 processor", "16 GB DDR4 RAM and 512 GB NVMe SSD", "Backlit keyboard and fingerprint reader", "Weighs just 1.4 kg"], specs: { "Processor": "Intel Core i5-1335U", "RAM": "16 GB", "Storage": "512 GB SSD", "Display": "14 inch FHD", "OS": "Windows 11 Home" } },
      { title: "Pulse Fit 2 Smartwatch with AMOLED Display and SpO2 Monitor", brand: "Pulse", price: 2499, mrp: 6999, stock: 64, emoji: "⌚", deal: true, colors: ["Black", "Rose Gold", "Olive"], bullets: ["1.43-inch AMOLED always-on display", "Heart rate, SpO2 and sleep tracking", "100+ sports modes", "Bluetooth calling with built-in mic and speaker"], specs: { "Display": "1.43 inch AMOLED", "Battery": "Up to 7 days", "Water Resistance": "IP68", "Warranty": "1 year" } },
      { title: "ClearShot 24MP Mirrorless Camera with 15-45mm Lens", brand: "ClearShot", price: 48990, mrp: 56990, stock: 6, emoji: "📷", bullets: ["24.2 MP APS-C sensor", "4K video recording at 30 fps", "Fast hybrid autofocus with eye detection", "Flip-up touchscreen for vlogging"], specs: { "Sensor": "24.2 MP APS-C", "Video": "4K 30fps", "Lens": "15-45 mm", "Weight": "387 g" } },
      { title: "Boltz Stone 20W Portable Bluetooth Speaker", brand: "Boltz", price: 1799, mrp: 4490, stock: 3, emoji: "🔊", colors: ["Black", "Blue", "Red"], bullets: ["20 W stereo sound with punchy bass", "IPX7 waterproof — ready for the pool", "12-hour playback", "TWS pairing to connect two speakers"], specs: { "Output": "20 W", "Battery": "12 hours", "Water Resistance": "IPX7", "Warranty": "1 year" } },
      { title: "PowerUp 20000mAh Fast Charging Power Bank", brand: "PowerUp", price: 1499, mrp: 2999, stock: 88, emoji: "🔋", bullets: ["20000 mAh high-density lithium polymer cells", "22.5 W fast charging output", "Charges three devices at once", "Multi-layer protection against overheating"], specs: { "Capacity": "20000 mAh", "Output": "22.5 W", "Ports": "2× USB-A, 1× USB-C", "Weight": "420 g" } },
    ],
  },
  {
    name: "Mobiles",
    slug: "mobiles",
    icon: "📱",
    color: "#0f766e",
    description: "Smartphones, chargers, cases and mobile accessories.",
    products: [
      { title: "Orbit X5 5G Smartphone (8GB RAM, 128GB Storage)", brand: "Orbit", price: 18999, mrp: 24999, stock: 50, emoji: "📱", featured: true, deal: true, colors: ["Cosmic Black", "Ocean Blue", "Frost White"], sizes: ["8GB + 128GB", "8GB + 256GB"], bullets: ["6.6-inch 120 Hz FHD+ AMOLED display", "50 MP AI triple camera with OIS", "5000 mAh battery with 44 W fast charging", "Octa-core 5G processor"], specs: { "Display": "6.6 inch AMOLED, 120 Hz", "Camera": "50 MP + 8 MP + 2 MP", "Battery": "5000 mAh", "OS": "Android 15" } },
      { title: "Orbit Neo 12 (6GB RAM, 128GB) — Budget 5G Phone", brand: "Orbit", price: 11499, mrp: 14999, stock: 75, emoji: "📲", colors: ["Mint Green", "Graphite"], bullets: ["6.72-inch 90 Hz display", "6000 mAh long-lasting battery", "Dual 5G SIM support", "Side-mounted fingerprint sensor"], specs: { "Display": "6.72 inch LCD, 90 Hz", "Battery": "6000 mAh", "RAM": "6 GB", "Storage": "128 GB" } },
      { title: "Zenith Ultra 5G (12GB RAM, 256GB) Flagship Smartphone", brand: "Zenith", price: 64999, mrp: 79999, stock: 12, emoji: "📱", featured: true, colors: ["Titan Grey", "Sapphire"], bullets: ["6.8-inch QHD+ LTPO AMOLED display", "200 MP pro-grade camera with 10× zoom", "Flagship processor with vapour chamber cooling", "IP68 dust and water resistance"], specs: { "Display": "6.8 inch QHD+ LTPO", "Camera": "200 MP main", "RAM": "12 GB", "Storage": "256 GB" } },
      { title: "PowerUp 65W GaN USB-C Fast Charger", brand: "PowerUp", price: 1999, mrp: 3499, stock: 140, emoji: "🔌", bullets: ["65 W output charges laptops, tablets and phones", "Compact GaN technology — 40% smaller", "Two USB-C ports and one USB-A port", "BIS certified"], specs: { "Output": "65 W", "Ports": "2× USB-C, 1× USB-A", "Technology": "GaN", "Warranty": "6 months" } },
      { title: "ArmorEdge Shockproof Back Cover for Orbit X5", brand: "ArmorEdge", price: 299, mrp: 999, stock: 300, emoji: "🛡️", colors: ["Clear", "Matte Black"], bullets: ["Military-grade drop protection", "Raised edges protect camera and screen", "Slim, anti-yellowing design", "Precise cut-outs for ports"], specs: { "Material": "TPU + Polycarbonate", "Compatible With": "Orbit X5 5G", "Weight": "35 g" } },
      { title: "Boltz Magnetic Wireless Charging Pad 15W", brand: "Boltz", price: 899, mrp: 1999, stock: 0, emoji: "⚡", bullets: ["15 W fast wireless charging", "Magnetic alignment for perfect placement", "Works through cases up to 5 mm", "LED charging indicator"], specs: { "Output": "15 W", "Input": "USB-C", "Compatibility": "Qi-enabled phones" } },
    ],
  },
  {
    name: "Fashion",
    slug: "fashion",
    icon: "👕",
    color: "#9d174d",
    description: "Clothing, footwear, watches and accessories for everyone.",
    products: [
      { title: "Urban Thread Men's Cotton Slim Fit Casual Shirt", brand: "Urban Thread", price: 599, mrp: 1499, stock: 200, emoji: "👔", deal: true, colors: ["Navy", "White", "Olive"], sizes: ["S", "M", "L", "XL", "XXL"], bullets: ["100% breathable cotton", "Slim fit with spread collar", "Machine washable", "Perfect for office and casual wear"], specs: { "Material": "100% Cotton", "Fit": "Slim", "Sleeve": "Full sleeve", "Care": "Machine wash" } },
      { title: "Desi Weaves Women's Rayon Printed Kurta", brand: "Desi Weaves", price: 649, mrp: 1799, stock: 150, emoji: "👗", featured: true, colors: ["Mustard", "Teal", "Maroon"], sizes: ["XS", "S", "M", "L", "XL"], bullets: ["Soft and flowy rayon fabric", "Straight-cut, calf-length design", "Elegant block print with round neck", "Ideal for daily and festive wear"], specs: { "Material": "Rayon", "Length": "Calf length", "Neck": "Round", "Care": "Hand wash" } },
      { title: "StrideMax Men's Running Shoes — Lightweight Mesh", brand: "StrideMax", price: 1499, mrp: 3999, stock: 90, emoji: "👟", deal: true, colors: ["Black/Red", "Grey/Blue"], sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"], bullets: ["Breathable knitted mesh upper", "Cushioned EVA midsole for comfort", "Anti-skid rubber outsole", "Weighs only 240 g per shoe"], specs: { "Upper": "Mesh", "Sole": "Rubber", "Closure": "Lace-up", "Weight": "240 g" } },
      { title: "Urban Thread Unisex Oversized Graphic T-Shirt", brand: "Urban Thread", price: 399, mrp: 999, stock: 250, emoji: "👕", colors: ["Black", "Beige", "Lavender"], sizes: ["S", "M", "L", "XL"], bullets: ["Heavyweight 220 GSM cotton", "Drop-shoulder oversized fit", "Fade-resistant print", "Pre-shrunk fabric"], specs: { "Material": "Cotton", "GSM": "220", "Fit": "Oversized" } },
      { title: "Timekeep Classic Analog Watch for Men with Leather Strap", brand: "Timekeep", price: 1299, mrp: 2995, stock: 40, emoji: "⌚", bullets: ["Minimalist dial with date window", "Genuine leather strap", "Japanese quartz movement", "30 m water resistance"], specs: { "Movement": "Quartz", "Strap": "Leather", "Dial Size": "42 mm", "Warranty": "2 years" } },
      { title: "Carryall Women's Vegan Leather Tote Handbag", brand: "Carryall", price: 899, mrp: 2499, stock: 2, emoji: "👜", colors: ["Tan", "Black"], bullets: ["Spacious main compartment fits a 13-inch laptop", "Premium vegan leather", "Inner zip pocket and phone sleeve", "Sturdy double handles"], specs: { "Material": "PU Leather", "Dimensions": "38 × 30 × 13 cm", "Closure": "Zip" } },
      { title: "Denim Co. Men's Stretch Slim Jeans", brand: "Denim Co.", price: 999, mrp: 2299, stock: 110, emoji: "👖", sizes: ["30", "32", "34", "36"], colors: ["Dark Blue", "Light Wash"], bullets: ["2% elastane for all-day stretch", "Mid-rise slim fit", "Five-pocket styling", "Fade-resistant wash"], specs: { "Material": "98% Cotton, 2% Elastane", "Fit": "Slim", "Rise": "Mid" } },
    ],
  },
  {
    name: "Home & Kitchen",
    slug: "home-kitchen",
    icon: "🏠",
    color: "#b45309",
    description: "Cookware, appliances, furnishing and home décor.",
    products: [
      { title: "ChefMate 750W Mixer Grinder with 3 Stainless Steel Jars", brand: "ChefMate", price: 2799, mrp: 4999, stock: 35, emoji: "🥣", featured: true, deal: true, bullets: ["Powerful 750 W copper motor", "Three leak-proof jars for wet and dry grinding", "Overload protection", "2-year warranty on motor"], specs: { "Power": "750 W", "Jars": "3", "Speed Settings": "3 + pulse", "Warranty": "2 years" } },
      { title: "ChefMate Non-Stick Cookware Set (3 Pieces, Induction Base)", brand: "ChefMate", price: 1499, mrp: 3290, stock: 60, emoji: "🍳", bullets: ["Includes fry pan, kadhai with lid and tawa", "PFOA-free 3-layer non-stick coating", "Works on gas and induction", "Cool-touch handles"], specs: { "Pieces": "3", "Material": "Aluminium", "Induction Compatible": "Yes" } },
      { title: "AquaPure RO+UV Water Purifier, 7 Litre", brand: "AquaPure", price: 8999, mrp: 15999, stock: 18, emoji: "💧", bullets: ["RO + UV + UF + TDS control purification", "7-litre storage tank", "Suitable for borewell, tanker and municipal water", "Free installation"], specs: { "Capacity": "7 L", "Technology": "RO+UV+UF", "Warranty": "1 year" } },
      { title: "CozyNest Cotton Double Bedsheet with 2 Pillow Covers", brand: "CozyNest", price: 699, mrp: 1599, stock: 140, emoji: "🛏️", colors: ["Floral Blue", "Geometric Grey"], bullets: ["210 TC pure cotton", "Fits double beds up to 8 inches thick", "Colourfast and soft after every wash", "Includes two pillow covers"], specs: { "Material": "Cotton", "Thread Count": "210", "Size": "90 × 100 inches" } },
      { title: "BrewDay Electric Kettle 1.8L Stainless Steel", brand: "BrewDay", price: 749, mrp: 1495, stock: 95, emoji: "🫖", deal: true, bullets: ["Boils 1.8 litres in under 5 minutes", "Auto shut-off and boil-dry protection", "360° cordless base", "Food-grade stainless steel"], specs: { "Capacity": "1.8 L", "Power": "1500 W", "Material": "Stainless Steel" } },
      { title: "Luma Smart LED Table Lamp with Touch Dimmer", brand: "Luma", price: 1199, mrp: 2499, stock: 4, emoji: "💡", bullets: ["3 colour temperatures and stepless dimming", "Eye-care flicker-free light", "Built-in USB charging port", "Foldable, space-saving design"], specs: { "Power": "10 W", "Modes": "3", "Charging": "USB" } },
      { title: "StoreSmart Airtight Kitchen Container Set (Pack of 6)", brand: "StoreSmart", price: 549, mrp: 1199, stock: 180, emoji: "🫙", bullets: ["BPA-free transparent containers", "Airtight silicone-sealed lids", "Stackable to save space", "Ideal for dals, spices and snacks"], specs: { "Pieces": "6", "Capacity": "500 ml – 1.5 L", "Material": "PET" } },
    ],
  },
  {
    name: "Books",
    slug: "books",
    icon: "📚",
    color: "#4338ca",
    description: "Bestsellers, fiction, non-fiction, exam prep and children's books.",
    products: [
      { title: "The Quiet Habit: Small Changes That Build a Calmer Life (Paperback)", brand: "Lotus Press", price: 299, mrp: 499, stock: 300, emoji: "📘", featured: true, bullets: ["A practical guide to building mindful daily routines", "Short chapters with simple exercises", "Over 1 lakh copies sold", "Paperback, 248 pages"], specs: { "Author": "Meera Iyer", "Pages": "248", "Language": "English", "Binding": "Paperback" } },
      { title: "Monsoon Letters — A Novel (Paperback)", brand: "Banyan Books", price: 349, mrp: 599, stock: 120, emoji: "📕", bullets: ["A sweeping family saga set in coastal Kerala", "Shortlisted for a national fiction prize", "Book-club discussion guide included", "Paperback, 412 pages"], specs: { "Author": "Arjun Menon", "Pages": "412", "Language": "English", "Binding": "Paperback" } },
      { title: "Complete Guide to Quantitative Aptitude for Competitive Exams", brand: "Pinnacle Learning", price: 449, mrp: 795, stock: 200, emoji: "📗", deal: true, bullets: ["3000+ solved questions with shortcuts", "Covers SSC, Banking, CAT and placement tests", "Previous years' papers included", "Paperback, 860 pages"], specs: { "Author": "R. K. Sharma", "Pages": "860", "Language": "English", "Edition": "2026" } },
      { title: "Stars & Stories: Bedtime Tales for Kids (Hardcover, Illustrated)", brand: "Little Owl", price: 399, mrp: 650, stock: 85, emoji: "📖", bullets: ["30 short bedtime stories with morals", "Full-colour illustrations on every page", "Ideal for ages 3–8", "Sturdy hardcover binding"], specs: { "Author": "Anita Desai Rao", "Pages": "160", "Age Range": "3–8 years", "Binding": "Hardcover" } },
      { title: "Code Craft: Learn Programming with Python (Paperback)", brand: "Pinnacle Learning", price: 549, mrp: 899, stock: 70, emoji: "💻", bullets: ["Beginner-friendly introduction to Python 3", "Hands-on projects in every chapter", "Covers data structures, files and web basics", "Paperback, 520 pages"], specs: { "Author": "Vikram Nair", "Pages": "520", "Language": "English", "Binding": "Paperback" } },
      { title: "Money Matters: Personal Finance for Young Indians", brand: "Lotus Press", price: 279, mrp: 450, stock: 160, emoji: "💰", bullets: ["Budgeting, saving and investing explained simply", "Understand SIPs, PPF, insurance and taxes", "Real-life case studies", "Paperback, 220 pages"], specs: { "Author": "Kavya Shah", "Pages": "220", "Language": "English", "Binding": "Paperback" } },
    ],
  },
  {
    name: "Beauty",
    slug: "beauty",
    icon: "💄",
    color: "#be185d",
    description: "Skincare, makeup, haircare and fragrances.",
    products: [
      { title: "GlowLeaf Vitamin C Face Serum 30ml for Radiant Skin", brand: "GlowLeaf", price: 449, mrp: 799, stock: 210, emoji: "🧴", featured: true, deal: true, bullets: ["10% Vitamin C with hyaluronic acid", "Reduces dark spots and dullness", "Lightweight, non-sticky formula", "Dermatologically tested, suitable for all skin types"], specs: { "Volume": "30 ml", "Skin Type": "All", "Key Ingredient": "Vitamin C", "Cruelty Free": "Yes" } },
      { title: "GlowLeaf SPF 50 PA++++ Matte Sunscreen 50g", brand: "GlowLeaf", price: 349, mrp: 549, stock: 180, emoji: "☀️", bullets: ["Broad-spectrum UVA/UVB protection", "No white cast, matte finish", "Water and sweat resistant", "Fragrance-free"], specs: { "SPF": "50", "Volume": "50 g", "Finish": "Matte" } },
      { title: "Velvet Hue Long-Stay Matte Liquid Lipstick", brand: "Velvet Hue", price: 299, mrp: 599, stock: 140, emoji: "💄", colors: ["Ruby Red", "Nude Pink", "Berry Wine", "Coral"], bullets: ["Up to 16 hours of transfer-proof wear", "Enriched with Vitamin E", "Highly pigmented in one swipe", "Lightweight and non-drying"], specs: { "Finish": "Matte", "Volume": "5 ml", "Long Lasting": "16 hours" } },
      { title: "RootRich Onion & Bhringraj Hair Oil 200ml", brand: "RootRich", price: 249, mrp: 449, stock: 230, emoji: "🌿", bullets: ["Reduces hair fall and strengthens roots", "Blend of 14 natural oils", "Non-sticky, light fragrance", "No mineral oil or silicones"], specs: { "Volume": "200 ml", "Hair Type": "All", "Key Ingredient": "Red Onion" } },
      { title: "Aura Eau de Parfum for Women 100ml", brand: "Aura", price: 1299, mrp: 2499, stock: 5, emoji: "🌸", bullets: ["Floral-fruity fragrance with jasmine and peach", "Long-lasting up to 8 hours", "Elegant glass bottle — great for gifting", "Made in India"], specs: { "Volume": "100 ml", "Type": "Eau de Parfum", "Fragrance Family": "Floral" } },
      { title: "Trimline Cordless Beard Trimmer with 20 Length Settings", brand: "Trimline", price: 999, mrp: 1995, stock: 66, emoji: "🪒", bullets: ["Self-sharpening stainless steel blades", "20 length settings from 0.5 mm to 10 mm", "90 minutes of cordless runtime", "USB-C fast charging"], specs: { "Runtime": "90 minutes", "Settings": "20", "Charging": "USB-C", "Warranty": "2 years" } },
    ],
  },
  {
    name: "Sports",
    slug: "sports",
    icon: "🏏",
    color: "#15803d",
    description: "Fitness equipment, sportswear and outdoor gear.",
    products: [
      { title: "FlexCore Anti-Slip Yoga Mat 6mm with Carry Strap", brand: "FlexCore", price: 599, mrp: 1499, stock: 130, emoji: "🧘", featured: true, deal: true, colors: ["Purple", "Teal", "Black"], bullets: ["6 mm thick high-density TPE foam", "Double-sided anti-slip texture", "Lightweight and easy to roll", "Free carry strap included"], specs: { "Thickness": "6 mm", "Material": "TPE", "Dimensions": "183 × 61 cm" } },
      { title: "Willow King English Willow Cricket Bat (Full Size)", brand: "Willow King", price: 3499, mrp: 5999, stock: 20, emoji: "🏏", bullets: ["Grade-2 English willow with 8–10 grains", "Thick edges and mid-to-low sweet spot", "Ready to play — pre-knocked", "Includes padded bat cover"], specs: { "Wood": "English Willow", "Size": "Full (SH)", "Weight": "1.15–1.2 kg" } },
      { title: "FlexCore Adjustable Dumbbell Set 20kg with Rods", brand: "FlexCore", price: 1999, mrp: 3999, stock: 25, emoji: "🏋️", bullets: ["Includes plates, two dumbbell rods and locks", "Vinyl-coated plates protect floors", "Ideal for home workouts", "Adjust weight in seconds"], specs: { "Total Weight": "20 kg", "Material": "PVC/Cement", "Rods": "2 × 14 inch" } },
      { title: "Kickoff Size 5 Training Football", brand: "Kickoff", price: 549, mrp: 999, stock: 90, emoji: "⚽", bullets: ["Machine-stitched, 32-panel design", "Butyl bladder for great air retention", "Suitable for grass and turf", "Official size and weight"], specs: { "Size": "5", "Material": "PU", "Panels": "32" } },
      { title: "RideOn 26T Mountain Bicycle with 21 Gears", brand: "RideOn", price: 9999, mrp: 15999, stock: 8, emoji: "🚲", bullets: ["Lightweight steel frame with front suspension", "Shimano 21-speed gear system", "Dual disc brakes for safe stopping", "85% pre-assembled"], specs: { "Wheel Size": "26 inch", "Gears": "21", "Brakes": "Dual disc", "Frame": "Steel" } },
      { title: "StrideMax Dri-Fit Men's Training Track Pants", brand: "StrideMax", price: 699, mrp: 1599, stock: 140, emoji: "🩳", sizes: ["S", "M", "L", "XL"], colors: ["Black", "Navy"], bullets: ["Quick-dry, moisture-wicking fabric", "Zippered side pockets", "Elastic waistband with drawstring", "Four-way stretch"], specs: { "Material": "Polyester-Spandex", "Fit": "Regular", "Pockets": "2 zip" } },
    ],
  },
  {
    name: "Toys",
    slug: "toys",
    icon: "🧸",
    color: "#c2410c",
    description: "Toys, games and learning kits for every age.",
    products: [
      { title: "BuildBlocks Creative Brick Set — 500 Pieces", brand: "BuildBlocks", price: 999, mrp: 1999, stock: 70, emoji: "🧱", featured: true, deal: true, bullets: ["500 colourful bricks compatible with major brands", "Includes idea booklet with 20 models", "Encourages creativity and motor skills", "Safe, non-toxic ABS plastic"], specs: { "Pieces": "500", "Age": "6+ years", "Material": "ABS" } },
      { title: "Cuddle Bear Soft Plush Teddy Bear 3 ft", brand: "Cuddle", price: 799, mrp: 1599, stock: 45, emoji: "🧸", colors: ["Brown", "Pink", "White"], bullets: ["Super-soft premium plush", "3-foot huggable size", "Child-safe stitched eyes", "Perfect birthday and anniversary gift"], specs: { "Height": "3 ft", "Material": "Polyester plush", "Age": "3+ years" } },
      { title: "ZoomRacer Remote Control Car with Rechargeable Battery", brand: "ZoomRacer", price: 1299, mrp: 2499, stock: 30, emoji: "🏎️", bullets: ["2.4 GHz remote with 30 m range", "Top speed of 20 km/h", "Shock-absorbing suspension", "Rechargeable battery with USB charging"], specs: { "Scale": "1:18", "Range": "30 m", "Battery": "Rechargeable Li-ion", "Age": "8+ years" } },
      { title: "BrainBox Junior Science Kit — 60 Experiments", brand: "BrainBox", price: 899, mrp: 1499, stock: 55, emoji: "🔬", bullets: ["60 safe, fun experiments at home", "Step-by-step illustrated manual", "Builds STEM curiosity", "All materials included"], specs: { "Experiments": "60", "Age": "8–14 years", "Contents": "40+ components" } },
      { title: "FamilyNight Classic Board Games 5-in-1 Combo", brand: "FamilyNight", price: 499, mrp: 999, stock: 0, emoji: "🎲", bullets: ["Includes Ludo, Snakes & Ladders, Chess, Checkers and more", "Foldable boards for easy storage", "Fun for 2–6 players", "Great for family game nights"], specs: { "Games": "5", "Players": "2–6", "Age": "5+ years" } },
      { title: "Little Artist Drawing Kit — 150 Pieces with Case", brand: "Little Artist", price: 649, mrp: 1299, stock: 75, emoji: "🎨", bullets: ["Crayons, oil pastels, colour pencils and watercolours", "Sturdy portable carry case", "Non-toxic, child-safe colours", "Perfect for school and hobby"], specs: { "Pieces": "150", "Age": "4+ years", "Case": "Plastic" } },
    ],
  },
  {
    name: "Grocery",
    slug: "grocery",
    icon: "🛒",
    color: "#65a30d",
    description: "Staples, snacks, beverages and daily essentials.",
    products: [
      { title: "Farm Fresh Premium Basmati Rice 5kg", brand: "Farm Fresh", price: 649, mrp: 899, stock: 300, emoji: "🍚", featured: true, deal: true, bullets: ["Extra-long aged grains", "Rich aroma and fluffy texture", "Ideal for biryani and pulao", "Sortex cleaned"], specs: { "Weight": "5 kg", "Type": "Basmati", "Shelf Life": "18 months" } },
      { title: "Hillside Assam Gold Tea 1kg", brand: "Hillside", price: 449, mrp: 599, stock: 220, emoji: "🍵", bullets: ["Strong, bold Assam CTC tea", "Rich colour and refreshing taste", "Sourced from select gardens", "Value pack"], specs: { "Weight": "1 kg", "Type": "CTC", "Origin": "Assam" } },
      { title: "NutriMix Premium Dry Fruits Combo (Almonds, Cashews, Raisins) 750g", brand: "NutriMix", price: 799, mrp: 1250, stock: 90, emoji: "🥜", bullets: ["250 g each of almonds, cashews and raisins", "Handpicked, premium quality", "Rich in protein and fibre", "Resealable packs"], specs: { "Weight": "750 g", "Contents": "Almonds, Cashews, Raisins", "Shelf Life": "9 months" } },
      { title: "Golden Drop Cold Pressed Groundnut Oil 1L", brand: "Golden Drop", price: 299, mrp: 399, stock: 160, emoji: "🫒", bullets: ["Traditionally wood-pressed", "No chemicals or preservatives", "Retains natural aroma and nutrients", "Ideal for everyday cooking"], specs: { "Volume": "1 L", "Process": "Cold pressed", "Shelf Life": "6 months" } },
      { title: "Crunchy Bites Multigrain Breakfast Muesli 1kg", brand: "Crunchy Bites", price: 399, mrp: 575, stock: 6, emoji: "🥣", bullets: ["Whole oats, wheat flakes, nuts and fruits", "High in fibre, no added preservatives", "Great with milk or yoghurt", "Value pack"], specs: { "Weight": "1 kg", "Type": "Muesli", "Shelf Life": "9 months" } },
      { title: "Spice Route Kitchen King Masala 200g (Pack of 2)", brand: "Spice Route", price: 179, mrp: 240, stock: 260, emoji: "🌶️", bullets: ["Blend of 18 hand-picked spices", "Enhances curries and vegetables", "No artificial colours", "Pack of two 100 g boxes"], specs: { "Weight": "200 g", "Pack": "2", "Shelf Life": "12 months" } },
      { title: "Pure Honey Raw Wild Forest Honey 500g", brand: "Pure Honey", price: 349, mrp: 499, stock: 110, emoji: "🍯", bullets: ["100% pure and unprocessed", "Sourced from forest bee colonies", "NMR tested for purity", "No added sugar"], specs: { "Weight": "500 g", "Type": "Raw", "Shelf Life": "24 months" } },
    ],
  },
];

export const reviewTemplates = [
  { rating: 5, title: "Excellent product, totally worth it!", body: "I've been using this for a few weeks now and it has exceeded my expectations. The quality is top-notch and delivery was super fast. Highly recommended." },
  { rating: 5, title: "Best purchase this year", body: "Great value for money. It looks exactly like the pictures and works perfectly. Packaging was also very good." },
  { rating: 4, title: "Very good, minor issues", body: "Overall a very good product. Build quality is solid. Took a day to get used to it, but I'm happy with my purchase." },
  { rating: 4, title: "Good quality for the price", body: "Does what it promises. Not perfect, but at this price I can't complain. Would buy again." },
  { rating: 3, title: "Average, could be better", body: "It's okay. Works fine for basic use but I expected slightly better finishing. Customer support was helpful though." },
  { rating: 5, title: "Gifted it and they loved it", body: "Bought this as a gift for my family and everyone loved it. Arrived well before the estimated delivery date." },
  { rating: 2, title: "Not as expected", body: "The product is fine but the size was a bit different from what I expected. Return process was easy." },
  { rating: 4, title: "Solid and reliable", body: "Using it daily with no issues so far. Good design and easy to use. Recommended for everyday use." },
];

export const reviewerNames = ["Priya Sharma", "Rahul Verma", "Ananya Iyer", "Karan Mehta", "Sneha Reddy", "Aditya Singh", "Fatima Khan", "Rohan Das"];

export const questionTemplates = [
  { text: "Is this product covered under warranty?", answer: "Yes, it comes with the manufacturer's warranty mentioned in the specifications. Please keep your invoice safe." },
  { text: "Is Cash on Delivery available for this item?", answer: "Yes, Cash on Delivery is available for most PIN codes. You can check at checkout." },
  { text: "How long does delivery usually take?", answer: null },
];

export const banners = [
  { title: "All in one place", subtitle: "All in one place — no need to search anywhere else.", ctaText: "Start shopping", link: "/search", bgFrom: "#131921", bgTo: "#37475a", image: "🛍️" },
  { title: "Mega Electronics Sale", subtitle: "Up to 60% off on headphones, smartwatches and laptops", ctaText: "Shop electronics", link: "/category/electronics", bgFrom: "#1e3a8a", bgTo: "#3b82f6", image: "🎧" },
  { title: "Fashion Fest", subtitle: "Min. 50% off on top brands — new styles every day", ctaText: "Explore fashion", link: "/category/fashion", bgFrom: "#9d174d", bgTo: "#f472b6", image: "👗" },
  { title: "Fresh Groceries, Fast", subtitle: "Daily essentials delivered to your door. FREE delivery over ₹499", ctaText: "Shop grocery", link: "/category/grocery", bgFrom: "#365314", bgTo: "#84cc16", image: "🛒" },
];

export const coupons = [
  { code: "WELCOME10", description: "10% off your first order (up to ₹500)", type: "PERCENT" as const, value: 10, minOrder: 299, maxDiscount: 500 },
  { code: "FLAT200", description: "Flat ₹200 off on orders above ₹1,999", type: "FLAT" as const, value: 200, minOrder: 1999, maxDiscount: null },
  { code: "DUKAN25", description: "25% off up to ₹1,000 on orders above ₹2,999", type: "PERCENT" as const, value: 25, minOrder: 2999, maxDiscount: 1000 },
];
