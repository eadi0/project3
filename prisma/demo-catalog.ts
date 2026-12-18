// Dukan demo catalogue: sample data for display only. All brands, products, authors and prices are fictional.
// Each row is compact; the seed script expands it into bullets, a description, a specs table, variants,
// filter attributes, badges and sample reviews.

export type Row = {
  sub: string;
  title: string;
  brand: string;
  price: number;
  mrp: number;
  emoji: string;
  specs: Record<string, string>;
  colors?: string[];
  sizes?: string[];
  /** [price, mrp] for each size, when sizes cost different amounts (storage, pack size, format). */
  sizePrices?: [number, number][];
  sizeLabel?: string;
  stock?: number;
  deal?: boolean;
  choice?: boolean;
  isNew?: boolean;
};

export type DemoCategory = {
  name: string;
  slug: string;
  icon: string;
  color: string;
  description: string;
  filterKeys: string[];
  sizeLabel?: string;
  deliveryDays: [number, number];
  /** Extra rows added to every product's specs table, unless the product sets them. */
  defaults?: Record<string, string>;
  /** "About this item" bullets for each subcategory. */
  subs: Record<string, string[]>;
  /** Category-specific sample review lines. */
  reviewLines: string[];
  products: Row[];
};

const p = (sub: string, title: string, brand: string, price: number, mrp: number, emoji: string, specs: Record<string, string>, o: Partial<Row> = {}): Row => ({
  sub, title, brand, price, mrp, emoji, specs, ...o,
});

const CLOTH = ["S", "M", "L", "XL"];
const CLOTH_W = ["XS", "S", "M", "L", "XL"];
const SHOE_M = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"];
const SHOE_W = ["UK 3", "UK 4", "UK 5", "UK 6", "UK 7"];
const WAIST = ["28", "30", "32", "34", "36"];

export const demoCategories: DemoCategory[] = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    name: "Mobiles & Accessories", slug: "mobiles-accessories", icon: "📱", color: "#0f766e",
    description: "Smartphones, earbuds, chargers, power banks, cases and screen guards.",
    filterKeys: ["RAM", "Storage", "Colour"], sizeLabel: "Variant", deliveryDays: [1, 3],
    defaults: { "Warranty": "1 year manufacturer warranty", "In the Box": "Device, cable, user manual" },
    subs: {
      "Smartphones": ["Smooth high-refresh-rate display for scrolling and gaming", "All-day battery with fast charging support", "Dual 5G SIM with the latest Android updates"],
      "Wireless Earbuds": ["Low-latency mode for gaming and video", "Touch controls and voice assistant support", "Comfortable in-ear fit with three tip sizes"],
      "Chargers & Cables": ["Smart chip detects your device and delivers safe, optimal power", "Over-voltage, over-current and short-circuit protection", "BIS certified for Indian power conditions"],
      "Power Banks": ["Charge your phone up to 4 times on a single fill", "Two-way fast charging through USB-C", "Compact body that fits in a jeans pocket"],
      "Cases & Covers": ["Raised lips protect the screen and camera", "Precise cut-outs for buttons, ports and speakers", "Anti-yellowing material keeps it looking new"],
      "Screen Guards": ["9H hardness protects against scratches and drops", "Oleophobic coating resists fingerprints", "Bubble-free installation kit included"],
    },
    reviewLines: ["Battery easily lasts a full day with heavy use.", "Fast charging is genuinely fast — 0 to 70% in about half an hour.", "Fits perfectly and feels premium in the hand."],
    products: [
      p("Smartphones", "Orbitel X7 5G Smartphone with 120Hz AMOLED Display", "Orbitel", 18999, 24999, "📱", { "Display": "6.67 inch FHD+ AMOLED, 120 Hz", "Processor": "Octa-core 6 nm 5G", "Battery": "5000 mAh, 45 W fast charging", "Camera": "50 MP + 8 MP + 2 MP", "RAM": "8 GB / 12 GB", "Storage": "128 GB / 256 GB", "OS": "Android 15" }, { colors: ["Cosmic Black", "Ocean Blue", "Frost White"], sizes: ["8 GB + 128 GB", "12 GB + 256 GB"], sizePrices: [[18999, 24999], [21999, 28999]], deal: true }),
      p("Smartphones", "Novaro Ultra 5G Flagship Phone with 200MP Camera", "Novaro", 64999, 84999, "📱", { "Display": "6.8 inch QHD+ LTPO AMOLED", "Processor": "Flagship 4 nm octa-core", "Battery": "5500 mAh, 90 W charging", "Camera": "200 MP + 50 MP + 12 MP", "RAM": "12 GB / 16 GB", "Storage": "256 GB / 512 GB", "OS": "Android 15" }, { colors: ["Titan Grey", "Sapphire"], sizes: ["12 GB + 256 GB", "16 GB + 512 GB"], sizePrices: [[64999, 84999], [74999, 94999]], choice: true }),
      p("Smartphones", "Orbitel Neo 12 Budget 5G Phone with 6000mAh Battery", "Orbitel", 10999, 14999, "📲", { "Display": "6.72 inch HD+ LCD, 90 Hz", "Processor": "Octa-core 5G", "Battery": "6000 mAh, 18 W", "Camera": "50 MP dual", "RAM": "4 GB / 6 GB", "Storage": "64 GB / 128 GB", "OS": "Android 15" }, { colors: ["Mint Green", "Graphite"], sizes: ["4 GB + 64 GB", "6 GB + 128 GB"], sizePrices: [[10999, 14999], [12499, 16999]] }),
      p("Smartphones", "Kestrel Fold Z Foldable 5G Smartphone", "Kestrel", 124999, 149999, "📱", { "Display": "7.6 inch foldable AMOLED + 6.3 inch cover", "Processor": "Flagship 3 nm octa-core", "Battery": "4400 mAh, 67 W", "Camera": "50 MP + 12 MP + 10 MP", "RAM": "12 GB", "Storage": "512 GB", "OS": "Android 15" }, { colors: ["Phantom Black", "Ivory"], stock: 4, isNew: true }),
      p("Wireless Earbuds", "Voltix Buds Air Pro True Wireless Earbuds with ANC", "Voltix", 1799, 4999, "🎧", { "Driver": "12 mm dynamic", "Playtime": "40 hours with case", "Noise Cancellation": "Active, up to 32 dB", "Water Resistance": "IPX5", "Bluetooth": "5.3" }, { colors: ["Carbon Black", "Pearl White"], deal: true }),
      p("Wireless Earbuds", "Soniq Pods Lite Earbuds with 13mm Bass Drivers", "Soniq", 999, 2999, "🎵", { "Driver": "13 mm", "Playtime": "30 hours with case", "Noise Cancellation": "ENC for calls", "Water Resistance": "IPX4", "Bluetooth": "5.3" }, { colors: ["Black", "Blue", "Lavender"] }),
      p("Chargers & Cables", "Voltix 65W GaN 3-Port USB-C Fast Charger", "Voltix", 1999, 3499, "🔌", { "Output": "65 W max", "Ports": "2× USB-C, 1× USB-A", "Technology": "GaN", "Warranty": "6 months" }),
      p("Chargers & Cables", "Voltix Braided USB-C to USB-C Cable 1.5 m (60W)", "Voltix", 299, 799, "🔋", { "Length": "1.5 m", "Power": "60 W", "Material": "Nylon braided", "Warranty": "6 months" }, { colors: ["Grey", "Black"] }),
      p("Power Banks", "ChargeMate 20000mAh 22.5W Fast Charging Power Bank", "ChargeMate", 1399, 2999, "🔋", { "Capacity": "20000 mAh", "Output": "22.5 W", "Ports": "2× USB-A, 1× USB-C", "Weight": "420 g" }, { colors: ["Black", "White"], deal: true }),
      p("Power Banks", "ChargeMate Slim 10000mAh Magnetic Wireless Power Bank", "ChargeMate", 1899, 3999, "🧲", { "Capacity": "10000 mAh", "Output": "15 W wireless, 20 W wired", "Ports": "1× USB-C", "Weight": "210 g" }, { isNew: true }),
      p("Cases & Covers", "ArmorEdge Shockproof Back Cover for Orbitel X7", "ArmorEdge", 299, 999, "🛡️", { "Material": "TPU + Polycarbonate", "Compatible With": "Orbitel X7 5G", "Drop Protection": "Up to 1.8 m" }, { colors: ["Clear", "Matte Black", "Navy"] }),
      p("Screen Guards", "ClearShield Tempered Glass Screen Guard (Pack of 2)", "ClearShield", 249, 799, "📲", { "Hardness": "9H", "Thickness": "0.33 mm", "Compatible With": "Orbitel X7 5G", "Pack": "2" }, { stock: 3 }),
    ],
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    name: "Electronics", slug: "electronics", icon: "🎧", color: "#1e3a8a",
    description: "Laptops, tablets, smartwatches, headphones, speakers, cameras and smart TVs.",
    filterKeys: ["Colour", "Connectivity"], sizeLabel: "Variant", deliveryDays: [2, 4],
    defaults: { "Warranty": "1 year manufacturer warranty" },
    subs: {
      "Laptops": ["Thin and light aluminium body for work on the go", "Fast SSD storage boots in seconds", "Backlit keyboard and large precision touchpad"],
      "Tablets": ["Large immersive display for streaming and reading", "Quad speakers with Dolby Atmos support", "Stylus support for notes and sketching"],
      "Smartwatches": ["Heart-rate, SpO2, sleep and stress tracking", "100+ sports modes with auto-detection", "Bluetooth calling with built-in mic and speaker"],
      "Headphones": ["Deep, balanced sound with custom-tuned drivers", "Soft memory-foam cushions for all-day comfort", "Fold-flat design with travel pouch"],
      "Bluetooth Speakers": ["Room-filling 360° sound with punchy bass", "Waterproof and dustproof for outdoor use", "Pair two speakers for true stereo"],
      "Cameras": ["Large sensor for sharp, low-noise photos", "4K video with in-body stabilisation", "Fast autofocus with eye and face detection"],
      "Smart TVs": ["Vivid 4K picture with HDR10 and Dolby Vision", "All your streaming apps with voice remote", "Bezel-less design with Dolby Audio speakers"],
    },
    reviewLines: ["Picture and sound quality are excellent for the price.", "Setup took less than ten minutes.", "Build quality feels premium and solid."],
    products: [
      p("Laptops", "Nimbus Air 14 Thin & Light Laptop (Core i5, 16GB, 512GB SSD)", "Nimbus", 54990, 72990, "💻", { "Processor": "Intel Core i5, 13th Gen", "RAM": "16 GB DDR5", "Storage": "512 GB NVMe SSD", "Display": "14 inch FHD+ IPS", "Battery": "Up to 12 hours", "Weight": "1.35 kg", "Connectivity": "Wi-Fi 6, Bluetooth 5.2" }, { colors: ["Silver", "Space Grey"], choice: true }),
      p("Laptops", "Nimbus Vortex 16 Gaming Laptop (Ryzen 9, RTX-class GPU, 32GB)", "Nimbus", 149999, 189999, "🎮", { "Processor": "AMD Ryzen 9", "RAM": "32 GB DDR5", "Storage": "1 TB NVMe SSD", "Display": "16 inch QHD+, 240 Hz", "Graphics": "8 GB dedicated GPU", "Weight": "2.4 kg", "Connectivity": "Wi-Fi 6E, Bluetooth 5.3" }, { stock: 5 }),
      p("Tablets", "Novaro Tab 11 with Stylus Support (8GB RAM, 128GB)", "Novaro", 21999, 29999, "📟", { "Display": "11 inch 2K, 90 Hz", "Processor": "Octa-core", "RAM": "8 GB", "Battery": "8000 mAh", "Connectivity": "Wi-Fi / Wi-Fi + 5G" }, { colors: ["Graphite", "Mist Blue"], sizes: ["Wi-Fi", "Wi-Fi + 5G"], sizePrices: [[21999, 29999], [25999, 33999]], deal: true }),
      p("Smartwatches", "Pulsefit 2 Smartwatch with 1.43\" AMOLED and Bluetooth Calling", "Pulsefit", 2499, 6999, "⌚", { "Display": "1.43 inch AMOLED", "Battery": "Up to 7 days", "Water Resistance": "IP68", "Connectivity": "Bluetooth 5.3" }, { colors: ["Black", "Rose Gold", "Olive"], deal: true }),
      p("Smartwatches", "Pulsefit Pro GPS Smartwatch with Titanium Body", "Pulsefit", 9999, 14999, "⌚", { "Display": "1.5 inch AMOLED, always-on", "Battery": "Up to 14 days", "GPS": "Dual-band", "Connectivity": "Bluetooth 5.3" }, { colors: ["Titanium", "Black"], isNew: true }),
      p("Headphones", "Soniq Pro Wireless Noise Cancelling Headphones (40-Hour Battery)", "Soniq", 4999, 9999, "🎧", { "Driver": "40 mm", "Battery": "40 hours", "Noise Cancellation": "Active, up to 35 dB", "Connectivity": "Bluetooth 5.3, 3.5 mm AUX", "Weight": "250 g" }, { colors: ["Black", "Silver", "Midnight Blue"], deal: true }),
      p("Headphones", "Soniq Studio Wired Over-Ear Headphones", "Soniq", 1499, 2999, "🎧", { "Driver": "50 mm", "Cable": "3 m detachable", "Connectivity": "Wired, 3.5 mm / 6.3 mm", "Weight": "290 g" }),
      p("Bluetooth Speakers", "Voltix Stone 20W Waterproof Bluetooth Speaker", "Voltix", 1799, 4490, "🔊", { "Output": "20 W", "Battery": "12 hours", "Water Resistance": "IPX7", "Connectivity": "Bluetooth 5.3, TWS" }, { colors: ["Black", "Blue", "Red"] }),
      p("Bluetooth Speakers", "Soniq Party Box 120W Speaker with RGB Lights", "Soniq", 11999, 17999, "🔊", { "Output": "120 W", "Battery": "15 hours", "Inputs": "Mic, guitar, USB", "Connectivity": "Bluetooth 5.3" }, { stock: 4 }),
      p("Cameras", "ClearShot M24 Mirrorless Camera with 15-45mm Lens", "ClearShot", 48990, 56990, "📷", { "Sensor": "24.2 MP APS-C", "Video": "4K 30 fps", "Lens": "15-45 mm kit", "Weight": "387 g", "Connectivity": "Wi-Fi, Bluetooth" }, { choice: false }),
      p("Smart TVs", "Lumina 55\" 4K Ultra HD Smart LED TV with Dolby Vision", "Lumina", 36999, 59990, "📺", { "Screen Size": "55 inch (139 cm)", "Resolution": "4K Ultra HD (3840 × 2160)", "Refresh Rate": "60 Hz", "Sound": "30 W Dolby Audio", "Connectivity": "Wi-Fi, 3× HDMI, 2× USB", "Warranty": "1 year comprehensive + 1 year on panel" }, { deal: true }),
      p("Smart TVs", "Lumina 75\" QLED 4K 120Hz Smart TV", "Lumina", 149999, 219990, "📺", { "Screen Size": "75 inch (189 cm)", "Resolution": "4K Ultra HD QLED", "Refresh Rate": "120 Hz", "Sound": "60 W with subwoofer", "Connectivity": "Wi-Fi 6, 4× HDMI 2.1", "Installation": "Free wall-mount installation" }, { stock: 3, isNew: true }),
    ],
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    name: "Computers & Gaming", slug: "computers-gaming", icon: "🎮", color: "#4338ca",
    description: "Monitors, keyboards, mice, consoles, controllers and storage drives.",
    filterKeys: ["Connectivity", "Colour"], sizeLabel: "Capacity", deliveryDays: [2, 4],
    defaults: { "Warranty": "1 year manufacturer warranty" },
    subs: {
      "Monitors": ["Thin-bezel design for multi-monitor setups", "Flicker-free, low blue light for eye comfort", "Tilt-adjustable stand and VESA mount support"],
      "Keyboards": ["Durable switches rated for 50 million keystrokes", "Per-key RGB with on-board memory", "Spill-resistant design with detachable cable"],
      "Mice": ["High-precision optical sensor with adjustable DPI", "Ergonomic shape for long sessions", "Programmable side buttons"],
      "Gaming Consoles": ["Fast SSD loads games in seconds", "4K gaming at up to 120 fps", "Includes one wireless controller"],
      "Controllers": ["Responsive triggers and textured grips", "Up to 30 hours of play per charge", "Works with PC, console and mobile"],
      "Storage Drives": ["Fast transfer speeds over USB 3.2", "Shock-resistant, compact design", "Password protection with hardware encryption"],
    },
    reviewLines: ["Colours are accurate and the panel has no dead pixels.", "Super responsive — great for competitive games.", "Plug-and-play on both my laptop and desktop."],
    products: [
      p("Monitors", "Pixelon 27\" QHD IPS Monitor, 165Hz, 1ms", "Pixelon", 17999, 28999, "🖥️", { "Screen Size": "27 inch", "Resolution": "2560 × 1440", "Refresh Rate": "165 Hz", "Panel": "IPS", "Connectivity": "HDMI 2.0, DisplayPort" }, { deal: true, choice: true }),
      p("Monitors", "Pixelon 24\" Full HD Eye-Care Office Monitor", "Pixelon", 7499, 11999, "🖥️", { "Screen Size": "23.8 inch", "Resolution": "1920 × 1080", "Refresh Rate": "75 Hz", "Panel": "IPS", "Connectivity": "HDMI, VGA" }),
      p("Monitors", "Pixelon 34\" Curved Ultrawide Monitor", "Pixelon", 32999, 49999, "🖥️", { "Screen Size": "34 inch curved", "Resolution": "3440 × 1440", "Refresh Rate": "144 Hz", "Panel": "VA", "Connectivity": "HDMI, DisplayPort, USB-C" }, { stock: 4 }),
      p("Keyboards", "KeyForge K75 Wireless Mechanical Keyboard (Hot-Swappable)", "KeyForge", 4499, 7999, "⌨️", { "Switches": "Linear, hot-swappable", "Layout": "75%", "Battery": "4000 mAh", "Connectivity": "Bluetooth / 2.4 GHz / Wired" }, { colors: ["Black", "White"], isNew: true }),
      p("Keyboards", "KeyForge Silent Wireless Keyboard and Mouse Combo", "KeyForge", 1299, 2499, "⌨️", { "Keys": "Full-size, silent", "Battery": "Up to 12 months", "Connectivity": "2.4 GHz wireless" }),
      p("Mice", "Raptor G6 Lightweight Gaming Mouse 26000 DPI", "Raptor", 2299, 4999, "🖱️", { "Sensor": "26000 DPI optical", "Weight": "63 g", "Buttons": "6 programmable", "Connectivity": "Wired / 2.4 GHz" }, { colors: ["Black", "White"], deal: true }),
      p("Mice", "KeyForge Ergo Vertical Wireless Mouse", "KeyForge", 1199, 2199, "🖱️", { "Sensor": "4000 DPI", "Design": "57° vertical", "Battery": "Rechargeable, 70 days", "Connectivity": "Bluetooth / 2.4 GHz" }),
      p("Gaming Consoles", "Playverse Nova Gaming Console 1TB with Controller", "Playverse", 44990, 54990, "🎮", { "Storage": "1 TB SSD", "Resolution": "Up to 4K 120 fps", "In the Box": "Console, controller, HDMI cable", "Connectivity": "Wi-Fi 6, Bluetooth, HDMI 2.1" }, { stock: 5 }),
      p("Gaming Consoles", "Playverse Go Handheld Gaming PC", "Playverse", 59990, 69990, "🕹️", { "Display": "7 inch 120 Hz", "Storage": "512 GB SSD", "Battery": "Up to 6 hours", "Connectivity": "Wi-Fi 6E, Bluetooth" }, { isNew: true }),
      p("Controllers", "Raptor Pro Wireless Controller for PC and Mobile", "Raptor", 2999, 4999, "🎮", { "Battery": "30 hours", "Features": "Hall-effect sticks, rear paddles", "Connectivity": "Bluetooth / 2.4 GHz / Wired" }, { colors: ["Black", "Arctic White"] }),
      p("Storage Drives", "DataVault 1TB Portable External SSD (1050 MB/s)", "DataVault", 6499, 11999, "💾", { "Speed": "Up to 1050 MB/s", "Interface": "USB 3.2 Gen 2, USB-C", "Weight": "52 g", "Connectivity": "USB-C (USB-A adapter included)" }, { sizes: ["500 GB", "1 TB", "2 TB"], sizePrices: [[4299, 7999], [6499, 11999], [11499, 19999]], deal: true }),
      p("Storage Drives", "DataVault 2TB Portable Hard Drive (USB 3.0)", "DataVault", 5299, 7499, "🗄️", { "Speed": "Up to 120 MB/s", "Interface": "USB 3.0", "Weight": "180 g", "Connectivity": "USB-A" }),
    ],
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    name: "Men's Fashion", slug: "mens-fashion", icon: "👔", color: "#1e40af",
    description: "T-shirts, shirts, jeans, kurtas, jackets, sneakers, formal shoes, wallets and watches.",
    filterKeys: ["Size", "Colour", "Material"], sizeLabel: "Size", deliveryDays: [2, 5],
    defaults: { "Country of Origin": "India" },
    subs: {
      "T-Shirts": ["Soft, breathable fabric that keeps its shape wash after wash", "Ribbed crew neck and reinforced shoulders", "Fade-resistant colours"],
      "Shirts": ["Wrinkle-resistant fabric for a sharp look all day", "Tailored fit with curved hem", "Easy to style for office or weekends"],
      "Jeans": ["Stretch denim for all-day comfort", "Classic five-pocket styling", "Fade-resistant wash"],
      "Kurtas": ["Festive-ready design with fine detailing", "Breathable fabric for Indian weather", "Pairs well with churidar or jeans"],
      "Jackets": ["Lightweight warmth without the bulk", "Water-repellent outer shell", "Zip pockets keep essentials safe"],
      "Sneakers": ["Cushioned midsole absorbs impact", "Breathable upper keeps feet cool", "Grippy rubber outsole"],
      "Formal Shoes": ["Polished finish for formal occasions", "Padded insole for comfort", "Durable, non-marking sole"],
      "Wallets": ["Slim profile fits comfortably in any pocket", "RFID-blocking layer protects your cards", "Multiple card slots and a coin pocket"],
      "Watches": ["Scratch-resistant mineral glass", "Water resistant for everyday wear", "Comes in a gift-ready box"],
    },
    reviewLines: ["Fits true to size — I ordered my usual size.", "The fabric is soft and didn't shrink after washing.", "Colour is exactly as shown in the pictures."],
    products: [
      p("T-Shirts", "UrbanThread Men's Cotton Crew Neck T-Shirt (Pack of 2)", "UrbanThread", 549, 1299, "👕", { "Material": "Cotton", "Fit": "Regular", "Sleeve": "Half sleeve", "Pattern": "Solid", "Care": "Machine wash" }, { colors: ["Black", "Navy", "Olive"], sizes: CLOTH, deal: true }),
      p("T-Shirts", "UrbanThread Oversized Graphic T-Shirt", "UrbanThread", 449, 999, "👕", { "Material": "Cotton", "Fit": "Oversized", "Sleeve": "Half sleeve", "Pattern": "Printed", "GSM": "220" }, { colors: ["Black", "Beige", "Lavender"], sizes: CLOTH, isNew: true }),
      p("Shirts", "Formalé Men's Slim Fit Formal Shirt", "Formalé", 799, 1999, "👔", { "Material": "Cotton Blend", "Fit": "Slim", "Sleeve": "Full sleeve", "Collar": "Spread", "Occasion": "Formal" }, { colors: ["White", "Sky Blue", "Pink"], sizes: ["38", "40", "42", "44"] }),
      p("Shirts", "UrbanThread Men's Linen Casual Shirt", "UrbanThread", 1199, 2499, "👔", { "Material": "Linen", "Fit": "Regular", "Sleeve": "Full sleeve", "Occasion": "Casual" }, { colors: ["Sand", "Sage", "White"], sizes: CLOTH, choice: true }),
      p("Jeans", "DenimCraft Men's Stretch Slim Fit Jeans", "DenimCraft", 999, 2299, "👖", { "Material": "Denim", "Fit": "Slim", "Rise": "Mid rise", "Stretch": "2% elastane" }, { colors: ["Dark Blue", "Light Wash", "Black"], sizes: WAIST, deal: true }),
      p("Kurtas", "Rangrez Men's Cotton Silk Festive Kurta", "Rangrez", 1299, 2999, "🥻", { "Material": "Cotton Silk", "Fit": "Regular", "Length": "Knee length", "Occasion": "Festive" }, { colors: ["Maroon", "Mustard", "Ivory"], sizes: CLOTH }),
      p("Jackets", "Northpeak Men's Quilted Puffer Jacket", "Northpeak", 1999, 4999, "🧥", { "Material": "Polyester", "Fit": "Regular", "Hood": "Detachable", "Occasion": "Winter" }, { colors: ["Black", "Olive"], sizes: CLOTH, stock: 5 }),
      p("Sneakers", "StrideMax Men's Lightweight Running Shoes", "StrideMax", 1499, 3999, "👟", { "Material": "Mesh", "Sole": "EVA + rubber", "Closure": "Lace-up", "Weight": "240 g per shoe" }, { colors: ["Black/Red", "Grey/Blue"], sizes: SHOE_M, deal: true }),
      p("Sneakers", "StrideMax Classic White Leather Sneakers", "StrideMax", 1799, 3499, "👟", { "Material": "Synthetic leather", "Sole": "Rubber", "Closure": "Lace-up" }, { colors: ["White"], sizes: SHOE_M }),
      p("Formal Shoes", "Formalé Men's Leather Oxford Formal Shoes", "Formalé", 2199, 4499, "👞", { "Material": "Genuine leather", "Sole": "TPR", "Closure": "Lace-up", "Occasion": "Formal" }, { colors: ["Black", "Brown"], sizes: SHOE_M }),
      p("Wallets", "Carryall Men's RFID Leather Bifold Wallet", "Carryall", 499, 1299, "👛", { "Material": "Genuine leather", "Card Slots": "8", "RFID Blocking": "Yes" }, { colors: ["Black", "Tan"] }),
      p("Watches", "Timekeep Classic Analog Watch with Leather Strap", "Timekeep", 1299, 2995, "⌚", { "Material": "Stainless steel case, leather strap", "Movement": "Quartz", "Dial Size": "42 mm", "Water Resistance": "30 m", "Warranty": "2 years" }, { colors: ["Brown", "Black"] }),
    ],
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    name: "Women's Fashion", slug: "womens-fashion", icon: "👗", color: "#9d174d",
    description: "Sarees, kurtis, dresses, tops, jeans, handbags, sandals, heels and jewellery.",
    filterKeys: ["Size", "Colour", "Material"], sizeLabel: "Size", deliveryDays: [2, 5],
    defaults: { "Country of Origin": "India" },
    subs: {
      "Sarees": ["Comes with an unstitched blouse piece", "Lightweight drape that is easy to carry all day", "Elegant border and pallu detailing"],
      "Kurtis": ["Soft, breathable fabric for everyday comfort", "Flattering straight-cut silhouette", "Ideal for work, college and festive wear"],
      "Dresses": ["Flowy silhouette that flatters every body type", "Lined fabric — not see-through", "Easy to dress up or down"],
      "Tops": ["Lightweight fabric with a soft finish", "Relaxed fit for all-day comfort", "Pairs well with jeans or skirts"],
      "Jeans": ["High-rise fit with tummy-smoothing panel", "Stretch denim moves with you", "Fade-resistant wash"],
      "Handbags": ["Spacious compartments keep you organised", "Premium vegan leather finish", "Sturdy handles plus detachable sling"],
      "Sandals": ["Cushioned footbed for all-day walking", "Anti-slip sole", "Adjustable strap for a secure fit"],
      "Heels": ["Padded insole reduces pressure on the feet", "Stable block heel for confident steps", "Elegant design for parties and weddings"],
      "Jewellery": ["Skin-friendly, nickel-free plating", "Anti-tarnish finish", "Comes in a gift-ready box"],
    },
    reviewLines: ["The fabric quality is lovely and the colour is just like the photos.", "Perfect fit — the size chart was accurate.", "Got so many compliments when I wore it."],
    products: [
      p("Sarees", "Kanchi Weaves Banarasi Art Silk Saree with Blouse Piece", "Kanchi Weaves", 1499, 4999, "🥻", { "Material": "Art Silk", "Saree Length": "5.5 m", "Blouse Piece": "0.8 m, unstitched", "Occasion": "Wedding, Festive" }, { colors: ["Red", "Royal Blue", "Bottle Green"], deal: true, choice: true }),
      p("Sarees", "Kanchi Weaves Printed Georgette Daily Wear Saree", "Kanchi Weaves", 699, 1999, "🥻", { "Material": "Georgette", "Saree Length": "5.5 m", "Blouse Piece": "0.8 m, unstitched", "Occasion": "Daily wear" }, { colors: ["Peach", "Teal"] }),
      p("Kurtis", "Desi Weaves Women's Rayon Printed Straight Kurti", "Desi Weaves", 599, 1799, "👚", { "Material": "Rayon", "Fit": "Straight", "Length": "Calf length", "Neck": "Round", "Occasion": "Casual" }, { colors: ["Mustard", "Teal", "Maroon"], sizes: CLOTH_W, deal: true }),
      p("Kurtis", "Desi Weaves Cotton Anarkali Kurta with Dupatta", "Desi Weaves", 1299, 3299, "👘", { "Material": "Cotton", "Fit": "Flared", "Length": "Ankle length", "Occasion": "Festive" }, { colors: ["Pink", "Indigo"], sizes: CLOTH_W, isNew: true }),
      p("Dresses", "Bloomé Women's Floral Fit & Flare Midi Dress", "Bloomé", 899, 2499, "👗", { "Material": "Crepe", "Fit": "Fit & flare", "Length": "Midi", "Occasion": "Casual, Party" }, { colors: ["Navy Floral", "Yellow Floral"], sizes: CLOTH_W }),
      p("Tops", "Bloomé Women's Puff Sleeve Cotton Top", "Bloomé", 449, 1199, "👚", { "Material": "Cotton", "Fit": "Regular", "Sleeve": "Puff sleeve", "Occasion": "Casual" }, { colors: ["White", "Sage", "Lilac"], sizes: CLOTH_W }),
      p("Jeans", "DenimCraft Women's High Rise Wide Leg Jeans", "DenimCraft", 1199, 2799, "👖", { "Material": "Denim", "Fit": "Wide leg", "Rise": "High rise" }, { colors: ["Light Blue", "Black"], sizes: ["26", "28", "30", "32", "34"] }),
      p("Handbags", "Carryall Women's Vegan Leather Tote Bag", "Carryall", 899, 2499, "👜", { "Material": "PU leather", "Dimensions": "38 × 30 × 13 cm", "Closure": "Zip", "Compartments": "3" }, { colors: ["Tan", "Black", "Wine"], stock: 4 }),
      p("Sandals", "Solé Women's Comfort Flat Sandals", "Solé", 499, 1299, "🩴", { "Material": "Synthetic", "Sole": "TPR anti-slip", "Closure": "Buckle" }, { colors: ["Tan", "Black"], sizes: SHOE_W }),
      p("Heels", "Solé Women's Block Heel Party Sandals", "Solé", 999, 2499, "👠", { "Material": "Synthetic suede", "Heel Height": "6 cm", "Closure": "Ankle strap" }, { colors: ["Nude", "Black", "Gold"], sizes: SHOE_W }),
      p("Jewellery", "Aabha Gold-Plated Kundan Necklace Set with Earrings", "Aabha", 799, 2999, "📿", { "Material": "Brass, gold-plated", "Stone": "Kundan", "Set Contents": "Necklace and earrings" }, { deal: true }),
      p("Jewellery", "Aabha 925 Sterling Silver Minimal Stud Earrings", "Aabha", 1299, 2499, "💎", { "Material": "925 Sterling Silver", "Stone": "Cubic zirconia", "Weight": "2 g" }, { isNew: true }),
    ],
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    name: "Kids & Baby", slug: "kids-baby", icon: "👶", color: "#db2777",
    description: "Kids' clothing, baby care, diapers, feeding, school bags and strollers.",
    filterKeys: ["Age Group", "Size"], sizeLabel: "Size", deliveryDays: [2, 4],
    defaults: { "Safety": "BIS / ISI compliant materials" },
    subs: {
      "Kids' Clothing": ["Soft, skin-friendly cotton", "Easy snap and elastic closures", "Bright colours that last wash after wash"],
      "Baby Care": ["Dermatologically tested and gentle on baby skin", "Free from parabens and sulphates", "Mild, tear-free formula"],
      "Diapers": ["Up to 12 hours of dryness", "Soft cotton-like cover prevents rashes", "Wetness indicator shows when to change"],
      "Feeding": ["BPA-free, food-grade materials", "Anti-colic vent reduces gas and spit-up", "Easy to clean and sterilise"],
      "School Bags": ["Padded straps reduce strain on the shoulders", "Water-resistant fabric", "Multiple compartments for books and bottles"],
      "Strollers": ["Lightweight frame folds with one hand", "5-point safety harness", "Reclining seat with sun canopy"],
    },
    reviewLines: ["Very soft and gentle on my baby's skin.", "My kid loves it and uses it every day.", "Good quality and safe materials."],
    products: [
      p("Kids' Clothing", "LittleSprout Kids' Cotton T-Shirt and Shorts Set", "LittleSprout", 499, 1199, "👕", { "Age Group": "2-8 years", "Material": "Cotton", "Set Contents": "T-shirt and shorts" }, { colors: ["Yellow", "Blue"], sizes: ["2-3 Y", "3-4 Y", "4-5 Y", "6-7 Y"], deal: true }),
      p("Kids' Clothing", "LittleSprout Baby Organic Cotton Rompers (Pack of 3)", "LittleSprout", 799, 1599, "👶", { "Age Group": "0-12 months", "Material": "Organic cotton", "Pack": "3" }, { sizes: ["0-3 M", "3-6 M", "6-12 M"], choice: true }),
      p("Baby Care", "Cuddlesoft Baby Gentle Wash, Lotion and Oil Combo", "Cuddlesoft", 549, 799, "🧴", { "Age Group": "0-3 years", "Quantity": "200 ml × 3", "Skin Type": "Sensitive" }),
      p("Baby Care", "Cuddlesoft Baby Wet Wipes 99% Water (Pack of 4 × 72)", "Cuddlesoft", 399, 596, "🧻", { "Age Group": "0-3 years", "Count": "288 wipes", "Fragrance": "Unscented" }, { deal: true }),
      p("Diapers", "DryNest Pant Style Diapers, Medium (76 Count)", "DryNest", 799, 1299, "🍼", { "Age Group": "6-11 kg", "Count": "76", "Type": "Pant style" }, { sizes: ["Small", "Medium", "Large", "XL"], sizePrices: [[749, 1199], [799, 1299], [849, 1399], [899, 1499]] }),
      p("Feeding", "Cuddlesoft Anti-Colic Feeding Bottle 250 ml (Pack of 2)", "Cuddlesoft", 449, 699, "🍼", { "Age Group": "0-12 months", "Material": "BPA-free PP", "Capacity": "250 ml" }),
      p("Feeding", "Cuddlesoft Silicone Baby Feeding Set (5 pieces)", "Cuddlesoft", 699, 1299, "🥣", { "Age Group": "6 months+", "Material": "Food-grade silicone", "Set Contents": "Plate, bowl, spoon, fork, bib" }, { colors: ["Mint", "Peach"], isNew: true }),
      p("School Bags", "Trekkid 30L Kids' School Backpack with Rain Cover", "Trekkid", 899, 1999, "🎒", { "Age Group": "6-12 years", "Capacity": "30 L", "Material": "Polyester" }, { colors: ["Blue", "Pink", "Black"] }),
      p("School Bags", "Trekkid Cartoon Print Preschool Bag", "Trekkid", 449, 999, "🎒", { "Age Group": "3-6 years", "Capacity": "12 L", "Material": "Polyester" }, { colors: ["Dino Green", "Unicorn Pink"] }),
      p("Strollers", "Wanderbaby Lightweight Travel Stroller with Canopy", "Wanderbaby", 5999, 9999, "👶", { "Age Group": "0-3 years", "Weight": "6.5 kg", "Max Load": "15 kg", "Recline": "3 positions" }, { stock: 4 }),
      p("Strollers", "Wanderbaby 3-in-1 Pram and Stroller", "Wanderbaby", 11999, 18999, "👶", { "Age Group": "0-4 years", "Weight": "9.8 kg", "Max Load": "20 kg", "Recline": "Fully flat" }),
    ],
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    name: "Home & Kitchen", slug: "home-kitchen", icon: "🍳", color: "#b45309",
    description: "Cookware, pressure cookers, dinner sets, bottles, bedsheets, curtains and storage.",
    filterKeys: ["Material", "Capacity"], sizeLabel: "Size", deliveryDays: [2, 5],
    defaults: { "Country of Origin": "India" },
    subs: {
      "Cookware": ["Works on gas and induction cooktops", "Toxin-free, durable non-stick coating", "Cool-touch handles for a safe grip"],
      "Pressure Cookers": ["ISI certified with multiple safety valves", "Even heat for faster cooking", "Gas and induction compatible"],
      "Dinner Sets": ["Microwave and dishwasher safe", "Chip-resistant, lightweight design", "Elegant pattern for daily and festive use"],
      "Water Bottles": ["Keeps drinks hot for 12 hours and cold for 24", "Leak-proof, food-grade stainless steel", "Fits standard cup holders"],
      "Bedsheets": ["Soft, breathable fabric for a good night's sleep", "Colour-fast printing", "Includes matching pillow covers"],
      "Curtains": ["Blocks up to 85% of sunlight", "Eyelet rings for smooth sliding", "Thermal insulation keeps rooms cooler"],
      "Storage Containers": ["Airtight lids keep food fresh longer", "BPA-free, stackable design", "See-through body to spot contents easily"],
    },
    reviewLines: ["Good quality and works perfectly on my induction stove.", "Looks beautiful on the table — great for guests.", "Very sturdy, worth every rupee."],
    products: [
      p("Cookware", "HomeNest Non-Stick Cookware Set (5 Pieces), Induction Base", "HomeNest", 1899, 3999, "🍳", { "Material": "Aluminium, non-stick", "Set Contents": "Kadai, frying pan, tawa, 2 lids", "Compatibility": "Gas and induction", "Capacity": "2.5 L kadai" }, { deal: true, choice: true }),
      p("Cookware", "HomeNest Triply Stainless Steel Kadai with Lid", "HomeNest", 1499, 2499, "🥘", { "Material": "Triply stainless steel", "Compatibility": "Gas and induction", "Capacity": "3 L" }, { sizes: ["22 cm", "26 cm"], sizePrices: [[1499, 2499], [1899, 2999]] }),
      p("Pressure Cookers", "Kitchenova Aluminium Pressure Cooker 5 L", "Kitchenova", 1299, 2150, "🥘", { "Material": "Aluminium", "Capacity": "5 L", "Certification": "ISI", "Compatibility": "Gas" }, { sizes: ["3 L", "5 L"], sizePrices: [[999, 1650], [1299, 2150]] }),
      p("Pressure Cookers", "Kitchenova Stainless Steel Induction Pressure Cooker 3 L", "Kitchenova", 1799, 2795, "🥘", { "Material": "Stainless steel", "Capacity": "3 L", "Certification": "ISI", "Compatibility": "Gas and induction" }),
      p("Dinner Sets", "Ceramica Floral Melamine Dinner Set (32 Pieces)", "Ceramica", 1999, 4499, "🍽️", { "Material": "Melamine", "Set Contents": "6 plates, 6 bowls, 6 quarter plates, serving dishes", "Capacity": "Serves 6" }),
      p("Dinner Sets", "Ceramica Bone China Dinner Set (24 Pieces)", "Ceramica", 4999, 8999, "🍽️", { "Material": "Bone china", "Set Contents": "Plates, bowls, serving set", "Capacity": "Serves 6" }, { stock: 5 }),
      p("Water Bottles", "AquaSteel Insulated Stainless Steel Bottle 1 L", "AquaSteel", 599, 1299, "🧴", { "Material": "Stainless steel", "Capacity": "1 L", "Insulation": "Hot 12 h, cold 24 h" }, { colors: ["Black", "Sky Blue", "Coral"], deal: true }),
      p("Water Bottles", "AquaSteel Kids' Sipper Bottle 500 ml", "AquaSteel", 349, 699, "🥤", { "Material": "Stainless steel", "Capacity": "500 ml", "Insulation": "Cold 12 h" }, { colors: ["Blue", "Pink"] }),
      p("Bedsheets", "SleepWell Cotton Double Bedsheet with 2 Pillow Covers", "SleepWell", 799, 1999, "🛏️", { "Material": "Cotton", "Thread Count": "210 TC", "Bedsheet Size": "228 × 254 cm", "Capacity": "Double bed" }, { colors: ["Indigo Floral", "Grey Geometric", "Beige"] }),
      p("Curtains", "SleepWell Blackout Door Curtains 7 ft (Pack of 2)", "SleepWell", 999, 2499, "🪟", { "Material": "Polyester", "Length": "7 ft", "Light Control": "Blackout", "Pack": "2" }, { colors: ["Navy", "Beige", "Maroon"], isNew: true }),
      p("Storage Containers", "Kitchenova Airtight Container Set (18 Pieces)", "Kitchenova", 699, 1499, "🫙", { "Material": "BPA-free plastic", "Capacity": "350 ml to 1.6 L", "Set Contents": "18 containers" }, { deal: true }),
      p("Storage Containers", "Kitchenova Glass Storage Jars with Bamboo Lids (Set of 4)", "Kitchenova", 899, 1599, "🫙", { "Material": "Borosilicate glass", "Capacity": "1 L each", "Set Contents": "4 jars" }),
    ],
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    name: "Furniture & Home Decor", slug: "furniture-decor", icon: "🛋️", color: "#7c2d12",
    description: "Sofas, beds, study tables, office chairs, bookshelves, clocks, lamps and wall art.",
    filterKeys: ["Material", "Colour"], sizeLabel: "Size", deliveryDays: [5, 8],
    defaults: { "Installation": "Free installation by Dukan within 48 hours of delivery", "Warranty": "1 year on manufacturing defects" },
    subs: {
      "Sofas": ["High-density foam cushions keep their shape", "Solid wood frame for long-lasting support", "Stain-resistant upholstery"],
      "Beds": ["Engineered wood with termite-resistant finish", "Hydraulic storage under the bed", "Supports up to 300 kg"],
      "Study Tables": ["Spacious top with a drawer and shelf", "Scratch-resistant laminate finish", "Easy DIY assembly in 30 minutes"],
      "Office Chairs": ["Ergonomic lumbar support for long hours", "Adjustable height, armrests and tilt", "Breathable mesh back"],
      "Bookshelves": ["Open shelves for books and décor", "Sturdy engineered wood construction", "Wall-anchor kit for safety"],
      "Wall Clocks": ["Silent sweep movement — no ticking", "Easy-to-read dial", "Runs on a single AA battery"],
      "Lamps": ["Warm, eye-friendly light", "Energy-saving LED bulb included", "Stable weighted base"],
      "Wall Art": ["Fade-resistant, high-resolution print", "Ready to hang with hooks included", "Adds instant character to any room"],
    },
    reviewLines: ["Assembly was easy and the finish looks premium.", "Very comfortable — I sit for 8 hours without back pain.", "Looks even better in person than in the photos."],
    products: [
      p("Sofas", "WoodNest Oslo 3-Seater Fabric Sofa", "WoodNest", 24999, 45999, "🛋️", { "Material": "Fabric, solid wood frame", "Dimensions": "198 × 84 × 86 cm (W × D × H)", "Seating Capacity": "3", "Colour": "Grey" }, { colors: ["Grey", "Teal", "Beige"], deal: true }),
      p("Sofas", "WoodNest L-Shaped Sectional Sofa (5-Seater)", "WoodNest", 49999, 89999, "🛋️", { "Material": "Velvet, solid wood frame", "Dimensions": "260 × 160 × 85 cm", "Seating Capacity": "5", "Colour": "Navy" }, { stock: 3 }),
      p("Beds", "WoodNest Queen Size Bed with Hydraulic Storage", "WoodNest", 21999, 39999, "🛏️", { "Material": "Engineered wood", "Dimensions": "208 × 158 × 90 cm", "Mattress Size": "Queen (78 × 60 in)", "Colour": "Walnut" }, { sizes: ["Queen", "King"], sizePrices: [[21999, 39999], [25999, 45999]], choice: true }),
      p("Study Tables", "Craftly Study Table with Drawer and Bookshelf", "Craftly", 4999, 9999, "🗄️", { "Material": "Engineered wood", "Dimensions": "100 × 50 × 75 cm", "Colour": "Wenge" }, { deal: true }),
      p("Office Chairs", "ErgoSeat Pro Mesh Ergonomic Office Chair", "ErgoSeat", 7999, 15999, "🪑", { "Material": "Mesh, nylon base", "Dimensions": "65 × 65 × 115-125 cm", "Max Load": "120 kg", "Colour": "Black" }, { colors: ["Black", "Grey"], deal: true }),
      p("Office Chairs", "ErgoSeat Lite Study Chair with Armrests", "ErgoSeat", 3499, 6999, "🪑", { "Material": "Fabric, metal base", "Dimensions": "58 × 58 × 95 cm", "Max Load": "100 kg", "Colour": "Blue" }),
      p("Bookshelves", "Craftly 5-Tier Ladder Bookshelf", "Craftly", 2999, 5999, "📚", { "Material": "Engineered wood, metal frame", "Dimensions": "60 × 35 × 170 cm", "Colour": "Oak" }),
      p("Wall Clocks", "Timekeep 12\" Silent Wooden Wall Clock", "Timekeep", 799, 1999, "🕰️", { "Material": "MDF wood", "Dimensions": "30 cm diameter", "Movement": "Silent sweep", "Colour": "Brown" }, { isNew: true }),
      p("Lamps", "Lumora Nordic Floor Lamp with Fabric Shade", "Lumora", 2499, 4999, "💡", { "Material": "Metal, fabric shade", "Dimensions": "35 × 35 × 155 cm", "Bulb": "9 W LED (included)", "Colour": "White" }),
      p("Lamps", "Lumora Rechargeable LED Table Lamp with Touch Dimmer", "Lumora", 999, 1999, "🛋️", { "Material": "ABS plastic", "Dimensions": "15 × 15 × 38 cm", "Battery": "Up to 10 hours", "Colour": "White" }, { colors: ["White", "Black"] }),
      p("Wall Art", "Artscape Abstract Canvas Wall Painting (Set of 3)", "Artscape", 1499, 3999, "🖼️", { "Material": "Canvas, wooden frame", "Dimensions": "30 × 40 cm each", "Colour": "Multicolour" }, { deal: true }),
      p("Wall Art", "Artscape Metal Tree of Life Wall Décor", "Artscape", 1999, 3499, "🖼️", { "Material": "Iron, powder coated", "Dimensions": "60 × 60 cm", "Colour": "Gold" }),
    ],
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    name: "Appliances", slug: "appliances", icon: "🧊", color: "#0369a1",
    description: "Refrigerators, washing machines, ACs, microwaves, mixers, purifiers and fans.",
    filterKeys: ["Energy Rating", "Capacity"], sizeLabel: "Capacity", deliveryDays: [4, 7],
    defaults: { "Installation": "Free installation within 48 hours of delivery" },
    subs: {
      "Refrigerators": ["Inverter compressor — quiet and energy efficient", "Stabiliser-free operation", "Toughened glass shelves hold heavy utensils"],
      "Washing Machines": ["Fabric-friendly wash programmes", "In-built heater removes tough stains", "Child lock and delay start"],
      "Air Conditioners": ["Cools even at 52 °C outside", "Copper condenser for durability", "4-in-1 convertible cooling modes"],
      "Microwaves": ["Auto-cook menus for Indian recipes", "Grill and convection modes", "Child lock for safety"],
      "Mixer Grinders": ["Powerful motor grinds masalas in seconds", "Stainless steel jars with leak-proof lids", "Overload protection"],
      "Water Purifiers": ["Multi-stage RO + UV + UF purification", "Retains essential minerals", "Smart alerts for filter changes"],
      "Ceiling Fans": ["High air delivery for faster cooling", "Energy-efficient BLDC motor", "Remote control with speed and timer"],
    },
    reviewLines: ["Installation was done the next day and the technician was helpful.", "Very quiet and my electricity bill went down.", "Works perfectly — highly recommended."],
    products: [
      p("Refrigerators", "Frostline 253 L 3 Star Frost Free Double Door Refrigerator", "Frostline", 24990, 33990, "🧊", { "Capacity": "253 L", "Energy Rating": "3 Star", "Type": "Double door, frost free", "Dimensions": "55 × 63 × 160 cm", "Warranty": "1 year + 10 years on compressor" }, { colors: ["Silver", "Wine Floral"], deal: true }),
      p("Refrigerators", "Frostline 650 L Side-by-Side Inverter Refrigerator", "Frostline", 79990, 124990, "🧊", { "Capacity": "650 L", "Energy Rating": "3 Star", "Type": "Side-by-side", "Dimensions": "91 × 73 × 178 cm", "Warranty": "1 year + 10 years on compressor" }, { stock: 3, choice: true }),
      p("Refrigerators", "Frostline 190 L 4 Star Direct Cool Single Door Refrigerator", "Frostline", 15490, 19990, "🧊", { "Capacity": "190 L", "Energy Rating": "4 Star", "Type": "Single door, direct cool", "Dimensions": "53 × 62 × 128 cm", "Warranty": "1 year + 10 years on compressor" }),
      p("Washing Machines", "Washwell 8 kg 5 Star Front Load Washing Machine", "Washwell", 32990, 45990, "🧺", { "Capacity": "8 kg", "Energy Rating": "5 Star", "Type": "Front load, fully automatic", "Dimensions": "60 × 56 × 85 cm", "Warranty": "2 years + 10 years on motor" }, { deal: true }),
      p("Washing Machines", "Washwell 7 kg Semi-Automatic Top Load Washing Machine", "Washwell", 10490, 14990, "🧺", { "Capacity": "7 kg", "Energy Rating": "5 Star", "Type": "Semi-automatic, top load", "Dimensions": "78 × 46 × 93 cm", "Warranty": "2 years + 5 years on motor" }),
      p("Air Conditioners", "Coolbreeze 1.5 Ton 5 Star Inverter Split AC", "Coolbreeze", 38990, 62990, "❄️", { "Capacity": "1.5 Ton", "Energy Rating": "5 Star", "Type": "Split, inverter", "Condenser": "100% copper", "Dimensions": "Indoor 98 × 30 × 22 cm", "Warranty": "1 year + 10 years on compressor" }, { sizes: ["1 Ton", "1.5 Ton", "2 Ton"], sizePrices: [[32990, 51990], [38990, 62990], [46990, 72990]], deal: true }),
      p("Microwaves", "Heatwave 28 L Convection Microwave Oven", "Heatwave", 12990, 17990, "📦", { "Capacity": "28 L", "Type": "Convection", "Power": "900 W", "Dimensions": "52 × 46 × 31 cm", "Energy Rating": "Not rated" }),
      p("Mixer Grinders", "Grindmaster 750W Mixer Grinder with 3 Jars", "Grindmaster", 2999, 5499, "🥤", { "Power": "750 W", "Capacity": "1.5 L, 1 L, 0.4 L jars", "Speed": "3 + pulse", "Warranty": "2 years + 5 years on motor" }, { colors: ["White/Blue", "Black"], deal: true }),
      p("Water Purifiers", "PureFlow RO + UV + UF Water Purifier 8 L", "PureFlow", 9999, 18999, "💧", { "Capacity": "8 L storage", "Purification": "RO + UV + UF + Mineral", "Dimensions": "37 × 26 × 51 cm", "Installation": "Free installation and demo" }),
      p("Ceiling Fans", "Airflo BLDC 1200 mm Ceiling Fan with Remote", "Airflo", 3299, 5499, "🌀", { "Sweep": "1200 mm", "Power": "28 W BLDC", "Energy Rating": "5 Star", "Speed": "5 speeds + boost" }, { colors: ["White", "Brown", "Matt Black"], isNew: true }),
      p("Ceiling Fans", "Airflo Classic 1200 mm High-Speed Ceiling Fan", "Airflo", 1699, 2799, "🌀", { "Sweep": "1200 mm", "Power": "75 W", "Energy Rating": "1 Star", "Speed": "4 speeds" }, { colors: ["White", "Ivory"] }),
    ],
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    name: "Beauty & Personal Care", slug: "beauty-personal-care", icon: "💄", color: "#be185d",
    description: "Skincare, makeup, perfumes, hair care, shampoos, trimmers and hair dryers.",
    filterKeys: ["Suitable For", "Quantity"], sizeLabel: "Quantity", deliveryDays: [2, 4],
    defaults: { "Country of Origin": "India", "Cruelty Free": "Yes" },
    subs: {
      "Skincare": ["Dermatologically tested and non-comedogenic", "Lightweight, fast-absorbing texture", "Free from parabens and mineral oil"],
      "Makeup": ["Long-wear formula that lasts up to 12 hours", "Smudge-proof and transfer-resistant", "Enriched with vitamin E"],
      "Perfumes": ["Long-lasting fragrance for up to 8 hours", "Elegant bottle — perfect for gifting", "Skin-safe, alcohol-balanced formula"],
      "Hair Care": ["Reduces frizz and adds shine", "Strengthens hair from root to tip", "Free from sulphates and silicones"],
      "Shampoos": ["Gentle cleansing for daily use", "Reduces hair fall in 4 weeks with regular use", "Fresh, mild fragrance"],
      "Trimmers": ["Self-sharpening stainless steel blades", "40 length settings with precision dial", "90 minutes of cordless use"],
      "Hair Dryers": ["Ionic technology for smooth, frizz-free hair", "Two heat and speed settings with cool shot", "Foldable handle for travel"],
    },
    reviewLines: ["Suits my skin perfectly with no irritation.", "A little goes a long way — great value.", "The fragrance lasts the whole day."],
    products: [
      p("Skincare", "GlowVeda 10% Niacinamide Face Serum", "GlowVeda", 499, 699, "🧴", { "Suitable For": "Oily Skin / Combination Skin", "Quantity": "30 ml", "Key Ingredient": "Niacinamide, Zinc" }, { deal: true, choice: true }),
      p("Skincare", "GlowVeda Vitamin C Brightening Moisturiser SPF 30", "GlowVeda", 399, 549, "🧴", { "Suitable For": "All Skin Types", "Quantity": "50 g", "Key Ingredient": "Vitamin C, Hyaluronic acid" }),
      p("Skincare", "PureLeaf Sunscreen SPF 50 PA++++ Gel", "PureLeaf", 349, 499, "☀️", { "Suitable For": "Oily Skin / Sensitive Skin", "Quantity": "50 g", "Key Ingredient": "Broad-spectrum UV filters" }, { isNew: true }),
      p("Makeup", "Velvetique Matte Liquid Lipstick (Set of 3)", "Velvetique", 599, 1299, "💄", { "Suitable For": "All Skin Types", "Quantity": "3 × 4 ml", "Finish": "Matte" }, { colors: ["Nudes", "Reds", "Berries"], deal: true }),
      p("Makeup", "Velvetique HD Liquid Foundation SPF 15", "Velvetique", 549, 899, "🎨", { "Suitable For": "Normal Skin / Oily Skin", "Quantity": "30 ml", "Finish": "Natural matte" }, { colors: ["Ivory", "Beige", "Honey", "Caramel"] }),
      p("Perfumes", "Aurum Noir Eau de Parfum for Men 100 ml", "Aurum", 899, 2499, "🧴", { "Suitable For": "Men", "Quantity": "100 ml", "Fragrance Notes": "Oud, amber, leather" }),
      p("Perfumes", "Aurum Bloom Eau de Parfum for Women 100 ml", "Aurum", 999, 2499, "🌸", { "Suitable For": "Women", "Quantity": "100 ml", "Fragrance Notes": "Rose, jasmine, vanilla" }, { deal: true }),
      p("Hair Care", "PureLeaf Onion & Redensyl Hair Oil", "PureLeaf", 299, 449, "🫙", { "Suitable For": "All Hair Types", "Quantity": "200 ml", "Key Ingredient": "Onion, Redensyl" }, { sizes: ["100 ml", "200 ml"], sizePrices: [[199, 299], [299, 449]] }),
      p("Shampoos", "PureLeaf Anti-Dandruff Tea Tree Shampoo", "PureLeaf", 349, 499, "🧴", { "Suitable For": "Oily Scalp / Dandruff", "Quantity": "340 ml", "Key Ingredient": "Tea tree, Salicylic acid" }),
      p("Shampoos", "GlowVeda Keratin Smooth Shampoo and Conditioner Combo", "GlowVeda", 549, 899, "🧴", { "Suitable For": "Frizzy Hair / Dry Hair", "Quantity": "2 × 250 ml", "Key Ingredient": "Keratin, Argan oil" }),
      p("Trimmers", "Groomex Pro Beard Trimmer with 40 Length Settings", "Groomex", 1199, 2499, "🪒", { "Suitable For": "Men", "Quantity": "1 trimmer + 4 combs", "Battery": "90 minutes, USB-C" }, { deal: true }),
      p("Hair Dryers", "Groomex Ionic 1600W Foldable Hair Dryer", "Groomex", 1099, 1999, "💨", { "Suitable For": "All Hair Types", "Quantity": "1 dryer + nozzle", "Power": "1600 W" }, { colors: ["Pink", "Black"], stock: 5 }),
    ],
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    name: "Health & Fitness", slug: "health-fitness", icon: "🏋️", color: "#15803d",
    description: "Yoga mats, dumbbells, protein powder, fitness bands and weighing scales.",
    filterKeys: ["Ideal For", "Material"], sizeLabel: "Size", deliveryDays: [2, 4],
    subs: {
      "Yoga Mats": ["Extra-thick cushioning protects knees and joints", "Anti-slip texture on both sides", "Comes with a carry strap"],
      "Dumbbells": ["Rust-proof coating for long life", "Hexagonal shape stops rolling", "Ergonomic knurled grip"],
      "Protein & Nutrition": ["High-quality protein for muscle recovery", "Lab-tested for purity", "Mixes easily without lumps"],
      "Fitness Bands": ["24×7 heart-rate and sleep tracking", "Up to 14 days of battery life", "Water resistant for swimming"],
      "Weighing Scales": ["High-precision sensors accurate to 100 g", "Large, easy-to-read display", "Auto on/off saves battery"],
    },
    reviewLines: ["Great quality — I use it every morning.", "Noticeably helped my workout routine.", "Accurate and easy to use."],
    products: [
      p("Yoga Mats", "FlexFit Premium 6mm Anti-Slip Yoga Mat", "FlexFit", 599, 1499, "🧘", { "Ideal For": "Yoga / Home Workout", "Material": "TPE", "Dimensions": "183 × 61 cm", "Thickness": "6 mm" }, { colors: ["Purple", "Teal", "Black"], deal: true, choice: true }),
      p("Yoga Mats", "FlexFit Natural Cork Yoga Mat 4mm", "FlexFit", 1999, 3499, "🧘", { "Ideal For": "Yoga", "Material": "Cork, natural rubber", "Dimensions": "183 × 61 cm", "Thickness": "4 mm" }, { isNew: true }),
      p("Dumbbells", "IronCore Hex Rubber Dumbbells (Pair)", "IronCore", 1499, 2999, "🏋️", { "Ideal For": "Gym / Home Workout", "Material": "Rubber-coated cast iron" }, { sizes: ["2 × 5 kg", "2 × 7.5 kg", "2 × 10 kg"], sizeLabel: "Weight", sizePrices: [[1499, 2999], [2199, 3999], [2899, 4999]] }),
      p("Dumbbells", "IronCore Adjustable Dumbbell Set 20 kg with Rods", "IronCore", 1999, 3999, "🏋️", { "Ideal For": "Home Workout", "Material": "PVC-coated plates, chrome rods", "Weight": "20 kg total" }, { deal: true }),
      p("Protein & Nutrition", "MuscleFuel 100% Whey Protein 1 kg (Chocolate)", "MuscleFuel", 2199, 3499, "🥛", { "Ideal For": "Gym / Muscle Gain", "Material": "Whey concentrate + isolate", "Protein per Serving": "24 g", "Diet": "Vegetarian" }, { sizes: ["1 kg", "2 kg"], sizeLabel: "Weight", sizePrices: [[2199, 3499], [3999, 6499]] }),
      p("Protein & Nutrition", "MuscleFuel Plant Protein Powder 500 g (Vanilla)", "MuscleFuel", 1299, 1999, "🌱", { "Ideal For": "Vegan / Fitness", "Material": "Pea and brown rice protein", "Protein per Serving": "22 g", "Diet": "Vegan" }),
      p("Protein & Nutrition", "VitaDay Multivitamin for Men and Women (60 Tablets)", "VitaDay", 449, 799, "💊", { "Ideal For": "Daily Wellness", "Material": "Tablets", "Count": "60" }, { deal: true }),
      p("Fitness Bands", "Pulsefit Band 5 Fitness Tracker with AMOLED", "Pulsefit", 1799, 3999, "⌚", { "Ideal For": "Running / Daily Tracking", "Material": "Silicone strap", "Battery": "14 days", "Water Resistance": "5 ATM" }, { colors: ["Black", "Mint"] }),
      p("Weighing Scales", "BodyCheck Smart Body Fat Weighing Scale", "BodyCheck", 1299, 2999, "⚖️", { "Ideal For": "Home", "Material": "Tempered glass", "Capacity": "180 kg", "Features": "13 body metrics via app" }, { deal: true }),
      p("Weighing Scales", "BodyCheck Digital Bathroom Scale", "BodyCheck", 599, 1299, "⚖️", { "Ideal For": "Home", "Material": "Tempered glass", "Capacity": "180 kg" }, { stock: 5 }),
      p("Dumbbells", "IronCore Resistance Bands Set (5 Levels)", "IronCore", 499, 1199, "🎽", { "Ideal For": "Home Workout / Physiotherapy", "Material": "Natural latex", "Set Contents": "5 bands, handles, door anchor" }),
    ],
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    name: "Sports & Outdoors", slug: "sports-outdoors", icon: "🏏", color: "#166534",
    description: "Cricket, football, badminton, cycles, camping gear and sports shoes.",
    filterKeys: ["Sport", "Size"], sizeLabel: "Size", deliveryDays: [2, 5],
    subs: {
      "Cricket": ["Match-grade quality for club and school players", "Well-balanced for powerful shots", "Comes with a protective cover"],
      "Football": ["Machine-stitched for durability", "Consistent bounce and flight", "Suitable for grass and turf"],
      "Badminton": ["Lightweight frame for quick swings", "Pre-strung at optimal tension", "Includes a full cover"],
      "Cycles": ["Sturdy steel frame with rust-proof paint", "Dual disc brakes for safe stopping", "Comes 85% pre-assembled"],
      "Camping": ["Waterproof with taped seams", "Sets up in under 10 minutes", "Packs into a compact carry bag"],
      "Sports Shoes": ["Lightweight, cushioned sole for running and training", "Breathable mesh keeps feet cool", "Non-marking, high-grip outsole"],
    },
    reviewLines: ["Good quality for practice and matches.", "My son loves it — very sturdy.", "Great value compared to shops near me."],
    products: [
      p("Cricket", "WillowKing English Willow Cricket Bat (Full Size)", "WillowKing", 3999, 6999, "🏏", { "Sport": "Cricket", "Material": "English willow, Grade 3", "Weight": "1.15-1.20 kg", "Size": "Full size (SH)" }, { choice: true }),
      p("Cricket", "WillowKing Kashmir Willow Tennis Ball Bat", "WillowKing", 999, 1999, "🏏", { "Sport": "Cricket", "Material": "Kashmir willow" }, { sizes: ["Size 4", "Size 5", "Size 6", "Full"], deal: true }),
      p("Cricket", "WillowKing Leather Cricket Ball (Pack of 2)", "WillowKing", 699, 1199, "🔴", { "Sport": "Cricket", "Material": "Alum-tanned leather", "Weight": "156 g" }),
      p("Football", "GoalPro FIFA-Grade Match Football Size 5", "GoalPro", 899, 1999, "⚽", { "Sport": "Football", "Material": "PU, machine-stitched", "Size": "5" }, { sizes: ["3", "4", "5"], deal: true }),
      p("Badminton", "Shuttlix Aluminium Badminton Racquet Set with Shuttles", "Shuttlix", 799, 1599, "🏸", { "Sport": "Badminton", "Material": "Aluminium", "Set Contents": "2 racquets, 3 shuttles, cover" }),
      p("Badminton", "Shuttlix Carbon Pro Badminton Racquet (Strung)", "Shuttlix", 1999, 3999, "🏸", { "Sport": "Badminton", "Material": "Full carbon graphite", "Weight": "84 g (4U)" }, { colors: ["Red", "Blue"] }),
      p("Cycles", "Roadrunner 26T Mountain Bike, 21-Speed", "Roadrunner", 11999, 18999, "🚵", { "Sport": "Cycling", "Material": "Steel frame", "Wheel Size": "26 inch", "Gears": "21-speed" }, { colors: ["Black/Red", "Grey/Green"], deal: true }),
      p("Cycles", "Roadrunner Kids' Cycle 16T with Training Wheels", "Roadrunner", 4499, 6999, "🚲", { "Sport": "Cycling", "Material": "Steel frame", "Wheel Size": "16 inch", "Age Group": "4-7 years" }, { colors: ["Pink", "Blue"] }),
      p("Camping", "Trailhawk 4-Person Waterproof Camping Tent", "Trailhawk", 3499, 6999, "⛺", { "Sport": "Camping", "Material": "Polyester, 2000 mm waterproof", "Capacity": "4 persons", "Weight": "3.2 kg" }, { stock: 5 }),
      p("Camping", "Trailhawk 50L Trekking Backpack with Rain Cover", "Trailhawk", 1999, 3999, "🎒", { "Sport": "Trekking", "Material": "Ripstop nylon", "Capacity": "50 L" }, { colors: ["Orange", "Olive"], isNew: true }),
      p("Sports Shoes", "StrideMax Unisex Court Training Shoes", "StrideMax", 1699, 3499, "👟", { "Sport": "Badminton / Training", "Material": "Mesh, synthetic", "Sole": "Non-marking rubber" }, { colors: ["White/Blue", "Black"], sizes: SHOE_M }),
    ],
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    name: "Books", slug: "books", icon: "📚", color: "#92400e",
    description: "Fiction, non-fiction, self-help, exam preparation and children's books.",
    filterKeys: ["Author", "Language", "Format"], sizeLabel: "Format", deliveryDays: [2, 4],
    defaults: { "Country of Origin": "India" },
    subs: {
      "Fiction": ["A gripping story you won't want to put down", "Richly drawn characters and settings", "Perfect for weekend reading"],
      "Non-Fiction": ["Well researched and clearly written", "Practical insights with real examples", "Notes and index for easy reference"],
      "Self-Help": ["Simple, actionable steps you can start today", "Short chapters that are easy to finish", "Exercises at the end of every chapter"],
      "Exam Preparation": ["Covers the complete latest syllabus", "Solved previous-year papers with explanations", "Practice tests with answer keys"],
      "Children's Books": ["Colourful illustrations on every page", "Large, easy-to-read text", "Builds reading habits and imagination"],
    },
    reviewLines: ["Couldn't put it down — finished it in two days.", "Paper and print quality are very good.", "Well explained and easy to follow."],
    products: [
      p("Fiction", "The Monsoon Letters — A Novel", "Inkwell Press", 299, 499, "📖", { "Author": "Meera Kulkarni", "Publisher": "Inkwell Press", "Language": "English", "Pages": "352", "ISBN": "978-93-00000-01-1" }, { sizes: ["Paperback", "Hardcover"], sizePrices: [[299, 499], [549, 799]], choice: true }),
      p("Fiction", "Shadows over Shimla — A Mystery Thriller", "Inkwell Press", 249, 399, "🕵️", { "Author": "Arjun Sethi", "Publisher": "Inkwell Press", "Language": "English", "Pages": "288", "ISBN": "978-93-00000-02-8" }, { sizes: ["Paperback", "Kindle-style eBook"], sizePrices: [[249, 399], [149, 299]], deal: true }),
      p("Fiction", "Kagaz ki Kashti — Kahani Sangrah", "Sahitya Ghar", 199, 299, "📕", { "Author": "Ravi Shankar Mishra", "Publisher": "Sahitya Ghar", "Language": "Hindi", "Pages": "224", "ISBN": "978-93-00000-03-5" }, { sizes: ["Paperback"] }),
      p("Non-Fiction", "Chai, Code and Capital: India's Startup Story", "Northstar Books", 399, 699, "📘", { "Author": "Kavya Raman", "Publisher": "Northstar Books", "Language": "English", "Pages": "320", "ISBN": "978-93-00000-04-2" }, { sizes: ["Paperback", "Hardcover"], sizePrices: [[399, 699], [699, 999]], isNew: true }),
      p("Non-Fiction", "Rivers of the Subcontinent: A Natural History", "Northstar Books", 549, 899, "🌊", { "Author": "Dr. Imran Qureshi", "Publisher": "Northstar Books", "Language": "English", "Pages": "416", "ISBN": "978-93-00000-05-9" }, { sizes: ["Hardcover"] }),
      p("Self-Help", "The 5 AM Habit: Small Steps to a Better Day", "Northstar Books", 249, 399, "🌅", { "Author": "Nikhil Arora", "Publisher": "Northstar Books", "Language": "English", "Pages": "208", "ISBN": "978-93-00000-06-6" }, { sizes: ["Paperback"], deal: true }),
      p("Self-Help", "Money Made Simple: Personal Finance for Indians", "Northstar Books", 299, 499, "💰", { "Author": "Sunita Menon", "Publisher": "Northstar Books", "Language": "English / Hindi", "Pages": "256", "ISBN": "978-93-00000-07-3" }, { sizes: ["Paperback"] }),
      p("Exam Preparation", "Quantitative Aptitude for Competitive Exams (2026 Edition)", "Examcraft", 549, 795, "🧮", { "Author": "R. K. Venkatesh", "Publisher": "Examcraft", "Language": "English", "Pages": "864", "ISBN": "978-93-00000-08-0" }, { sizes: ["Paperback"], deal: true }),
      p("Exam Preparation", "General Studies Manual for Civil Services Prelims", "Examcraft", 899, 1295, "📗", { "Author": "Examcraft Editorial Board", "Publisher": "Examcraft", "Language": "English / Hindi", "Pages": "1240", "ISBN": "978-93-00000-09-7" }, { sizes: ["Paperback"] }),
      p("Exam Preparation", "NEET Biology Chapter-wise Solved Papers", "Examcraft", 499, 750, "🧬", { "Author": "Dr. Pooja Nair", "Publisher": "Examcraft", "Language": "English", "Pages": "640", "ISBN": "978-93-00000-10-3" }, { sizes: ["Paperback"], stock: 4 }),
      p("Children's Books", "Tinku the Tiger Goes to School (Picture Book)", "Little Owl Books", 149, 249, "🐯", { "Author": "Anjali Bose", "Publisher": "Little Owl Books", "Language": "English", "Pages": "32", "Age Group": "3-6 years", "ISBN": "978-93-00000-11-0" }, { sizes: ["Paperback", "Board Book"], sizePrices: [[149, 249], [249, 399]] }),
      p("Children's Books", "My First 1000 Words — Hindi and English", "Little Owl Books", 299, 499, "🔤", { "Author": "Little Owl Editorial Team", "Publisher": "Little Owl Books", "Language": "English / Hindi", "Pages": "64", "Age Group": "2-5 years", "ISBN": "978-93-00000-12-7" }, { sizes: ["Hardcover"], deal: true }),
    ],
  },
  // 14 ────────────────────────────────────────────────────────────
  {
    name: "Toys & Games", slug: "toys-games", icon: "🧩", color: "#c2410c",
    description: "Board games, building blocks, remote-control cars, soft toys and puzzles.",
    filterKeys: ["Age Group"], sizeLabel: "Size", deliveryDays: [2, 4],
    defaults: { "Safety": "Non-toxic, BIS-certified materials" },
    subs: {
      "Board Games": ["Fun for the whole family — 2 to 6 players", "Builds strategy and counting skills", "Sturdy board and pieces"],
      "Building Blocks": ["Compatible with major block brands", "Encourages creativity and motor skills", "Comes in a storage box"],
      "Remote Control Toys": ["Rechargeable battery with USB charging", "Responsive 2.4 GHz remote", "Shock-absorbing body for rough play"],
      "Soft Toys": ["Super-soft, skin-friendly plush", "Hypoallergenic filling", "Securely stitched for safety"],
      "Puzzles": ["Thick, precisely cut pieces that fit snugly", "Develops patience and problem solving", "Beautiful artwork to display"],
    },
    reviewLines: ["My kids play with it every day.", "Great quality pieces and bright colours.", "A perfect birthday gift."],
    products: [
      p("Board Games", "Playnest Business Tycoon Board Game", "Playnest", 599, 999, "🎲", { "Age Group": "8+ years", "Players": "2-6", "Set Contents": "Board, cards, money, tokens" }, { deal: true, choice: true }),
      p("Board Games", "Playnest Ludo and Snakes & Ladders 2-in-1 Wooden Board", "Playnest", 349, 599, "🎲", { "Age Group": "4+ years", "Players": "2-4", "Material": "Wood" }),
      p("Board Games", "Playnest Word Wizard Family Spelling Game", "Playnest", 449, 799, "🔠", { "Age Group": "7+ years", "Players": "2-4" }, { isNew: true }),
      p("Building Blocks", "Brickly City Builders Set (520 Pieces)", "Brickly", 1499, 2999, "🧱", { "Age Group": "6+ years", "Pieces": "520", "Material": "ABS plastic" }, { deal: true }),
      p("Building Blocks", "Brickly My First Big Blocks (60 Pieces)", "Brickly", 699, 1299, "🧱", { "Age Group": "2-5 years", "Pieces": "60", "Material": "ABS plastic" }),
      p("Remote Control Toys", "Zoomix 4WD Off-Road RC Monster Truck", "Zoomix", 1999, 3999, "🚙", { "Age Group": "8+ years", "Speed": "25 km/h", "Battery": "Rechargeable, 20 min" }, { colors: ["Red", "Blue"], deal: true }),
      p("Remote Control Toys", "Zoomix Stunt Car with 360° Rotation", "Zoomix", 999, 1999, "🏎️", { "Age Group": "5+ years", "Speed": "12 km/h", "Battery": "Rechargeable, 25 min" }),
      p("Remote Control Toys", "Zoomix Mini Drone with HD Camera for Beginners", "Zoomix", 2499, 4999, "🚁", { "Age Group": "12+ years", "Flight Time": "12 minutes", "Camera": "720p HD" }, { stock: 4 }),
      p("Soft Toys", "Cuddlesoft Teddy Bear 3 ft", "Cuddlesoft", 899, 1999, "🧸", { "Age Group": "3+ years", "Height": "90 cm", "Material": "Polyester plush" }, { colors: ["Brown", "Pink", "White"] }),
      p("Soft Toys", "Cuddlesoft Unicorn Plush Toy 30 cm", "Cuddlesoft", 399, 799, "🦄", { "Age Group": "2+ years", "Height": "30 cm", "Material": "Polyester plush" }),
      p("Puzzles", "Puzzlr Incredible India Jigsaw Puzzle (1000 Pieces)", "Puzzlr", 599, 999, "🧩", { "Age Group": "12+ years", "Pieces": "1000", "Finished Size": "68 × 49 cm" }, { deal: true }),
      p("Puzzles", "Puzzlr Wooden Shape Sorter Puzzle for Toddlers", "Puzzlr", 349, 699, "🧩", { "Age Group": "1-3 years", "Pieces": "12", "Material": "Wood" }),
    ],
  },
  // 15 ────────────────────────────────────────────────────────────
  {
    name: "Grocery & Gourmet", slug: "grocery-gourmet", icon: "🛒", color: "#4d7c0f",
    description: "Atta, rice, dal, cooking oil, spices, snacks, tea and coffee, and dry fruits.",
    filterKeys: ["Diet", "Pack Size"], sizeLabel: "Pack Size", deliveryDays: [1, 2],
    defaults: { "Country of Origin": "India", "Storage": "Store in a cool, dry place" },
    subs: {
      "Atta & Flours": ["Stone-ground for soft, fluffy rotis", "Made from select whole wheat", "No maida added"],
      "Rice": ["Aged grains for better aroma and texture", "Long grains that don't stick", "Sortex cleaned and stone-free"],
      "Dals & Pulses": ["Unpolished and rich in protein", "Cooks quickly and evenly", "Hygienically cleaned and packed"],
      "Cooking Oil": ["Light and healthy for everyday cooking", "Rich in natural antioxidants", "No artificial preservatives"],
      "Spices": ["Hand-picked, sun-dried spices", "Ground in small batches for freshness", "No added colours"],
      "Snacks": ["Crunchy and full of flavour", "Made with real ingredients", "Resealable pack keeps it fresh"],
      "Tea & Coffee": ["Rich aroma and bold flavour", "Sourced from select estates", "Vacuum-sealed for freshness"],
      "Dry Fruits": ["Premium handpicked quality", "Rich in protein and fibre", "Packed in resealable pouches"],
    },
    reviewLines: ["Fresh stock with a long expiry date.", "Tastes just like the brand we used to buy locally.", "Good packaging and quick delivery."],
    products: [
      p("Atta & Flours", "FarmGold Whole Wheat Chakki Atta", "FarmGold", 289, 349, "🌾", { "Diet": "Veg", "Type": "Whole wheat", "Shelf Life": "3 months" }, { sizes: ["1 kg", "5 kg", "10 kg"], sizePrices: [[65, 78], [289, 349], [549, 680]], choice: true }),
      p("Rice", "Royal Harvest Premium Aged Basmati Rice", "Royal Harvest", 649, 899, "🍚", { "Diet": "Veg", "Type": "Basmati", "Shelf Life": "18 months" }, { sizes: ["1 kg", "5 kg"], sizePrices: [[149, 199], [649, 899]], deal: true }),
      p("Rice", "Royal Harvest Sona Masoori Rice", "Royal Harvest", 349, 449, "🍚", { "Diet": "Veg", "Type": "Sona Masoori", "Shelf Life": "12 months" }, { sizes: ["5 kg", "10 kg"], sizePrices: [[349, 449], [669, 850]] }),
      p("Dals & Pulses", "FarmGold Unpolished Toor Dal", "FarmGold", 89, 120, "🫘", { "Diet": "Veg", "Type": "Toor / Arhar", "Shelf Life": "9 months" }, { sizes: ["500 g", "1 kg", "5 kg"], sizePrices: [[89, 120], [169, 225], [799, 1050]], deal: true }),
      p("Cooking Oil", "Golden Drop Cold Pressed Groundnut Oil", "Golden Drop", 299, 399, "🫒", { "Diet": "Veg", "Type": "Cold pressed groundnut", "Shelf Life": "6 months" }, { sizes: ["1 L", "5 L"], sizePrices: [[299, 399], [1399, 1899]] }),
      p("Spices", "Spice Route Kitchen King Masala 100 g (Pack of 2)", "Spice Route", 149, 190, "🌶️", { "Diet": "Veg", "Net Quantity": "200 g", "Shelf Life": "12 months" }, { sizes: ["200 g"] }),
      p("Spices", "Spice Route Kashmiri Red Chilli Powder", "Spice Route", 119, 150, "🌶️", { "Diet": "Veg", "Net Quantity": "250 g", "Shelf Life": "12 months" }, { sizes: ["250 g", "500 g"], sizePrices: [[119, 150], [219, 280]], isNew: true }),
      p("Snacks", "Crunchies Roasted Makhana Peri Peri (Pack of 3)", "Crunchies", 249, 375, "🥜", { "Diet": "Veg", "Net Quantity": "3 × 70 g", "Shelf Life": "6 months" }, { sizes: ["210 g"], deal: true }),
      p("Snacks", "Crunchies Chicken Seekh Kebab Ready-to-Fry 500 g", "Crunchies", 299, 375, "🍢", { "Diet": "Non-Veg", "Net Quantity": "500 g", "Storage": "Keep frozen at −18 °C", "Shelf Life": "9 months frozen" }, { sizes: ["500 g"] }),
      p("Tea & Coffee", "Hilltop Assam Gold CTC Tea", "Hilltop", 449, 599, "🍵", { "Diet": "Veg", "Type": "CTC", "Origin": "Assam", "Shelf Life": "12 months" }, { sizes: ["250 g", "500 g", "1 kg"], sizePrices: [[129, 165], [239, 310], [449, 599]] }),
      p("Tea & Coffee", "Hilltop South Indian Filter Coffee (80:20 Chicory)", "Hilltop", 249, 320, "☕", { "Diet": "Veg", "Type": "Filter coffee", "Origin": "Coorg", "Shelf Life": "9 months" }, { sizes: ["500 g"] }),
      p("Dry Fruits", "NutriMix California Almonds", "NutriMix", 449, 650, "🌰", { "Diet": "Veg", "Type": "Almonds", "Shelf Life": "9 months" }, { sizes: ["250 g", "500 g", "1 kg"], sizePrices: [[239, 340], [449, 650], [869, 1250]], deal: true }),
    ],
  },
  // 16 ────────────────────────────────────────────────────────────
  {
    name: "Pet Supplies", slug: "pet-supplies", icon: "🐾", color: "#a16207",
    description: "Dog food, cat food, pet toys, beds, leashes and collars.",
    filterKeys: ["Pet Type", "Size"], sizeLabel: "Size", deliveryDays: [2, 4],
    subs: {
      "Dog Food": ["Complete and balanced nutrition", "Real meat as the first ingredient", "Supports healthy skin and a shiny coat"],
      "Cat Food": ["High-protein recipe cats love", "Taurine for healthy eyes and heart", "Helps reduce hairballs"],
      "Pet Toys": ["Non-toxic, chew-safe material", "Keeps pets active and entertained", "Easy to clean"],
      "Pet Beds": ["Orthopaedic foam supports joints", "Removable, washable cover", "Anti-skid base"],
      "Leashes & Collars": ["Strong nylon webbing with reflective stitching", "Padded handle for a comfortable grip", "Rust-proof metal hooks"],
    },
    reviewLines: ["My dog absolutely loves it!", "Good quality and my cat took to it immediately.", "Sturdy and well made."],
    products: [
      p("Dog Food", "Pawsome Adult Dog Dry Food — Chicken & Rice", "Pawsome", 1299, 1650, "🐕", { "Pet Type": "Dog", "Life Stage": "Adult", "Diet": "Non-Veg" }, { sizes: ["3 kg", "10 kg"], sizeLabel: "Pack Size", sizePrices: [[1299, 1650], [3699, 4600]], deal: true, choice: true }),
      p("Dog Food", "Pawsome Puppy Starter Food — Milk & Chicken", "Pawsome", 699, 899, "🐶", { "Pet Type": "Dog", "Life Stage": "Puppy", "Diet": "Non-Veg" }, { sizes: ["1.2 kg", "3 kg"], sizeLabel: "Pack Size", sizePrices: [[699, 899], [1599, 1999]] }),
      p("Dog Food", "Pawsome Vegetarian Dog Biscuits 900 g", "Pawsome", 299, 399, "🦴", { "Pet Type": "Dog", "Life Stage": "All ages", "Diet": "Veg" }),
      p("Cat Food", "Whiskerly Adult Cat Dry Food — Ocean Fish", "Whiskerly", 899, 1150, "🐈", { "Pet Type": "Cat", "Life Stage": "Adult", "Diet": "Non-Veg" }, { sizes: ["1.2 kg", "3 kg"], sizeLabel: "Pack Size", sizePrices: [[899, 1150], [1999, 2550]] }),
      p("Cat Food", "Whiskerly Wet Cat Food Tuna in Gravy (Pack of 12)", "Whiskerly", 599, 780, "🐟", { "Pet Type": "Cat", "Life Stage": "Adult", "Diet": "Non-Veg", "Net Quantity": "12 × 70 g" }, { deal: true }),
      p("Pet Toys", "Pawsome Rope Chew Toy Set (Pack of 5)", "Pawsome", 399, 799, "🪢", { "Pet Type": "Dog", "Material": "Cotton rope" }),
      p("Pet Toys", "Whiskerly Interactive Feather Wand and Ball Set", "Whiskerly", 299, 599, "🪶", { "Pet Type": "Cat", "Material": "Feathers, plastic" }, { isNew: true }),
      p("Pet Beds", "SnoozePaws Orthopaedic Pet Bed", "SnoozePaws", 1499, 2999, "🛏️", { "Pet Type": "Dog / Cat", "Material": "Memory foam, velvet cover" }, { sizes: ["S", "M", "L"], sizePrices: [[1199, 2499], [1499, 2999], [1999, 3999]], colors: ["Grey", "Brown"] }),
      p("Pet Beds", "SnoozePaws Round Donut Calming Bed for Cats", "SnoozePaws", 899, 1799, "🐱", { "Pet Type": "Cat", "Material": "Faux fur" }, { colors: ["Cream", "Pink"], stock: 4 }),
      p("Leashes & Collars", "TrailTail Reflective Dog Leash and Collar Set", "TrailTail", 449, 899, "🦮", { "Pet Type": "Dog", "Material": "Nylon" }, { sizes: ["S", "M", "L"], colors: ["Red", "Blue", "Black"], deal: true }),
      p("Leashes & Collars", "TrailTail No-Pull Dog Harness", "TrailTail", 699, 1399, "🦮", { "Pet Type": "Dog", "Material": "Breathable mesh, nylon" }, { sizes: ["S", "M", "L", "XL"], colors: ["Orange", "Black"] }),
    ],
  },
  // 17 ────────────────────────────────────────────────────────────
  {
    name: "Car & Bike Accessories", slug: "car-bike-accessories", icon: "🏍️", color: "#374151",
    description: "Helmets, car vacuum cleaners, seat covers, bike covers and car chargers.",
    filterKeys: ["Vehicle Type", "Size"], sizeLabel: "Size", deliveryDays: [2, 4],
    defaults: { "Warranty": "6 months manufacturer warranty" },
    subs: {
      "Helmets": ["ISI and DOT certified for safety", "Scratch-resistant clear visor", "Removable, washable inner lining"],
      "Car Vacuum Cleaners": ["Powerful suction picks up dust and crumbs", "Washable HEPA filter", "Long cable reaches every corner"],
      "Seat Covers": ["Custom-fit for a snug look", "Breathable, easy-to-clean fabric", "Airbag-compatible stitching"],
      "Bike Covers": ["Waterproof and UV-resistant", "Elastic hem for a tight fit", "Comes with a storage pouch"],
      "Car Chargers": ["Fast charges two devices at once", "Smart protection against overheating", "Compact, flush-fit design"],
    },
    reviewLines: ["Fits my vehicle perfectly.", "Good quality for the price.", "Very useful for daily commutes."],
    products: [
      p("Helmets", "RideSafe Full Face Helmet with Clear Visor (ISI)", "RideSafe", 1499, 2999, "🪖", { "Vehicle Type": "Bike", "Certification": "ISI, DOT", "Weight": "1.35 kg" }, { sizes: ["M (57-58 cm)", "L (59-60 cm)", "XL (61-62 cm)"], colors: ["Matt Black", "Gloss White", "Red"], deal: true, choice: true }),
      p("Helmets", "RideSafe Open Face Helmet with Sun Visor", "RideSafe", 899, 1599, "🪖", { "Vehicle Type": "Bike / Scooter", "Certification": "ISI", "Weight": "1.0 kg" }, { sizes: ["M (57-58 cm)", "L (59-60 cm)"], colors: ["Black", "Blue"] }),
      p("Car Vacuum Cleaners", "AutoMate 120W Car Vacuum Cleaner with HEPA Filter", "AutoMate", 1299, 2499, "🧹", { "Vehicle Type": "Car", "Power": "120 W", "Cable": "4.5 m, 12 V socket" }, { deal: true }),
      p("Car Vacuum Cleaners", "AutoMate Cordless Handheld Car Vacuum", "AutoMate", 2299, 3999, "🧹", { "Vehicle Type": "Car", "Battery": "25 minutes", "Suction": "8000 Pa" }, { isNew: true }),
      p("Seat Covers", "AutoMate Leatherette Car Seat Covers (Full Set)", "AutoMate", 3999, 7999, "💺", { "Vehicle Type": "Car", "Material": "PU leatherette", "Fits": "5-seater hatchbacks and sedans" }, { colors: ["Black/Red", "Beige", "Black"] }),
      p("Bike Covers", "ShieldPro Waterproof Bike Body Cover", "ShieldPro", 349, 799, "🏍️", { "Vehicle Type": "Bike / Scooter", "Material": "190T polyester" }, { sizes: ["Standard", "Large (300cc+)"], deal: true }),
      p("Bike Covers", "ShieldPro Car Body Cover for Hatchbacks", "ShieldPro", 899, 1999, "🚗", { "Vehicle Type": "Car", "Material": "Triple-layer, UV resistant" }, { sizes: ["Hatchback", "Sedan", "SUV"], sizePrices: [[899, 1999], [999, 2199], [1199, 2499]] }),
      p("Car Chargers", "Voltix 48W Dual Port Car Charger (USB-C PD + QC)", "Voltix", 699, 1499, "🔌", { "Vehicle Type": "Car / Bike", "Output": "48 W", "Ports": "1× USB-C, 1× USB-A" }),
      p("Car Chargers", "Voltix Magnetic Phone Mount for Car Dashboard", "Voltix", 499, 999, "📍", { "Vehicle Type": "Car", "Mount": "Dashboard / AC vent", "Rotation": "360°" }, { stock: 5 }),
      p("Helmets", "RideSafe Kids' Cycling Helmet", "RideSafe", 599, 1199, "⛑️", { "Vehicle Type": "Bicycle", "Certification": "EN 1078", "Age Group": "5-12 years" }, { colors: ["Blue", "Pink"] }),
      p("Car Vacuum Cleaners", "AutoMate Digital Tyre Inflator with Auto Cut-off", "AutoMate", 1999, 3499, "🛞", { "Vehicle Type": "Car / Bike", "Max Pressure": "150 PSI", "Power": "12 V" }, { deal: true }),
    ],
  },
  // 18 ────────────────────────────────────────────────────────────
  {
    name: "Stationery & Office", slug: "stationery-office", icon: "✏️", color: "#0e7490",
    description: "Notebooks, pens, art supplies, calculators, printers and office supplies.",
    filterKeys: ["Ideal For", "Pack Size"], sizeLabel: "Pack Size", deliveryDays: [1, 3],
    subs: {
      "Notebooks": ["Smooth, bleed-resistant 70 GSM paper", "Durable hard cover", "Ruled pages with margin"],
      "Pens": ["Smooth, skip-free writing", "Comfortable rubber grip", "Quick-drying, smudge-free ink"],
      "Art Supplies": ["Rich, highly pigmented colours", "Non-toxic and safe for kids", "Blends easily for shading"],
      "Calculators": ["Large, clear display", "Dual power: solar and battery", "Durable keys with tactile feedback"],
      "Printers": ["Low cost per page with ink tank system", "Wireless printing from phone and laptop", "Print, scan and copy"],
      "Office Supplies": ["Sturdy build for daily office use", "Keeps your desk neat and organised", "Great value multipack"],
    },
    reviewLines: ["Great quality — writes very smoothly.", "Perfect for my office desk.", "Kids love using these for school projects."],
    products: [
      p("Notebooks", "Scribbly A4 Hardbound Ruled Notebooks", "Scribbly", 299, 480, "📓", { "Ideal For": "School / Office", "Pages": "192 per notebook", "Paper": "70 GSM" }, { sizes: ["Pack of 3", "Pack of 6"], sizePrices: [[299, 480], [549, 960]], deal: true, choice: true }),
      p("Notebooks", "Scribbly Dotted Bullet Journal A5", "Scribbly", 349, 599, "📔", { "Ideal For": "Journaling", "Pages": "200", "Paper": "100 GSM" }, { colors: ["Black", "Sage", "Blush"], isNew: true }),
      p("Pens", "Inkflow Gel Pens 0.5 mm Blue (Pack of 10)", "Inkflow", 99, 150, "🖊️", { "Ideal For": "School / Office", "Ink": "Gel, 0.5 mm" }, { sizes: ["Pack of 10", "Pack of 25"], sizePrices: [[99, 150], [229, 375]] }),
      p("Pens", "Inkflow Premium Metal Fountain Pen Gift Set", "Inkflow", 599, 1199, "✒️", { "Ideal For": "Gifting / Office", "Ink": "Fountain, medium nib" }),
      p("Art Supplies", "ColorCraft Water Colour Set with Brushes (24 Shades)", "ColorCraft", 299, 499, "🎨", { "Ideal For": "Art / School", "Set Contents": "24 cakes, 3 brushes, palette" }, { deal: true }),
      p("Art Supplies", "ColorCraft Dual-Tip Brush Markers (48 Shades)", "ColorCraft", 799, 1499, "🖍️", { "Ideal For": "Art / Lettering", "Set Contents": "48 markers" }),
      p("Calculators", "Numero Scientific Calculator 417 Functions", "Numero", 699, 999, "🧮", { "Ideal For": "School / College", "Display": "2-line, 10+2 digits", "Power": "Battery" }, { deal: true }),
      p("Calculators", "Numero 12-Digit Desktop Calculator", "Numero", 349, 550, "🧮", { "Ideal For": "Office / Shop", "Display": "12 digits", "Power": "Solar + battery" }),
      p("Printers", "PrintPro Ink Tank All-in-One Wi-Fi Colour Printer", "PrintPro", 12499, 16999, "🖨️", { "Ideal For": "Home / Office", "Functions": "Print, scan, copy", "Connectivity": "Wi-Fi, USB", "Cost per Page": "10 paise (B/W)" }, { stock: 4 }),
      p("Printers", "PrintPro Mono Laser Printer", "PrintPro", 9999, 13999, "🖨️", { "Ideal For": "Office", "Functions": "Print", "Connectivity": "USB, Wi-Fi", "Speed": "22 pages per minute" }),
      p("Office Supplies", "DeskMate Office Essentials Kit (Stapler, Punch, Clips)", "DeskMate", 449, 899, "📎", { "Ideal For": "Office / Home", "Set Contents": "Stapler, punch, 500 pins, 100 clips" }, { deal: true }),
      p("Office Supplies", "DeskMate A4 Copier Paper 75 GSM (500 Sheets)", "DeskMate", 299, 399, "📄", { "Ideal For": "Office / Home", "Paper": "75 GSM" }, { sizes: ["1 Ream", "5 Reams"], sizePrices: [[299, 399], [1399, 1995]] }),
    ],
  },
];

export const demoReviewers = [
  "Priya Sharma", "Rahul Verma", "Ananya Iyer", "Karan Mehta", "Sneha Reddy", "Aditya Singh", "Fatima Khan", "Rohan Das",
  "Meenakshi Pillai", "Vikram Chauhan", "Neha Gupta", "Arjun Nair", "Pooja Joshi", "Siddharth Rao", "Kavita Bhatt", "Imran Sheikh",
  "Divya Menon", "Harpreet Kaur", "Manish Agarwal", "Lakshmi Narayan", "Tanvi Desai", "Gaurav Malhotra", "Ritu Saxena", "Nitin Kulkarni",
];

/** Generic review text; {line} is replaced with a category-specific sentence. */
export const demoReviewTemplates: Record<number, { title: string; body: string }[]> = {
  5: [
    { title: "Excellent — totally worth it!", body: "{line} Delivery was quick and the packaging was secure. Highly recommended." },
    { title: "Best purchase this year", body: "Exactly as described. {line} Would definitely buy again from Dukan." },
    { title: "Loved it", body: "{line} Great value for money and arrived a day early." },
  ],
  4: [
    { title: "Very good, minor nitpicks", body: "{line} Took a little getting used to, but I'm happy with it overall." },
    { title: "Good quality for the price", body: "Does what it promises. {line} Not perfect, but at this price I can't complain." },
    { title: "Solid and reliable", body: "Using it daily with no issues so far. {line}" },
  ],
  3: [
    { title: "Decent, could be better", body: "It's okay for the price. {line} The finishing could be slightly better." },
    { title: "Average experience", body: "Works fine for basic use. Customer support was helpful when I had a question." },
  ],
};
