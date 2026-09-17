import api from './api';

export const EVENT_DETAILS = {
  name: "Pixelit",
  tagline: "National Tech, Design & Innovation Conclave",
  institution: "Kalasalingam Academy of Research and Education, Virudhunagar",
  location: "Kalasalingam Academy of Research and Education, Virudhunagar",
  city: "Virudhunagar, Tamil Nadu",
  organizer: "Pixelit Committee, Dept of CSE, Kalasalingam Academy of Research and Education",
  contactEmail: "pixelitkalasalingam@gmail.com",
  contactPhone: "+91 7032042390",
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
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Others"
];

export const SECTIONS = ["A", "B", "C", "D", "E", "F", "Other"];

export const GENDERS = [
  { id: "Male", label: "Male" },
  { id: "Female", label: "Female" },
  { id: "Other", label: "Other / Non-Binary" },
];

export const COLLEGES = [
  "Kalasalingam Academy of Research and Education",
  "Other"
];

export const RESIDENCE_TYPES = [
  "Day Scholar",
  "Hosteller"
];

export const HOSTELS_BY_GENDER = {
  Male: ["MH-1", "MH-2", "MH-3", "MH-6", "PG"],
  Female: ["LH-1", "LH-2", "LH-3", "LH-4"],
  Other: ["MH-1", "MH-2", "MH-3", "MH-6", "PG", "LH-1", "LH-2", "LH-3"]
};

export const getHostelOptions = (gender) => {
  if (gender === 'Female') return HOSTELS_BY_GENDER.Female;
  if (gender === 'Male') return HOSTELS_BY_GENDER.Male;
  return HOSTELS_BY_GENDER.Other;
};

export async function getPublicEvents() {
  try {
    const res = await api.get('/event');
    if (res?.success && Array.isArray(res.data)) {
      return res.data;
    }
  } catch (err) {
    console.error('[Event Service] getPublicEvents error:', err.message);
  }
  return [];
}

export async function getPublicEventById(eventId) {
  try {
    const res = await api.get(`/event/${eventId}`);
    if (res?.success && res.data) {
      return res.data;
    }
  } catch (err) {
    console.error('[Event Service] getPublicEventById error:', err.message);
  }
  return null;
}
