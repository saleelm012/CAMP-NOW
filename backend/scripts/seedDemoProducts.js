import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

const DEMO_DB = "football_ecommerce_demo";

const seedDemoProducts = async () => {
  try {
    const uri = process.env.DEMO_MONGO_URI;

    if (!uri) {
      throw new Error("DEMO_MONGO_URI is required");
    }

    const databaseName = new URL(uri).pathname.slice(1);

    if (databaseName !== DEMO_DB) {
      throw new Error("Only demo database is allowed");
    }

    await mongoose.connect(uri, {
      dbName: DEMO_DB,
    });

    if (mongoose.connection.name !== DEMO_DB) {
      throw new Error("Invalid database connection");
    }

    console.log("Connected to demo database");

    let category = await Category.findOne({
      name: "Demo Jerseys",
      isDeleted: false,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (!category) {
      category = await Category.create({
        name: "Demo Jerseys",
        description: "Football jerseys for testing",
        isActive: true,
        isDeleted: false,
      });
    }

    const sampleProducts = [
      {
        name: "Barcelona Demo Jersey",
        price: 999,
        color: "blue",
        colorCode: "#004D98",
        size: "M",
      },
      {
        name: "Argentina Demo Jersey",
        price: 1299,
        color: "white",
        colorCode: "#FFFFFF",
        size: "L",
      },
    ];

    for (const item of sampleProducts) {
      const existing = await Product.findOne({
        name: item.name,
        category: category._id,
        isDeleted: false,
      });

      if (existing) {
        console.log(`Already exists: ${item.name}`);
        continue;
      }

      await Product.create({
        name: item.name,
        description: "Sample product for demo testing",
        category: category._id,
        price: item.price,

        images: [
          {
            url: "https://placehold.co/600x600/png",
            publicId: "demo-placeholder",
          },
        ],

        variants: [
          {
            color: item.color,
            colorCode: item.colorCode,
            size: item.size,
            stock: 20,
            images: [],
          },
        ],

        highlights: ["Demo product"],
        isPublished: true,
        isDeleted: false,
      });

      console.log(`Created: ${item.name}`);
    }

    console.log("Demo product seeding completed");
  } catch (error) {
    console.error("Demo seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDemoProducts();