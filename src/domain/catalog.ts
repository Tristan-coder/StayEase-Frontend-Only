export type RoomType = {
  id: string;
  name: string;
  category: string;
  nightly: number;
  capacity: number;
  bed: string;
  size: number;
  photos: number[];
  description: string;
  amenities: string[];
};
export const hotel = {
  name: "StayEase",
  place: "El Nido, Palawan",
  address: "Coral Bay Promenade, El Nido, Palawan, Philippines (fictional)",
  email: "hello@stayease.example",
  arrival: "Check-in from 3:00 PM · Check-out by 11:00 AM",
};
const features = [
  "High-speed Wi-Fi",
  "Air conditioning",
  "Breakfast",
  "Ocean view",
  "Private balcony",
  "Separate living area",
  "Soaking tub",
  "Family friendly",
  "Work desk",
];
export const rooms: RoomType[] = [
  {
    id: "classic-room",
    name: "Classic Room",
    category: "Guest rooms",
    nightly: 3600,
    capacity: 2,
    bed: "Queen",
    size: 25,
    photos: [1, 2],
    description:
      "A quiet island retreat with crisp linen, handwoven textures, and soft morning light.",
    amenities: [features[0], features[1], features[8]],
  },
  {
    id: "superior-room",
    name: "Superior Room",
    category: "Guest rooms",
    nightly: 3950,
    capacity: 2,
    bed: "King",
    size: 29,
    photos: [2, 1],
    description:
      "A little more room to slow down. Natural timber and light linen bring the outdoors in.",
    amenities: [features[0], features[1], features[2]],
  },
  {
    id: "deluxe-king",
    name: "Deluxe King Room",
    category: "Guest rooms",
    nightly: 4200,
    capacity: 2,
    bed: "King",
    size: 35,
    photos: [1, 3, 4],
    description:
      "Hand-finished rattan, a generous king bed, and a sunlit reading nook make this a favorite for slow mornings.",
    amenities: [features[0], features[1], features[2], features[4]],
  },
  {
    id: "deluxe-twin",
    name: "Deluxe Twin Room",
    category: "Guest rooms",
    nightly: 4500,
    capacity: 2,
    bed: "Twin",
    size: 37,
    photos: [2, 4, 1],
    description:
      "Two separate beds, soft coastal tones, and plenty of room to unwind after a day out on the water.",
    amenities: [features[0], features[1], features[2], features[8]],
  },
  {
    id: "premier-ocean",
    name: "Premier Ocean View",
    category: "Ocean view",
    nightly: 5850,
    capacity: 3,
    bed: "King",
    size: 44,
    photos: [3, 1, 4],
    description:
      "Wake to open views of the bay. A private balcony makes the first coffee of the day worth lingering over.",
    amenities: [features[0], features[2], features[3], features[4]],
  },
  {
    id: "family-suite",
    name: "Family Suite",
    category: "Suites",
    nightly: 6900,
    capacity: 5,
    bed: "King + Twin",
    size: 62,
    photos: [2, 4, 3],
    description:
      "Two sleeping zones and a separate lounge leave plenty of room for families to make themselves at home.",
    amenities: [features[0], features[2], features[5], features[7]],
  },
  {
    id: "executive-suite",
    name: "Executive Suite",
    category: "Suites",
    nightly: 7500,
    capacity: 3,
    bed: "King",
    size: 65,
    photos: [4, 3, 1],
    description:
      "A spacious, quietly elegant suite with a lounge, a deep soaking tub, and a private balcony.",
    amenities: [
      features[0],
      features[2],
      features[4],
      features[5],
      features[6],
    ],
  },
  {
    id: "presidential-suite",
    name: "Presidential Suite",
    category: "Suites",
    nightly: 11900,
    capacity: 6,
    bed: "Two Kings",
    size: 110,
    photos: [4, 3, 2],
    description:
      "Our most generous retreat: two king beds, a sweeping lounge, and a terrace with room for everyone.",
    amenities: [...features],
  },
];
export const findRoom = (id: string) => rooms.find((r) => r.id === id);
export const amenities = features;
export const reviews = [
  ["Ana M.", "The balcony became our favorite place for coffee."],
  [
    "Miguel R.",
    "We loved the quiet mornings and the thoughtful little details.",
  ],
  ["Paula S.", "The family suite gave all of us room to settle in."],
  ["Leo T.", "A lovely place to slow down after island hopping."],
  ["Jo R.", "Beautiful rooms and an easy arrival."],
  ["Rina P.", "Our favorite part was the pool at sunset."],
  ["Dee A.", "The twin room was just right for our weekend."],
  ["Sam L.", "It felt warm and welcoming from the first evening."],
];
