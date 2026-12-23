const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

const Category = require("../models/Category");

const categories = [
  {
    name: "Technology & Software",
    subcategories: [
      "Web Development",
      "Mobile Applications",
      "SaaS",
      "Cloud Computing",
      "Developer Tools",
      "Enterprise Software",
    ],
  },
  {
    name: "Artificial Intelligence & Data",
    subcategories: [
      "Machine Learning",
      "Generative AI",
      "Data Analytics",
      "Computer Vision",
      "Natural Language Processing",
      "Automation",
    ],
  },
  {
    name: "Healthcare & Biotechnology",
    subcategories: [
      "HealthTech",
      "MedTech",
      "Telemedicine",
      "Biotechnology",
      "Mental Wellness",
      "Pharmaceuticals",
    ],
  },
  {
    name: "Education & Learning",
    subcategories: [
      "EdTech",
      "Online Learning",
      "Skill Development",
      "Career Guidance",
      "Educational Tools",
    ],
  },
  {
    name: "Finance & FinTech",
    subcategories: [
      "Digital Payments",
      "Banking Technology",
      "Personal Finance",
      "Insurance Technology",
      "Investment Technology",
      "Accounting",
    ],
  },
  {
    name: "Agriculture & AgriTech",
    subcategories: [
      "Smart Farming",
      "Precision Agriculture",
      "Farm Management",
      "Agricultural Supply Chain",
      "Organic Farming",
    ],
  },
  {
    name: "E-commerce & Retail",
    subcategories: [
      "Online Marketplaces",
      "Direct-to-Consumer",
      "Retail Technology",
      "Social Commerce",
      "Subscription Commerce",
    ],
  },
  {
    name: "Manufacturing & Industrial",
    subcategories: [
      "Industrial Automation",
      "Robotics",
      "3D Printing",
      "Smart Manufacturing",
      "Industrial IoT",
    ],
  },
  {
    name: "Environment & Sustainability",
    subcategories: [
      "ClimateTech",
      "Waste Management",
      "Recycling",
      "Water Management",
      "Sustainable Products",
    ],
  },
  {
    name: "Energy & CleanTech",
    subcategories: [
      "Solar Energy",
      "Wind Energy",
      "Energy Storage",
      "Smart Grids",
      "Energy Efficiency",
    ],
  },
  {
    name: "Media & Entertainment",
    subcategories: [
      "Content Creation",
      "Digital Media",
      "Streaming",
      "Gaming",
      "Animation",
      "Music Technology",
    ],
  },
  {
    name: "Food & Beverage",
    subcategories: [
      "FoodTech",
      "Cloud Kitchens",
      "Food Delivery",
      "Food Processing",
      "Nutrition",
    ],
  },
  {
    name: "Transportation & Logistics",
    subcategories: [
      "Electric Vehicles",
      "Mobility",
      "Fleet Management",
      "Supply Chain",
      "Last-Mile Delivery",
    ],
  },
  {
    name: "Real Estate & Construction",
    subcategories: [
      "PropTech",
      "Construction Technology",
      "Smart Buildings",
      "Property Management",
      "Architecture",
    ],
  },
  {
    name: "Fashion & Lifestyle",
    subcategories: [
      "Fashion Technology",
      "Beauty",
      "Personal Care",
      "Sustainable Fashion",
      "Lifestyle Products",
    ],
  },
  {
    name: "Travel & Hospitality",
    subcategories: [
      "TravelTech",
      "Hotel Technology",
      "Tourism",
      "Booking Platforms",
      "Travel Experiences",
    ],
  },
  {
    name: "Social Impact & Community",
    subcategories: [
      "Social Enterprises",
      "Accessibility",
      "Community Development",
      "Nonprofit Technology",
      "Civic Technology",
    ],
  },
  {
    name: "Space & Scientific Research",
    subcategories: [
      "SpaceTech",
      "Satellite Technology",
      "Scientific Research",
      "Deep Technology",
      "Research Tools",
    ],
  },
  {
    name: "Cybersecurity & Privacy",
    subcategories: [
      "Network Security",
      "Application Security",
      "Identity Management",
      "Data Privacy",
      "Cloud Security",
    ],
  },
  {
    name: "Professional & Business Services",
    subcategories: [
      "Consulting",
      "HR Technology",
      "Legal Technology",
      "Marketing",
      "Business Automation",
      "Freelancing",
    ],
  },
  {
    name: "Hardware & Electronics",
    subcategories: [
      "Internet of Things",
      "Embedded Systems",
      "Consumer Electronics",
      "Semiconductors",
      "Wearable Technology",
    ],
  },
  {
    name: "Sports & Fitness",
    subcategories: [
      "Sports Technology",
      "Fitness Applications",
      "Sports Analytics",
      "Training Platforms",
    ],
  },
  {
    name: "Design & Creative Industries",
    subcategories: [
      "UI/UX Design",
      "Graphic Design",
      "Product Design",
      "Creative Tools",
      "Digital Art",
    ],
  },
  {
    name: "Blockchain & Web3",
    subcategories: [
      "Distributed Systems",
      "Smart Contracts",
      "Digital Identity",
      "Decentralized Applications",
    ],
  },
  {
    name: "Other & Emerging Industries",
    subcategories: [
      "Interdisciplinary Projects",
      "Experimental Technology",
      "New Business Models",
      "Other",
    ],
  },
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const seedCategories = async () => {
  let created = 0;
  let updated = 0;

  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    for (const item of categories) {
      const existing = await Category.findOne({
        name: {
          $regex: `^${escapeRegex(item.name)}$`,
          $options: "i",
        },
      });

      if (existing) {
        const merged = new Map();

        for (const name of [
          ...(existing.subcategories || []),
          ...item.subcategories,
        ]) {
          merged.set(name.toLowerCase(), name);
        }

        existing.subcategories = [...merged.values()];

        await existing.save();

        updated++;

        console.log(`Updated: ${existing.name}`);
      } else {
        await Category.create({
          name: item.name,
          description: `Professional opportunities in ${item.name}`,
          subcategories: item.subcategories,
          isActive: true,
        });

        created++;

        console.log(`Created: ${item.name}`);
      }
    }

    console.log("---------------------------");
    console.log("Category seeding completed");
    console.log(`Created: ${created}`);
    console.log(`Updated: ${updated}`);
    console.log(`Total categories: ${await Category.countDocuments()}`);
  } catch (error) {
    console.error("Category seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCategories();
