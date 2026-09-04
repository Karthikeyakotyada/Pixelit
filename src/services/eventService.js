export const EVENT_DETAILS = {
  name: "Pixelit 2026",
  tagline: "National Tech, Design & Innovation Conclave",
  dates: "October 24 - 26, 2026",
  venue: "Room 8101, 8th Block",
  institution: "Kalasalingam Academy of Research and Education, Virudhunagar",
  location: "Kalasalingam Academy of Research and Education, Virudhunagar",
  city: "Virudhunagar, Tamil Nadu",
  prizeMoney: "₹50,000",
  organizer: "Pixelit Committee, Dept of CSE, Kalasalingam Academy of Research and Education",
  contactEmail: "helpdesk@klu.ac.in",
  contactPhone: "+91 98765 43210",
  upiId: "pixelit2026@sbi",
  accountHolder: "Pixelit Consortium - KLU",
};

export const DEPARTMENTS = [
  "Computer Science & Engineering (CSE)",
  "Information Technology (IT)",
  "Artificial Intelligence & Data Science (AI & DS)",
  "Electronics & Communication Engineering (ECE)",
  "Electrical & Electronics Engineering (EEE)",
  "Cyber Security & IoT",
  "Mechanical Engineering",
  "Civil Engineering",
  "Biotechnology & Biomedical",
  "Master of Computer Applications (MCA)",
  "Management & Business Studies",
  "Other / Applied Sciences"
];

export const YEARS_OF_STUDY = [
  "1st Year (Fresher)",
  "2nd Year (Sophomore)",
  "3rd Year (Junior)",
  "4th Year (Senior)",
  "Postgraduate / Research"
];

export const SECTIONS = ["A", "B", "C", "D", "E", "F", "Other"];

export const GENDERS = [
  { id: "Male", label: "Male" },
  { id: "Female", label: "Female" },
  { id: "Other", label: "Other / Non-Binary" },
  { id: "Prefer not to say", label: "Prefer not to say" }
];

export const EVENT_TRACKS = [
  {
    id: "hacknova",
    title: "HackNova 36h",
    category: "Flagship Hackathon",
    badge: "Most Popular",
    price: 399,
    teamAllowed: true,
    maxTeamSize: 4,
    description: "36-hour non-stop prototyping marathon with ₹50,000 in prize pools, expert mentors, and hands-on guidance.",
    perks: ["₹50,000 Prize Pool", "36h Mentorship", "Food & Midnight Snacks", "Official Swag & Certificate", "Access to Cloud Credits"],
    icon: "Rocket",
    color: "from-violet-500 to-indigo-600",
    glowColor: "rgba(99, 102, 241, 0.4)",
    totalSeats: 300,
    filledSeats: 218
  },
  {
    id: "pixelcraft",
    title: "PixelCraft",
    category: "UI/UX & Design Slam",
    badge: "Design Track",
    price: 249,
    teamAllowed: true,
    maxTeamSize: 2,
    description: "Battle of interfaces and creative prototyping. Wireframe, design, and animate real-world product solutions.",
    perks: ["Figma Community Spotlight", "UI Design Kit worth ₹5,000", "Portfolio Review by Design Leads", "Prize Pool ₹75,000"],
    icon: "Palette",
    color: "from-pink-500 to-rose-600",
    glowColor: "rgba(236, 72, 153, 0.4)",
    totalSeats: 150,
    filledSeats: 112
  },
  {
    id: "byterace",
    title: "ByteRace 2.0",
    category: "Competitive Coding Sprint",
    badge: "Speed & Logic",
    price: 199,
    teamAllowed: false,
    maxTeamSize: 1,
    description: "High-speed algorithmic duel spanning data structures, dynamic programming, and optimization challenges.",
    perks: ["Ranked Leaderboard", "Direct Interview Shortlists", "Cash Prizes for Top 10", "ByteRace Gold Medal"],
    icon: "Terminal",
    color: "from-amber-500 to-orange-600",
    glowColor: "rgba(245, 158, 11, 0.4)",
    totalSeats: 200,
    filledSeats: 145
  },
  {
    id: "aisummit",
    title: "AI Summit Masterclass",
    category: "Hands-on Workshop",
    badge: "High Demand",
    price: 299,
    teamAllowed: false,
    maxTeamSize: 1,
    description: "Hands-on masterclass in building multimodal AI agents, fine-tuning LLMs, and deploying edge AI models.",
    perks: ["Hands-on GPU Sandbox Lab", "Google/Meta Certified Trainers", "Complete GitHub Starter Kits", "Specialized Certificate"],
    icon: "Cpu",
    color: "from-cyan-500 to-blue-600",
    glowColor: "rgba(6, 182, 212, 0.4)",
    totalSeats: 120,
    filledSeats: 98
  },
  {
    id: "allaccess",
    title: "VIP All-Access Pass",
    category: "Ultimate Conclave Pass",
    badge: "Best Value",
    price: 699,
    teamAllowed: false,
    maxTeamSize: 1,
    description: "All-in-one VIP access to all hackathons, workshops, coding tracks, gaming arena, speaker lounges, and VIP dinners.",
    perks: ["Access to ALL 5 Tracks", "Exclusive Pixelit Hoodie & Swag Kit", "Reserved Front-Row Seating", "Networking VIP Dinner"],
    icon: "Sparkles",
    color: "from-emerald-500 to-teal-600",
    glowColor: "rgba(16, 185, 129, 0.4)",
    totalSeats: 100,
    filledSeats: 74
  }
];

export const PROMO_CODES = {
  PIXELIT20: { type: "percent", value: 20, label: "20% Off Conclave Pass" },
  EARLYBIRD: { type: "flat", value: 100, label: "₹100 Flat Early Bird Discount" },
  CAMPUS50: { type: "flat", value: 50, label: "₹50 Campus Partner Discount" },
};
