import { CityInsight } from "../models/CityInsight.js";
import { CityLandmark } from "../models/CityLandmark.js";

const CITIES = [
  {
    city: "Noida",
    state: "Uttar Pradesh",
    slug: "noida",
    avgPgRent: 8500,
    avgRoomRent: 12000,
    studentAreas: ["Sector 62", "Sector 18", "Greater Noida"],
    professionalAreas: ["Sector 62", "Film City", "Noida Expressway"],
    colleges: ["Amity University", "JIIT", "Galgotias"],
    itParks: ["Sector 62 IT Hub", "Noida Special Economic Zone"],
    safetyScore: 8.2,
    connectivityScore: 8.8,
    costOfLivingIndex: 72,
    metroLines: ["Blue Line (Noida City Centre)", "Aqua Line"],
    foodScene: "Strong North Indian & cloud kitchen options near Sector 62.",
    transportGuide: "Metro + shared autos dominate. E-rickshaws for last-mile in sectors.",
    relocationSummary:
      "Ideal for Delhi-NCR interns and first jobs. Sector 62 offers the best PG density near corporates.",
  },
  {
    city: "Bangalore",
    state: "Karnataka",
    slug: "bangalore",
    avgPgRent: 11000,
    avgRoomRent: 16000,
    studentAreas: ["Koramangala", "HSR Layout", "BTM"],
    professionalAreas: ["Whitefield", "Electronic City", "ORR Belt"],
    colleges: ["Christ University", "RV College", "PES"],
    itParks: ["Embassy Tech Village", "Manyata Tech Park", "Electronic City"],
    safetyScore: 8.5,
    connectivityScore: 9.0,
    costOfLivingIndex: 85,
    metroLines: ["Purple Line", "Green Line"],
    foodScene: "Excellent variety — South Indian, cafes, and late-night delivery.",
    transportGuide: "Namma Metro + BMTC. Cab apps essential for ORR commutes.",
    relocationSummary:
      "India's top relocation city for tech. Budget more for ORR/Whitefield proximity.",
  },
  {
    city: "Pune",
    state: "Maharashtra",
    slug: "pune",
    avgPgRent: 9000,
    avgRoomRent: 13000,
    studentAreas: ["Viman Nagar", "Kothrud", "Hinjewadi fringe"],
    professionalAreas: ["Hinjewadi", "Magarpatta", "Baner"],
    colleges: ["MIT ADT", "Symbiosis", "COEP"],
    itParks: ["Rajiv Gandhi Infotech Park Hinjewadi", "Magarpatta City"],
    safetyScore: 8.4,
    connectivityScore: 8.0,
    costOfLivingIndex: 78,
    metroLines: ["Pune Metro (Phase 1)"],
    foodScene: "Maharashtrian staples plus strong student-friendly canteens.",
    transportGuide: "PMPML buses + two-wheeler culture. Metro expanding to Hinjewadi.",
    relocationSummary:
      "Balanced cost vs Mumbai. Hinjewadi for Infosys/Wipro clusters; Viman Nagar for airport proximity.",
  },
  {
    city: "Hyderabad",
    state: "Telangana",
    slug: "hyderabad",
    avgPgRent: 9500,
    avgRoomRent: 14000,
    studentAreas: ["Madhapur", "Kukatpally", "Gachibowli fringe"],
    professionalAreas: ["HITEC City", "Gachibowli", "Financial District"],
    colleges: ["BITS Pilani Hyderabad", "OU", "IIIT Hyderabad"],
    itParks: ["HITEC City", "Raheja Mindspace", "Financial District"],
    safetyScore: 8.6,
    connectivityScore: 8.5,
    costOfLivingIndex: 76,
    metroLines: ["Blue Line", "Green Line", "Red Line"],
    foodScene: "Biryani capital — strong hostel/PG mess culture.",
    transportGuide: "Metro covers IT corridor well. TSRTC for suburbs.",
    relocationSummary:
      "Fast-growing IT hub with lower rents than Bangalore for similar roles.",
  },
  {
    city: "Mumbai",
    state: "Maharashtra",
    slug: "mumbai",
    avgPgRent: 14000,
    avgRoomRent: 22000,
    studentAreas: ["Andheri", "Dadar", "Navi Mumbai"],
    professionalAreas: ["BKC", "Powai", "Goregaon"],
    colleges: ["Mumbai University", "NMIMS", "IIT Bombay (Powai)"],
    itParks: ["Powai IT Park", "SEEPZ", "Navi Mumbai CBD"],
    safetyScore: 7.8,
    connectivityScore: 9.2,
    costOfLivingIndex: 100,
    metroLines: ["Western Line", "Central Line", "Metro One"],
    foodScene: "Unmatched street food and delivery ecosystem.",
    transportGuide: "Local trains are lifeline. Live near your line to save hours daily.",
    relocationSummary:
      "Highest rents in India — prioritize commute over square footage.",
  },
  {
    city: "Delhi",
    state: "Delhi",
    slug: "delhi",
    avgPgRent: 10000,
    avgRoomRent: 15000,
    studentAreas: ["North Campus", "South Campus", "Laxmi Nagar"],
    professionalAreas: ["Connaught Place", "Gurgaon border", "Nehru Place"],
    colleges: ["Delhi University", "JNU", "DTU"],
    itParks: ["Nehru Place", "Okhla Phase 3"],
    safetyScore: 7.5,
    connectivityScore: 9.1,
    costOfLivingIndex: 88,
    metroLines: ["Yellow", "Blue", "Violet", "Pink Lines"],
    foodScene: "Budget eats excellent near campuses.",
    transportGuide: "Metro-first city. Auto/Cab for late nights.",
    relocationSummary:
      "DU students target North Campus PGs; professionals often choose Noida/Gurgaon and commute.",
  },
  {
    city: "Jaipur",
    state: "Rajasthan",
    slug: "jaipur",
    avgPgRent: 6500,
    avgRoomRent: 9000,
    studentAreas: ["Malviya Nagar", "Raja Park"],
    professionalAreas: ["Mansarovar", "Vaishali Nagar", "Sitapura IT"],
    colleges: ["MNIT", "Manipal Jaipur"],
    itParks: ["Sitapura Industrial Area", "Mansarovar IT offices"],
    safetyScore: 8.0,
    connectivityScore: 7.2,
    costOfLivingIndex: 62,
    metroLines: ["Jaipur Metro (limited)"],
    foodScene: "Affordable Rajasthani thalis dominate.",
    transportGuide: "Metro limited — rely on buses and ride-hailing.",
    relocationSummary:
      "Popular origin city for relocations to NCR and Bangalore.",
  },
  {
    city: "Lucknow",
    state: "Uttar Pradesh",
    slug: "lucknow",
    avgPgRent: 6000,
    avgRoomRent: 8500,
    studentAreas: ["Gomti Nagar", "Aliganj"],
    professionalAreas: ["Gomti Nagar", "Hazratganj"],
    colleges: ["IIT Lucknow", "BBAU", "Lucknow University"],
    itParks: ["Gomti Nagar office clusters"],
    safetyScore: 8.1,
    connectivityScore: 7.0,
    costOfLivingIndex: 58,
    metroLines: ["Lucknow Metro"],
    foodScene: "Famous for kebabs and student budgets.",
    transportGuide: "Metro on north-south corridor; autos elsewhere.",
    relocationSummary:
      "Many interns relocate from Lucknow to Noida/Pune for first roles.",
  },
  {
    city: "Kanpur",
    state: "Uttar Pradesh",
    slug: "kanpur",
    avgPgRent: 5500,
    avgRoomRent: 7500,
    studentAreas: ["Kalyanpur", "Swaroop Nagar"],
    professionalAreas: ["Civil Lines", "MG Road"],
    colleges: ["IIT Kanpur", "HBTU", "CSJM"],
    itParks: ["Limited — mostly industrial"],
    safetyScore: 7.9,
    connectivityScore: 6.8,
    costOfLivingIndex: 55,
    metroLines: [],
    foodScene: "Very affordable mess culture near IIT.",
    transportGuide: "Cycle-friendly campus area; buses for city.",
    relocationSummary:
      "Major student export city — plan Noida/Bangalore moves 4–6 weeks ahead.",
  },
];

const LANDMARKS: {
  city: string;
  name: string;
  type: "metro" | "college" | "it_park" | "hospital" | "market" | "office";
  locality?: string;
  lng: number;
  lat: number;
  searchAliases: string[];
}[] = [
  { city: "Noida", name: "Sector 62 Metro", type: "metro", locality: "Sector 62", lng: 77.3649, lat: 28.6271, searchAliases: ["sector 62", "noida sector 62 metro"] },
  { city: "Noida", name: "Amity University", type: "college", locality: "Sector 125", lng: 77.332, lat: 28.544, searchAliases: ["amity"] },
  { city: "Noida", name: "Sector 62 IT Hub", type: "it_park", locality: "Sector 62", lng: 77.368, lat: 28.622, searchAliases: ["infosys noida", "it park sector 62"] },
  { city: "Bangalore", name: "Manyata Tech Park", type: "it_park", locality: "Nagavara", lng: 77.619, lat: 13.047, searchAliases: ["manyata", "bangalore it park"] },
  { city: "Bangalore", name: "MG Road Metro", type: "metro", locality: "CBD", lng: 77.606, lat: 12.975, searchAliases: ["mg road metro"] },
  { city: "Pune", name: "Hinjewadi IT Park", type: "it_park", locality: "Hinjewadi", lng: 73.739, lat: 18.591, searchAliases: ["infosys pune", "hinjewadi", "rajiv gandhi infotech"] },
  { city: "Pune", name: "Symbiosis Viman Nagar", type: "college", locality: "Viman Nagar", lng: 73.91, lat: 18.57, searchAliases: ["symbiosis pune"] },
  { city: "Hyderabad", name: "HITEC City Metro", type: "metro", locality: "Madhapur", lng: 78.383, lat: 17.443, searchAliases: ["hitec city", "hyderabad it park"] },
  { city: "Delhi", name: "Delhi University North Campus", type: "college", locality: "North Campus", lng: 77.21, lat: 28.704, searchAliases: ["du north campus", "delhi university"] },
  { city: "Mumbai", name: "Powai IT Park", type: "it_park", locality: "Powai", lng: 72.905, lat: 19.117, searchAliases: ["powai", "iit bombay area"] },
];

export async function seedCityData(): Promise<void> {
  for (const c of CITIES) {
    await CityInsight.findOneAndUpdate({ city: c.city }, c, { upsert: true });
  }
  for (const l of LANDMARKS) {
    await CityLandmark.findOneAndUpdate(
      { city: l.city, name: l.name },
      {
        ...l,
        location: { type: "Point", coordinates: [l.lng, l.lat] },
      },
      { upsert: true }
    );
  }
}
