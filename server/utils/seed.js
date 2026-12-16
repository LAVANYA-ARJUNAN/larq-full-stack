const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Product = require('../models/Product');

dotenv.config();

const sampleProducts = [
  {
    name: 'AERA PureVis Pro Bottle 500ml',
    shortDescription: 'Self-cleaning UV-C insulated bottle that neutralizes up to 99.99% of bio-contaminants in 60 seconds.',
    description:
      'Engineered from medical-grade 18/8 double-wall vacuum-insulated stainless steel, the AERA PureVis Pro uses a proprietary 280nm UV-C LED quartz cap to purify water and sanitize the inner vessel every two hours. Keeps water cold for 24 hours and hot for 12 hours.',
    price: 118,
    images: ['/images/bottle-obsidian.jpg', '/images/bottle-pro-alabaster.jpg', '/images/bottle-pro-slate.jpg'],
    category: 'Self-Cleaning Bottles',
    colors: ['Obsidian Black', 'Alabaster White', 'Brushed Slate'],
    stock: 34,
    featured: true,
    bestSeller: false,
    popularity: 98,
    specifications: {
      Capacity: '500 ml / 17 oz',
      Purification: '280nm UV-C LED (60s cycle)',
      Insulation: 'Double-wall vacuum (24h cold / 12h hot)',
      Battery: 'USB-C rechargeable, up to 30 days',
      Material: 'BPA-free 18/8 Stainless Steel',
      Weight: '380 g',
    },
  },
  {
    name: 'AERA PureVis Studio Bottle 740ml',
    shortDescription: 'High-capacity self-cleaning hydration bottle built for full-day studio, office, and trail performance.',
    description:
      'Designed for extended days away from refill stations, the 740ml PureVis Studio pairs a minimalist matte powder finish with intelligent auto-cleaning cycles. Tap once for Adventure Mode in backcountry streams or standard mode for everyday tap purification.',
    price: 135,
    images: ['/images/bottle-alabaster.jpg', '/images/bottle-studio-obsidian.jpg'],
    category: 'Self-Cleaning Bottles',
    colors: ['Alabaster White', 'Obsidian Black'],
    stock: 22,
    featured: true,
    bestSeller: false,
    popularity: 92,
    specifications: {
      Capacity: '740 ml / 25 oz',
      Purification: '280nm UV-C LED Dual Mode',
      Insulation: 'Double-wall vacuum (24h cold / 12h hot)',
      Battery: 'USB-C waterproof IPX7 port, 30 days',
      Material: '18/8 Stainless Steel, Platinum Silicone',
      Weight: '450 g',
    },
  },
  {
    name: 'AERA PurePitcher Smart Carafe',
    shortDescription: 'Two-stage Nano Zero filtration combined with automated UV-C sanitization for countertop pure water.',
    description:
      'Transform ordinary tap water into crisp, mineral-balanced drinking water. The AERA PurePitcher removes chlorine, PFAS, heavy metals, and microplastics while an integrated UV-C wand prevents biofilm buildup inside the borosilicate reservoir.',
    price: 168,
    images: ['/images/pitcher-pure.jpg', '/images/pitcher-alabaster.jpg'],
    category: 'Filtration Pitchers',
    colors: ['Obsidian Black', 'Alabaster White'],
    stock: 18,
    featured: true,
    bestSeller: false,
    popularity: 95,
    specifications: {
      Capacity: '1.9 L / 8 Cups',
      Filtration: 'Nano Zero Activated Carbon + Ion Exchange',
      FilterLife: 'Up to 150 L / 3 months',
      Body: 'Hand-finished Borosilicate Glass & BPA-free Polymer',
      Charging: 'Magnetic USB-C Dock',
      Dimensions: '245 mm x 118 mm x 252 mm',
    },
  },
  {
    name: 'AERA Trail Filter Bottle 680ml',
    shortDescription: 'Featherweight single-wall filtered bottle with built-in straw filtration for travel and commutes.',
    description:
      'Built for fast-moving commutes and international travel, the AERA Trail Filter Bottle uses a low-pressure nano-fiber straw filter that traps particulates, chlorine, and odors on every sip—saving hundreds of single-use plastic bottles every year.',
    price: 68,
    images: ['/images/trail-filter-bottle.jpg', '/images/trail-filter-stone.jpg'],
    category: 'Self-Cleaning Bottles',
    colors: ['Obsidian Black', 'Stone Gray'],
    stock: 42,
    featured: false,
    bestSeller: true,
    popularity: 86,
    specifications: {
      Capacity: '680 ml / 23 oz',
      Filtration: 'Nano-zero Straw Cartridge (150 L)',
      Insulation: 'Lightweight single-wall steel',
      Cap: 'Flip-top dust-shielded spout',
      Material: '18/8 Stainless Steel',
      Weight: '275 g',
    },
  },
  {
    name: 'AERA Nomad Tumbler 470ml',
    shortDescription: 'Leakproof insulated coffee and cold-brew tumbler with ceramic-lined interior for pure flavor.',
    description:
      'Keep morning espresso hot and afternoon matcha chilled without metallic aftertaste. The Nomad Tumbler features an ultra-thin ceramic interior coating, precision 360-degree sip lid, and cup-holder-friendly taper.',
    price: 44,
    images: ['/images/tumbler-travel.jpg', '/images/tumbler-alabaster.jpg', '/images/tumbler-obsidian.jpg'],
    category: 'Insulated Drinkware',
    colors: ['Charcoal Matte', 'Alabaster White', 'Obsidian Black'],
    stock: 50,
    featured: true,
    bestSeller: false,
    popularity: 84,
    specifications: {
      Capacity: '470 ml / 16 oz',
      Interior: 'True-Taste Ceramic Coating',
      Insulation: '12h Hot / 18h Cold',
      Lid: '100% Leakproof Twist-Seal',
      Compatibility: 'Standard automotive cup holders',
      Weight: '310 g',
    },
  },
  {
    name: 'AERA Desk Carafe 950ml',
    shortDescription: 'Architectural insulated bedside and studio carafe engineered for effortless pouring.',
    description:
      'Designed to elevate workspaces and dining tables, the AERA Desk Carafe pairs a weighted matte base with a precision drip-free spout and triple-insulated core.',
    price: 78,
    images: ['/images/desk-carafe.jpg', '/images/desk-carafe-obsidian.jpg'],
    category: 'Insulated Drinkware',
    colors: ['Alabaster White', 'Obsidian Black'],
    stock: 9,
    featured: false,
    bestSeller: true,
    popularity: 73,
    specifications: {
      Capacity: '950 ml / 32 oz',
      Insulation: 'Triple-wall copper-lined vacuum',
      Spout: 'Precision weighted pour lid',
      Material: '18/8 Stainless Steel',
      Weight: '540 g',
    },
  },
  {
    name: 'AERA Nano Zero Filter 2-Pack',
    shortDescription: 'Replacement dual-stage carbon & ion-exchange cartridges for AERA PurePitcher.',
    description:
      'Maintain peak filtration performance with genuine AERA Nano Zero replacement cartridges. Independently lab tested to reduce lead, PFOA/PFOS, chlorine, and microplastics while preserving healthy trace minerals.',
    price: 38,
    images: ['/images/nano-filter-pack.jpg'],
    category: 'Filters & Accessories',
    colors: ['Pure White'],
    stock: 85,
    featured: false,
    bestSeller: true,
    popularity: 90,
    specifications: {
      Compatibility: 'AERA PurePitcher Smart Carafe',
      Quantity: '2 Cartridges (6 months total supply)',
      CapacityPerFilter: '150 Liters / 40 Gallons',
      Certifications: 'NSF/ANSI 42 & 53 tested standards',
    },
  },
  {
    name: 'AERA Protective Travel Sleeve',
    shortDescription: 'Minimalist recycled ballistic-weave bottle sleeve with anodized carabiner loop.',
    description:
      'Protect your bottle finish on daily commutes and hikes. Crafted from 100% recycled ocean-bound woven nylon with a soft microfiber lining and modular strap mount.',
    price: 29,
    images: ['/images/travel-sleeve.jpg', '/images/travel-sleeve-stone.jpg'],
    category: 'Filters & Accessories',
    colors: ['Obsidian Black', 'Stone Gray'],
    stock: 60,
    featured: false,
    bestSeller: true,
    popularity: 76,
    specifications: {
      Fit: '500 ml & 740 ml AERA Bottles',
      Material: '100% Recycled Ballistic Nylon',
      Hardware: 'Anodized Aluminum Loop',
      Care: 'Hand wash cold, air dry',
    },
  },
];

const seedProducts = async () => {
  try {
    await connectDB();
    const force = process.argv.includes('--force');
    const syncImages = process.argv.includes('--sync');

    if (syncImages) {
      for (const item of sampleProducts) {
        await Product.findOneAndUpdate(
          { name: item.name },
          {
            $set: {
              images: item.images,
              colors: item.colors,
              featured: item.featured,
              bestSeller: item.bestSeller,
            },
          },
          { upsert: true }
        );
      }
      console.log(`Synchronized ${sampleProducts.length} AERA products (preserving IDs).`);
      process.exit(0);
    }

    const count = await Product.countDocuments();
    if (count > 0 && !force) {
      console.log(`Database already has ${count} products. Use --force to re-seed products.`);
      process.exit(0);
    }

    if (force) {
      await Product.deleteMany({});
      console.log('Existing products cleared.');
    }

    const created = await Product.insertMany(sampleProducts);
    console.log(`Seeded ${created.length} AERA products successfully.`);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedProducts();
