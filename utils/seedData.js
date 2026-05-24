import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await MenuItem.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Create admin user
    const admin = await User.create({
      name: "Admin User",
      email: "admin@fooddash.com",
      password: "123456",
      role: "admin",
      phone: "+8801700000000",
    });

    // Create vendor users
    const vendor1 = await User.create({
      name: "Burger Boss",
      email: "vendor1@fooddash.com",
      password: "123456",
      role: "vendor",
      phone: "+8801700000001",
    });

    const vendor2 = await User.create({
      name: "Pizza Palace",
      email: "vendor2@fooddash.com",
      password: "123456",
      role: "vendor",
      phone: "+8801700000002",
    });

    const vendor3 = await User.create({
      name: "Sushi Spot",
      email: "vendor3@fooddash.com",
      password: "123456",
      role: "vendor",
      phone: "+8801700000003",
    });

    // Create customer
    await User.create({
      name: "Test Customer",
      email: "customer@fooddash.com",
      password: "123456",
      role: "customer",
      phone: "+8801700000004",
    });

    console.log("👤 Users created");

    // Create restaurants
    const restaurant1 = await Restaurant.create({
      owner: vendor1._id,
      name: "Burger Boss",
      description: "Home of the juiciest burgers in town. Made fresh daily with premium ingredients.",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800",
      coverImage: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=1200",
      cuisine: ["Burgers", "Fast Food", "American"],
      address: { street: "123 Burger Lane", city: "Dhaka", state: "Dhaka Division", zipCode: "1200" },
      phone: "+8801700000001",
      email: "vendor1@fooddash.com",
      deliveryTime: 25,
      deliveryFee: 30,
      minimumOrder: 150,
      rating: 4.5,
      totalReviews: 128,
      isApproved: true,
      isFeatured: true,
      tags: ["popular", "fast-delivery"],
    });

    const restaurant2 = await Restaurant.create({
      owner: vendor2._id,
      name: "Pizza Palace",
      description: "Authentic Italian pizzas baked in a wood-fired oven. Crispy crust, fresh toppings.",
      image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800",
      coverImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200",
      cuisine: ["Pizza", "Italian", "Pasta"],
      address: { street: "456 Pizza Street", city: "Dhaka", state: "Dhaka Division", zipCode: "1205" },
      phone: "+8801700000002",
      email: "vendor2@fooddash.com",
      deliveryTime: 35,
      deliveryFee: 40,
      minimumOrder: 200,
      rating: 4.3,
      totalReviews: 95,
      isApproved: true,
      isFeatured: true,
      tags: ["popular", "family"],
    });

    const restaurant3 = await Restaurant.create({
      owner: vendor3._id,
      name: "Sushi Spot",
      description: "Fresh and authentic Japanese cuisine. Premium sushi rolls made by expert chefs.",
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800",
      coverImage: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=1200",
      cuisine: ["Sushi", "Japanese", "Asian"],
      address: { street: "789 Sushi Ave", city: "Dhaka", state: "Dhaka Division", zipCode: "1210" },
      phone: "+8801700000003",
      email: "vendor3@fooddash.com",
      deliveryTime: 40,
      deliveryFee: 50,
      minimumOrder: 300,
      rating: 4.7,
      totalReviews: 203,
      isApproved: true,
      isFeatured: false,
      tags: ["premium", "healthy"],
    });

    console.log("🏪 Restaurants created");

    // Create menu items for Burger Boss
    await MenuItem.insertMany([
      {
        restaurant: restaurant1._id,
        name: "Classic Cheeseburger",
        description: "Juicy beef patty with cheddar cheese, lettuce, tomato, and our secret sauce",
        price: 250,
        category: "Burgers",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
        isPopular: true,
        preparationTime: 15,
        rating: 4.6,
      },
      {
        restaurant: restaurant1._id,
        name: "Double Smash Burger",
        description: "Two smashed beef patties with American cheese and caramelized onions",
        price: 380,
        category: "Burgers",
        image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=400",
        isPopular: true,
        preparationTime: 20,
        rating: 4.8,
      },
      {
        restaurant: restaurant1._id,
        name: "Crispy Chicken Burger",
        description: "Crispy fried chicken fillet with coleslaw and honey mustard",
        price: 280,
        category: "Burgers",
        image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400",
        preparationTime: 18,
        rating: 4.4,
      },
      {
        restaurant: restaurant1._id,
        name: "Loaded Fries",
        description: "Crispy fries topped with cheese sauce, bacon bits and jalapeños",
        price: 150,
        category: "Sides",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400",
        isPopular: true,
        preparationTime: 10,
        rating: 4.5,
      },
      {
        restaurant: restaurant1._id,
        name: "Chocolate Milkshake",
        description: "Thick and creamy chocolate milkshake with whipped cream",
        price: 180,
        category: "Drinks",
        image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400",
        preparationTime: 5,
        rating: 4.3,
      },
    ]);

    // Create menu items for Pizza Palace
    await MenuItem.insertMany([
      {
        restaurant: restaurant2._id,
        name: "Margherita Pizza",
        description: "Classic tomato sauce with fresh mozzarella and basil",
        price: 450,
        category: "Pizzas",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400",
        isPopular: true,
        isVegetarian: true,
        preparationTime: 25,
        rating: 4.5,
      },
      {
        restaurant: restaurant2._id,
        name: "Pepperoni Pizza",
        description: "Loaded with premium pepperoni on a rich tomato base",
        price: 550,
        category: "Pizzas",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400",
        isPopular: true,
        preparationTime: 25,
        rating: 4.7,
      },
      {
        restaurant: restaurant2._id,
        name: "Pasta Carbonara",
        description: "Creamy pasta with pancetta, egg, and parmesan cheese",
        price: 380,
        category: "Pasta",
        image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400",
        preparationTime: 20,
        rating: 4.4,
      },
    ]);

    // Create menu items for Sushi Spot
    await MenuItem.insertMany([
      {
        restaurant: restaurant3._id,
        name: "Salmon Nigiri (6 pcs)",
        description: "Fresh Atlantic salmon on seasoned sushi rice",
        price: 650,
        category: "Nigiri",
        image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400",
        isPopular: true,
        preparationTime: 20,
        rating: 4.8,
      },
      {
        restaurant: restaurant3._id,
        name: "Dragon Roll",
        description: "Shrimp tempura roll topped with avocado and eel sauce",
        price: 750,
        category: "Rolls",
        image: "https://images.unsplash.com/photo-1562802378-063ec186a863?w=400",
        isPopular: true,
        preparationTime: 25,
        rating: 4.9,
      },
      {
        restaurant: restaurant3._id,
        name: "Miso Soup",
        description: "Traditional Japanese miso soup with tofu and seaweed",
        price: 150,
        category: "Sides",
        image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400",
        isVegetarian: true,
        preparationTime: 5,
        rating: 4.3,
      },
    ]);

    console.log("🍔 Menu items created");
    console.log("✅ Seed data inserted successfully!");
    console.log("\n📋 Test Accounts:");
    console.log("Admin:    admin@fooddash.com    / 123456");
    console.log("Vendor 1: vendor1@fooddash.com  / 123456");
    console.log("Vendor 2: vendor2@fooddash.com  / 123456");
    console.log("Customer: customer@fooddash.com / 123456");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
};

seedData();