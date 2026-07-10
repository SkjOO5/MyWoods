/**
 * Seed script — run once to populate MongoDB with sample listings
 * Usage: node seed.js
 */
// Fix Node.js IPv6 DNS issue on Windows — force IPv4 first
const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");

require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("./models/Listing");

const sampleListings = [
  {
    title: "Pinecrest Cabin",
    category: "Cabin",
    description: "A timber-framed cabin tucked beneath the pines, with a wood-burning stove and a private deck for morning coffee.",
    price: "₹4,200",
    unit: "per night",
    image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800",
  },
  {
    title: "Canopy Treehouse",
    category: "Treehouse",
    description: "Raised eight feet into the oak canopy, with a rope bridge entrance and skylight views of the stars.",
    price: "₹5,800",
    unit: "per night",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
  },
  {
    title: "Riverside Cottage",
    category: "Cottage",
    description: "A stone cottage on the water's edge, with a fireplace, kayak dock, and the sound of the river all night.",
    price: "₹4,900",
    unit: "per night",
    image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800",
  },
  {
    title: "Hollow Ridge Cabin",
    category: "Cabin",
    description: "Perched on a quiet ridge with a wraparound porch, built for long evenings and longer sunsets.",
    price: "₹3,900",
    unit: "per night",
    image: "https://images.unsplash.com/photo-1517824806704-9040b037703b?w=800",
  },
  {
    title: "Cedar Hollow Lodge",
    category: "Lodge",
    description: "A larger lodge for groups, with a communal hearth, log dining table, and trailhead access out back.",
    price: "₹7,500",
    unit: "per night",
    image: "https://images.unsplash.com/photo-1499696010180-025ef6e1a8f9?w=800",
  },
  {
    title: "Fernbrook Treehouse",
    category: "Treehouse",
    description: "A one-room hideaway among the ferns, minimal and quiet, with a claw-foot tub looking out to the trees.",
    price: "₹6,200",
    unit: "per night",
    image: "https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const existing = await Listing.countDocuments();
    if (existing > 0) {
      console.log(`ℹ️  ${existing} listings already exist — skipping seed.`);
      console.log("   To re-seed, drop the listings collection first.");
    } else {
      await Listing.insertMany(sampleListings);
      console.log(`✅ Seeded ${sampleListings.length} listings.`);
    }
  } catch (err) {
    console.error("❌ Seed error:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected.");
  }
}

seed();
