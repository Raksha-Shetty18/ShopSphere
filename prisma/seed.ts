import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import * as bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Cleaning database...");
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Seeding users...");
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "ShopSphere Admin",
      email: "admin@shopsphere.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      name: "Rahul Sharma",
      email: "user@shopsphere.com",
      password: userPassword,
      role: "USER",
    },
  });

  console.log("Seeding products...");
  const products = [
    // ELECTRONICS
    {
      name: "AeroBuds Pro Wireless Earbuds",
      description: "Active Noise Cancelling (ANC), 30-hour battery life, IPX5 water resistance, and crystal-clear audio with rich bass response.",
      price: 4999.00,
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop",
      stock: 45,
    },
    {
      name: "Quantum 4K UltraHD Smart TV (55\")",
      description: "Stunning 4K resolution, Dolby Vision, integrated voice control, and smart platform for all your favorite streaming services.",
      price: 44990.00,
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?q=80&w=600&auto=format&fit=crop",
      stock: 12,
    },
    {
      name: "Apex Charge 100W Power Bank",
      description: "Massive 25,000mAh capacity with dual USB-C Power Delivery ports to fast charge your laptop, phone, and tablet simultaneously.",
      price: 2499.00,
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?q=80&w=600&auto=format&fit=crop",
      stock: 80,
    },
    
    // FASHION
    {
      name: "Classic Fit Indigo Denim Jacket",
      description: "Timeless denim jacket crafted from 100% organic cotton, featuring a button closure, chest pockets, and adjustable waist tabs.",
      price: 2999.00,
      category: "Fashion",
      image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?q=80&w=600&auto=format&fit=crop",
      stock: 25,
    },
    {
      name: "Nomad Canvas Waterproof Backpack",
      description: "Minimalist backpack with dedicated 15.6-inch laptop compartment, padded shoulder straps, and water-repellent heavy canvas fabric.",
      price: 1899.00,
      category: "Fashion",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop",
      stock: 55,
    },
    {
      name: "Retro-Style Leather Sneakers",
      description: "Comfortable everyday sneakers with premium leather upper, soft textile lining, and durable vulcanized rubber outsole.",
      price: 3499.00,
      category: "Fashion",
      image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop",
      stock: 20,
    },

    // HOME
    {
      name: "AuraMist Ultrasonic Aroma Diffuser",
      description: "Quiet aromatherapy mist maker with 7-color ambient LED lighting, auto-shutoff, and 500ml capacity for hours of relaxation.",
      price: 1599.00,
      category: "Home",
      image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=600&auto=format&fit=crop",
      stock: 35,
    },
    {
      name: "Ergonomic Lumbar Support Office Chair",
      description: "High-back mesh desk chair featuring adjustable 3D armrests, dynamic lumbar support, tilt lock, and smooth-rolling nylon casters.",
      price: 8999.00,
      category: "Home",
      image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?q=80&w=600&auto=format&fit=crop",
      stock: 15,
    },
    {
      name: "Sleek Matte Black Gooseneck Kettle",
      description: "Stainless steel electric drip kettle with precision pour spout, temperature control base, and rapid boiling technology.",
      price: 2199.00,
      category: "Home",
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop",
      stock: 40,
    },

    // ACCESSORIES
    {
      name: "Vanguard Chronograph Leather Watch",
      description: "Classic analog watch featuring a stainless steel case, sapphire crystal glass, Japanese quartz movement, and genuine brown leather strap.",
      price: 6499.00,
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=600&auto=format&fit=crop",
      stock: 18,
    },
    {
      name: "Minimalist Carbon Fiber Cardholder",
      description: "RFID-blocking slim cardholder that holds up to 12 cards and features an integrated spring steel money clip for cash.",
      price: 999.00,
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1627124089670-14418245db77?q=80&w=600&auto=format&fit=crop",
      stock: 110,
    },
    {
      name: "Titanium Frame Polarized Sunglasses",
      description: "Ultra-lightweight sunglasses with premium polarization, 100% UV400 protection, and high-impact shatterproof lenses.",
      price: 1799.00,
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=600&auto=format&fit=crop",
      stock: 50,
    },

    // BOOKS
    {
      name: "The Path to Code Mastery (Hardcover)",
      description: "An essential guide for software developers, covering software engineering principles, clean code design, and career growth.",
      price: 799.00,
      category: "Books",
      image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600&auto=format&fit=crop",
      stock: 75,
    },
    {
      name: "Designing Digital Experiences",
      description: "A comprehensive deep dive into product design, UX research, wireframing, UI aesthetics, and building customer empathy.",
      price: 1299.00,
      category: "Books",
      image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600&auto=format&fit=crop",
      stock: 30,
    },
    {
      name: "Mindset & Flow: Achieving Peak Focus",
      description: "Learn how to master focus, build daily habits of productivity, and create a structured environment to perform deep work.",
      price: 499.00,
      category: "Books",
      image: "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?q=80&w=600&auto=format&fit=crop",
      stock: 120,
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  console.log("Database seeded successfully!");
  console.log(`Admin User: ${admin.email} (Password: admin123)`);
  console.log(`Demo User: ${demoUser.email} (Password: user123)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
