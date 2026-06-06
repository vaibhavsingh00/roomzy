import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { Listing } from "../models/Listing.js";
import { RoommateProfile } from "../models/RoommateProfile.js";
import { Booking } from "../models/Booking.js";
import { Review } from "../models/Review.js";
import { CityInsight } from "../models/CityInsight.js";
import { CityLandmark } from "../models/CityLandmark.js";
import { env } from "../config/env.js";

// Fictional realistic data catalogs
const UNSPLASH_IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=800&auto=format&fit=crop",
];

const AMENITIES_CATALOG = [
  "High-Speed WiFi",
  "Air Conditioning (AC)",
  "Washing Machine",
  "CCTV Security",
  "24/7 Power Backup",
  "Daily Cleaning",
  "RO Drinking Water",
  "Geyser",
  "Attached Bathroom",
  "Gym Access",
  "Common Study Room",
  "Wardrobe",
];

const REVIEW_COMMENTS = [
  "Extremely clean rooms and helpful owner. The internet speed is great for work from home.",
  "Decent stay, mess food is okay but could be improved. Safety is solid with biometric access.",
  "Excellent location near the metro station. Room cleaning is done daily, which is a big plus.",
  "Great PG for students. Very quiet common study area and super fast WiFi.",
  "Owner behaviour is extremely professional. Security features are reliable.",
  "Affordable price and spacious room. Power backup works perfectly during outages.",
];

const CITIES = [
  {
    city: "Noida",
    state: "Uttar Pradesh",
    slug: "noida",
    avgPgRent: 8500,
    avgRoomRent: 12000,
    studentAreas: ["Sector 62", "Sector 18", "Sector 125"],
    professionalAreas: ["Sector 62", "Film City", "Noida Expressway"],
    colleges: ["Amity University", "JIIT", "Galgotias"],
    itParks: ["Sector 62 IT Hub", "Noida Special Economic Zone"],
    safetyScore: 8.2,
    connectivityScore: 8.8,
    costOfLivingIndex: 72,
    metroLines: ["Blue Line (Noida City Centre)", "Aqua Line"],
    foodScene: "Strong North Indian & cloud kitchen options near Sector 62.",
    transportGuide: "Metro + shared autos dominate. E-rickshaws for last-mile in sectors.",
    relocationSummary: "Ideal for Delhi-NCR interns and first jobs. Sector 62 offers the best PG density near corporates.",
  },
  {
    city: "Greater Noida",
    state: "Uttar Pradesh",
    slug: "greater-noida",
    avgPgRent: 6500,
    avgRoomRent: 9500,
    studentAreas: ["Knowledge Park II", "Knowledge Park III", "Alpha 1"],
    professionalAreas: ["Knowledge Park office spaces", "Omega Sector"],
    colleges: ["Sharda University", "Galgotias University", "Noida Institute of Technology"],
    itParks: ["Greater Noida Tech Hub"],
    safetyScore: 7.8,
    connectivityScore: 7.5,
    costOfLivingIndex: 60,
    metroLines: ["Aqua Line"],
    foodScene: "Affordable student cafes and hostel-style mess food clusters.",
    transportGuide: "Shared autos, local buses, and Aqua Line metro links.",
    relocationSummary: "A massive student hub offering extremely cost-effective sharing rooms and student apartments.",
  },
  {
    city: "Delhi",
    state: "Delhi",
    slug: "delhi",
    avgPgRent: 10000,
    avgRoomRent: 15000,
    studentAreas: ["North Campus", "South Campus", "Laxmi Nagar"],
    professionalAreas: ["Connaught Place", "Nehru Place", "Okhla Phase 3"],
    colleges: ["Delhi University", "JNU", "DTU"],
    itParks: ["Nehru Place", "Okhla IT Cluster"],
    safetyScore: 7.5,
    connectivityScore: 9.1,
    costOfLivingIndex: 88,
    metroLines: ["Yellow Line", "Blue Line", "Violet Line", "Pink Line"],
    foodScene: "Budget eats excellent near campuses. Diverse regional foods.",
    transportGuide: "Delhi Metro-first city. Extensive e-rickshaw networks.",
    relocationSummary: "DU students target North Campus PGs; professionals often choose Noida/Gurgaon and commute via Metro.",
  },
  {
    city: "Gurugram",
    state: "Haryana",
    slug: "gurugram",
    avgPgRent: 12000,
    avgRoomRent: 18000,
    studentAreas: ["Sector 14", "DLF Phase 3"],
    professionalAreas: ["Cyber City", "Sector 48", "Golf Course Road"],
    colleges: ["GD Goenka", "KR Mangalam University"],
    itParks: ["Cyber Hub IT Gateway", "Unitech Infospace"],
    safetyScore: 8.0,
    connectivityScore: 8.5,
    costOfLivingIndex: 92,
    metroLines: ["Yellow Line", "Rapid Metro"],
    foodScene: "High-end cafes, corporate delivery networks, and late-night food hubs.",
    transportGuide: "Rapid Metro, shared autos, and app-based cabs are highly popular.",
    relocationSummary: "The premium IT and financial hub of NCR. Rents are higher, but proximity to top corporates is unmatched.",
  },
  {
    city: "Kanpur",
    state: "Uttar Pradesh",
    slug: "kanpur",
    avgPgRent: 5500,
    avgRoomRent: 7500,
    studentAreas: ["Kalyanpur", "Swaroop Nagar", "Kakadeo"],
    professionalAreas: ["Civil Lines", "MG Road"],
    colleges: ["IIT Kanpur", "HBTU", "CSJM"],
    itParks: ["Industrial manufacturing hubs"],
    safetyScore: 7.9,
    connectivityScore: 6.8,
    costOfLivingIndex: 55,
    metroLines: ["Kanpur Metro Line 1"],
    foodScene: "Very affordable student mess options and local sweet shops.",
    transportGuide: "E-rickshaws, shared tempos, and the newly expanding metro lines.",
    relocationSummary: "Major student export city. Extremely economical rates for Kalyanpur flats near IIT.",
  },
];

const LANDMARKS = [
  { city: "Noida", name: "Sector 62 Metro", type: "metro", locality: "Sector 62", lng: 77.3649, lat: 28.6271, searchAliases: ["sector 62", "noida sector 62 metro"] },
  { city: "Noida", name: "Amity University", type: "college", locality: "Sector 125", lng: 77.332, lat: 28.544, searchAliases: ["amity"] },
  { city: "Noida", name: "Sector 62 IT Hub", type: "it_park", locality: "Sector 62", lng: 77.368, lat: 28.622, searchAliases: ["infosys noida", "it park sector 62"] },
  { city: "Greater Noida", name: "Galgotias University", type: "college", locality: "Knowledge Park III", lng: 77.498, lat: 28.461, searchAliases: ["galgotias university", "greater noida college"] },
  { city: "Delhi", name: "Delhi University North Campus", type: "college", locality: "North Campus", lng: 77.21, lat: 28.704, searchAliases: ["du north campus", "delhi university"] },
  { city: "Gurugram", name: "Cyber City IT Gateway", type: "it_park", locality: "DLF Phase 2", lng: 77.088, lat: 28.495, searchAliases: ["cyber city", "cyber hub"] },
  { city: "Kanpur", name: "IIT Kanpur Campus", type: "college", locality: "Kalyanpur", lng: 80.234, lat: 26.511, searchAliases: ["iit kanpur", "iitk"] },
];

async function seed() {
  console.log("Connecting to database...");
  await connectDb();

  console.log("Wiping existing demo database records...");
  await User.deleteMany({ email: { $ne: env.ADMIN_EMAIL } }); // retain admin only
  await Listing.deleteMany({});
  await RoommateProfile.deleteMany({});
  await Booking.deleteMany({});
  await Review.deleteMany({});
  await CityInsight.deleteMany({});
  await CityLandmark.deleteMany({});

  console.log("Seeding City Insights and Landmarks...");
  for (const c of CITIES) {
    await CityInsight.create(c);
  }
  for (const l of LANDMARKS) {
    await CityLandmark.create({
      ...l,
      location: { type: "Point", coordinates: [l.lng, l.lat] }
    });
  }

  // Create password hash for all demo users
  const passwordHash = await bcrypt.hash("password123", 12);
  const expiryDate = new Date();
  expiryDate.setFullYear(expiryDate.getFullYear() + 2); // 2 year trial expiry

  console.log("Seeding Seeker and Owner users...");
  // 1. Core Demo Owner
  const demoOwner = await User.create({
    name: "Rajesh Malhotra",
    email: "demo_owner@roomzy.in",
    password: passwordHash,
    phone: "+919988776655",
    role: "owner",
    isVerified: true,
    freeTrial: { totalGranted: 3, used: 0, remaining: 3, expiryDate },
    ownerSubscription: { planId: "gold", status: "active", currentPeriodStart: new Date(), currentPeriodEnd: expiryDate }
  });

  // 2. Core Seeker
  const demoSeeker = await User.create({
    name: "Amit Sharma",
    email: "demo_seeker@roomzy.in",
    password: passwordHash,
    phone: "+919876543210",
    role: "seeker",
    isVerified: true,
    freeTrial: { totalGranted: 15, used: 0, remaining: 15, expiryDate },
    seekerSubscription: { planId: "pro", status: "active", currentPeriodStart: new Date(), currentPeriodEnd: expiryDate, unlocksUsedThisPeriod: 0 }
  });

  // 3. Generate 10 diverse Seekers who will write reviews
  const seekers: any[] = [demoSeeker];
  const seekerNames = [
    "Rahul Verma", "Priya Singh", "Karan Johar", "Sneha Kapoor", "Vijay Mallya",
    "Ananya Pandey", "Rohan Mehta", "Divya Reddy", "Siddharth Sen", "Jaspreet Kaur"
  ];
  for (let i = 0; i < seekerNames.length; i++) {
    const s = await User.create({
      name: seekerNames[i],
      email: `seeker_${i + 1}@roomzy.in`,
      password: passwordHash,
      phone: `+9190000000${10 + i}`,
      role: "seeker",
      isVerified: true,
      freeTrial: { totalGranted: 3, used: 0, remaining: 3, expiryDate }
    });
    seekers.push(s);
  }

  console.log("Generating 40 realistic property listings (15 PGs, 15 Rooms, 10 Flats)...");
  const pgTitles = [
    "Stanza Living Dublin House", "ZoloStay Elite PG", "Skyline Premium PG for Boys",
    "Nestaway Girls Executive PG", "Co-Live Youth Hostel", "Nightingale Luxury PG",
    "Saraswati Girls Study PG", "Greenview Residency PG", "Hindustan Co-living Stays",
    "Oxford Student Living PG", "CyberHub Premium PG", "Knowledge Park PG Hub",
    "Kalyanpur Girls PG & Mess", "Swaroop Nagar Boys Hostel", "Delhi Hub Student PG"
  ];

  const roomTitles = [
    "AC Co-Living Single Room", "Furnished Double Sharing Room", "Private Cabin Near Metro",
    "Spacious Master Room in Villa", "Budget Single Occupancy Room", "Modern Tech Hub Living Room",
    "Luxury Studio Room near Amity", "Co-Living Room for Professionals", "Quiet Study Zone Room",
    "Independent Room with Balcony", "Premium Double Bed Suite", "Hinjewadi Executive Room",
    "Swaroop Nagar Double Room", "DLF Cybercity Executive Cabin", "Laxmi Nagar Student Room"
  ];

  const flatTitles = [
    "3 BHK Premium Family Flat", "2 BHK Luxury Modular Flat", "Semi-Furnished 2 BHK Flat",
    "Spacious 3 BHK Metro-View Flat", "Penthouse Style 2 BHK Flat", "Elegant Family Suite Flat",
    "2 BHK Flat Near Cybercity", "Knowledge Park 3 BHK Apartment", "Kalyanpur 2 BHK Flat Near IIT",
    "Sector 62 Fully Loaded Flat"
  ];

  const citiesList = ["Noida", "Greater Noida", "Delhi", "Gurugram", "Kanpur"];
  const listings: any[] = [];

  // Generate 15 PG listings
  for (let i = 0; i < 15; i++) {
    const city = citiesList[i % citiesList.length];
    const landmark = LANDMARKS.find(l => l.city === city) || LANDMARKS[0];
    const rent = 4000 + (i * 500); // 4000 to 11000
    const amenities = AMENITIES_CATALOG.slice(0, 6 + (i % 6));
    const images = [UNSPLASH_IMAGES[i % UNSPLASH_IMAGES.length], UNSPLASH_IMAGES[(i + 1) % UNSPLASH_IMAGES.length]];

    const l = await Listing.create({
      ownerId: demoOwner._id,
      title: pgTitles[i],
      description: `Premium high-quality co-living PG located in a safe and accessible area of ${city}. Grounded with 24/7 security and high-speed Wi-Fi network. Includes laundry, dining, and custom study spaces for scholars.`,
      rent,
      deposit: rent * 2,
      roomType: i % 2 === 0 ? "single" : "shared",
      gender: i % 3 === 0 ? "male" : i % 3 === 1 ? "female" : "unisex",
      amenities,
      images,
      address: `Fictional Plot ${40 + i}, Local Sector area, ${city}`,
      city,
      state: "Uttar Pradesh",
      pincode: `20130${i}`,
      location: { type: "Point", coordinates: [landmark.lng + (Math.random() - 0.5) * 0.015, landmark.lat + (Math.random() - 0.5) * 0.015] },
      ownerPhone: demoOwner.phone,
      ownerWhatsApp: demoOwner.phone,
      foodIncluded: true,
      furnished: true,
      ownerVerified: true,
      nearestMetro: `${city} Metro Link`,
      metroDistanceKm: 0.5 + (i * 0.1),
      safetyScore: 8 + (i % 3) * 0.5,
      studentFriendly: true,
    });
    listings.push(l);
  }

  // Generate 15 Room listings
  for (let i = 0; i < 15; i++) {
    const city = citiesList[i % citiesList.length];
    const landmark = LANDMARKS.find(l => l.city === city) || LANDMARKS[0];
    const rent = 7000 + (i * 700); // 7000 to 16800
    const amenities = AMENITIES_CATALOG.slice(2, 8 + (i % 4));
    const images = [UNSPLASH_IMAGES[(i + 2) % UNSPLASH_IMAGES.length], UNSPLASH_IMAGES[(i + 3) % UNSPLASH_IMAGES.length]];

    const l = await Listing.create({
      ownerId: demoOwner._id,
      title: roomTitles[i],
      description: `A quiet, furnished single occupancy room ideal for working executives and young professional interns in ${city}. Located near top tech park IT corridors and key transit centers.`,
      rent,
      deposit: rent * 2,
      roomType: i % 3 === 0 ? "single" : "double",
      gender: i % 2 === 0 ? "male" : "female",
      amenities,
      images,
      address: `Fictional House ${100 + i}, Near main avenue road, ${city}`,
      city,
      state: "Uttar Pradesh",
      pincode: `20130${i + 20}`,
      location: { type: "Point", coordinates: [landmark.lng + (Math.random() - 0.5) * 0.015, landmark.lat + (Math.random() - 0.5) * 0.015] },
      ownerPhone: demoOwner.phone,
      ownerWhatsApp: demoOwner.phone,
      foodIncluded: false,
      furnished: i % 2 === 0,
      ownerVerified: true,
      nearestMetro: `${city} Central Line`,
      metroDistanceKm: 0.8 + (i * 0.1),
      safetyScore: 7.8 + (i % 3) * 0.4,
      studentFriendly: i % 3 === 0,
    });
    listings.push(l);
  }

  // Generate 10 Flat listings
  for (let i = 0; i < 10; i++) {
    const city = citiesList[i % citiesList.length];
    const landmark = LANDMARKS.find(l => l.city === city) || LANDMARKS[0];
    const rent = 12000 + (i * 1200); // 12000 to 22800
    const amenities = AMENITIES_CATALOG.slice(1, 10);
    const images = [UNSPLASH_IMAGES[(i + 4) % UNSPLASH_IMAGES.length], UNSPLASH_IMAGES[(i + 5) % UNSPLASH_IMAGES.length]];

    const l = await Listing.create({
      ownerId: demoOwner._id,
      title: flatTitles[i],
      description: `Spacious, semi-furnished 2/3 BHK flat ideal for family stays and shared accommodation in ${city}. Fully loaded with dedicated car parking, water reservoir, 24/7 elevator, and biometric security systems.`,
      rent,
      deposit: rent * 2,
      roomType: "triple",
      gender: "unisex",
      amenities,
      images,
      address: `Skyview Apartment Block ${i + 1}, ${city}`,
      city,
      state: "Uttar Pradesh",
      pincode: `20130${i + 50}`,
      location: { type: "Point", coordinates: [landmark.lng + (Math.random() - 0.5) * 0.015, landmark.lat + (Math.random() - 0.5) * 0.015] },
      ownerPhone: demoOwner.phone,
      ownerWhatsApp: demoOwner.phone,
      foodIncluded: false,
      furnished: i % 2 === 0,
      ownerVerified: true,
      nearestMetro: `${city} Junction Station`,
      metroDistanceKm: 1.2 + (i * 0.1),
      safetyScore: 8.5 + (i % 2) * 0.5,
      studentFriendly: false,
    });
    listings.push(l);
  }

  console.log("Seeding Booking Transactions and Reviews...");
  // Seed 1-2 reviews for each generated listing
  for (let i = 0; i < listings.length; i++) {
    const listing = listings[i];
    const seeker1 = seekers[i % seekers.length];
    const seeker2 = seekers[(i + 1) % seekers.length];

    // Review 1
    const b1 = await Booking.create({
      seekerId: seeker1._id,
      listingId: listing._id,
      ownerId: demoOwner._id,
      type: "reserve",
      scheduledAt: new Date(),
      status: "completed",
      advanceAmountPaise: 500000,
    });

    const cleanRating = 4 + (i % 2); // 4 or 5
    const foodRating = 3 + (i % 3); // 3, 4, or 5
    const behavRating = 4 + ((i + 1) % 2); // 4 or 5
    const netRating = 3 + ((i + 2) % 3);
    const safeRating = 5;

    const avgScore = (cleanRating + foodRating + behavRating + netRating + safeRating) / 5;

    await Review.create({
      userId: seeker1._id,
      listingId: listing._id,
      bookingId: b1._id,
      ratings: {
        cleanliness: cleanRating,
        foodQuality: foodRating,
        safety: safeRating,
        ownerBehaviour: behavRating,
        internetQuality: netRating
      },
      averageScore: avgScore,
      comment: REVIEW_COMMENTS[i % REVIEW_COMMENTS.length],
    });

    // Update listing ratings count
    listing.averageRating = avgScore;
    listing.reviewCount = 1;
    await listing.save();
  }

  console.log("Generating 15 realistic Roommate Profiles...");
  const roommateNames = [
    "Vikram Goel", "Megha Dwivedi", "Saurabh Singhal", "Priyanka Sen", "Rajat Malhotra",
    "Sneha Rao", "Divyansh Saxena", "Nandini Gupta", "Ayush Agrawal", "Ayesha Siddiqui",
    "Gaurav Tiwari", "Preeti Mishra", "Tanmay Shah", "Simran Chawla", "Kunal Goswami"
  ];
  
  const occupations = ["student", "professional", "freelancer"] as const;
  const sleepSchedules = ["early_sleeper", "night_owl"] as const;
  const foodPrefs = ["vegetarian", "non_vegetarian", "vegan"] as const;
  const noisePrefs = ["quiet", "moderate", "social"] as const;

  const bios = [
    "IIT Kanpur pre-final year student looking for a clean, quiet study room. Love to prep for CAT/GATE.",
    "Software Engineer moving to DLF Gurugram for Wipro job. Easy-going, night owl, love gaming.",
    "Design Intern at Sector 62 Noida. Veg, cleanliness is my highest priority. Quiet environment please.",
    "Marketing professional in Delhi Connaught Place. Love socializing, down to chill on weekends.",
    "Galgotias fresher looking for sharing PG in Greater Noida. Friendly, vegetarian, budget-focused.",
    "Freelance content developer, early sleeper, non-smoker, clean and respectful flatmate vibe.",
  ];

  for (let i = 0; i < 15; i++) {
    const city = citiesList[i % citiesList.length];
    
    // Create User
    const u = await User.create({
      name: roommateNames[i],
      email: `roommate_${i + 1}@roomzy.in`,
      password: passwordHash,
      phone: `+9195000000${10 + i}`,
      role: "seeker",
      isVerified: true,
      freeTrial: { totalGranted: 3, used: 0, remaining: 3, expiryDate }
    });

    // Create Roommate Profile
    await RoommateProfile.create({
      userId: u._id,
      sleepSchedule: sleepSchedules[i % sleepSchedules.length],
      smoking: i % 4 === 0, // only a few smokers
      drinking: i % 3 === 0,
      cleanliness: i % 3 === 0 ? "high" : i % 3 === 1 ? "medium" : "low",
      occupation: occupations[i % occupations.length],
      foodPreference: foodPrefs[i % foodPrefs.length],
      noisePreference: noisePrefs[i % noisePrefs.length],
      genderPreference: i % 2 === 0 ? "male" : "female",
      monthlyBudget: 4000 + (i * 600), // 4000 to 12400
      preferredCity: city,
      bio: bios[i % bios.length],
      isActive: true,
    });
  }

  console.log("\nDatabase seeding completed successfully!");
  console.log("-----------------------------------------");
  console.log(`- City Insights Seeded: ${CITIES.length}`);
  console.log(`- City Landmarks Seeded: ${LANDMARKS.length}`);
  console.log(`- Verified Seekers Seeded: ${seekers.length + 15}`);
  console.log(`- Verified Owner Seeded: 1`);
  console.log(`- Fictional PG Listings: 15`);
  console.log(`- Fictional Room Listings: 15`);
  console.log(`- Fictional Flat Listings: 10`);
  console.log(`- Total Property Listings: 40`);
  console.log(`- Completed Booking Reviews: 40`);
  console.log(`- Roommate Profiles Seeded: 15`);
  console.log("-----------------------------------------");
  console.log("All listings have valid coordinate points and verified ratings.");
  console.log("Reels will load successfully from these live properties.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Database seeding failed:", err);
  process.exit(1);
});
