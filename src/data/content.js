export const email = "info@excelmedia.in";
export const whatsappHref = "https://wa.me/919650501305";

export const offices = [
  {
    name: "New Delhi",
    address: "LGF, A-66 South Extension-2, New Delhi 110049, India",
    phone: "+91 11 2626 9090",
    tel: "tel:+911126269090",
    timezone: "Asia/Kolkata",
    mapQuery: "LGF, A-66 South Extension-2, New Delhi 110049, India",
  },
  {
    name: "London",
    address: "111 King's Cross Road, London WC1X 9LR, United Kingdom",
    phone: "+44 7459 224544",
    tel: "tel:+447459224544",
    timezone: "Europe/London",
    mapQuery: "111 King's Cross Road, London WC1X 9LR, United Kingdom",
  },
];

export const films = [
  { title: "UP Tourism" },
  { title: "Air India Entertainment" },
  { title: "HCL", year: "2017" },
  { title: "Petronet LNG" },
  { title: "RICS at 150 years" },
  { title: "Himachal Pradesh Global Investors' Meet", year: "2019" },
];

const stillDescriptions = [
  "Illustrative stock photograph of a professional camera operator working with film equipment in Dhaka, Bangladesh.",
  "Illustrative stock photograph of a camera and microphone filming an architectural scene in Srinagar, India.",
  "Illustrative stock photograph of a videographer filming a green outdoor location in Gujarat, India.",
  "Illustrative stock photograph of a crew operating a cinema camera on a city film set.",
  "Illustrative stock photograph of a cinema camera and track setup at an outdoor forest location.",
  "Illustrative stock photograph of filmmakers operating a cinema camera in a rocky landscape.",
  "Illustrative stock photograph of a crew working with a camera and lighting on an indoor set.",
  "Illustrative stock photograph of a small film crew preparing a camera indoors.",
  "Illustrative stock photograph of a cinema camera and production cases assembled outdoors.",
  "Illustrative stock photograph of a camera rig above an Indian city at night.",
  "Illustrative stock photograph of a professional video-editing workspace with monitors and a timeline.",
  "Illustrative stock photograph of a production crew setting up a cinema camera outdoors.",
];

const stillDimensions = [
  [1800, 1200],
  [1800, 2400],
  [1800, 2700],
  [1600, 900],
  [1600, 1067],
  [1600, 1067],
  [1600, 1067],
  [1600, 1067],
  [1600, 2071],
  [1800, 1200],
  [1600, 1067],
  [1600, 900],
];

export const stills = stillDescriptions.map((alt, index) => {
  const number = String(index + 1).padStart(2, "0");
  const [width, height] = stillDimensions[index];
  return {
    src: `/images/stills/still-${number}.jpg`,
    optimizedSrcSet: [320, 640, 1200]
      .map((size) => `/images/stills/optimized/still-${number}-${size}.webp ${size}w`)
      .join(", "),
    width,
    height,
    alt,
  };
});

export const services = [
  {
    id: "films",
    number: "01",
    title: "Films",
    summary: "Film and television production from research and development through delivery.",
    intro:
      "Production support for features, episodic work, commercials and branded content, with creative and technical teams working to the brief.",
    points: [
      "Research and story development",
      "Cinematography and camera crews",
      "Archive footage sourcing",
      "Drone and aerial filming coordination",
      "Editorial, sound, VFX and finishing",
    ],
  },
  {
    id: "pre-production",
    number: "02",
    title: "Pre-production",
    summary: "Research, scripts, locations, permissions, casting, crew and equipment.",
    intro:
      "The preparation work is organised around the schedule, locations and requirements of each production.",
    points: [
      "Research, scripts and storyboards",
      "Location scouting and management",
      "Film permits and local authority permissions",
      "Casting and talent sourcing",
      "Crew, equipment and production facilities",
    ],
  },
  {
    id: "production-logistics",
    number: "03",
    title: "Production logistics",
    summary: "Travel, accommodation, transfers and coordination for the unit.",
    intro:
      "Local production coordination for visiting and domestic crews working across South Asia.",
    points: [
      "Budgets, schedules and call sheets",
      "Customs and carnet support",
      "Crew coordination, payroll and insurance",
      "Hotels, catering and ground transfers",
      "Field guides, set safety and aerial systems",
    ],
  },
  {
    id: "post-production",
    number: "04",
    title: "Post-production",
    summary: "Editorial, sound, graphics and finishing in studio or on location.",
    intro:
      "Post-production support includes established editing suites and delivery options for teams working in India and the region.",
    points: [
      "Avid, Final Cut Pro and Adobe Premiere suites",
      "Remote and on-location editing",
      "Voice-overs, sound mixing and original music",
      "Graphics, VFX and format transfers",
      "High-speed file delivery, including same-day transfer",
    ],
  },
];

export const additionalCapabilities = [
  "Communications and public relations",
  "Digital and social media",
  "Web design and development",
  "Photography and videography",
];

export const team = [
  {
    name: "Rakesh Jha",
    role: "Creative Director",
    image: "/images/team/rakesh-jha.jpg",
    bio: "Works across advertising, filmmaking and direction, including television commercials, documentaries and corporate films.",
  },
  {
    name: "James Routh",
    role: "International Creative Consultant",
    image: "/images/team/james-routh.jpg",
    bio: "London-based filmmaker whose work includes factual documentaries and films for brands and broadcasters.",
  },
  {
    name: "Uttama Pandit",
    role: "Associate Director (Films and Communication)",
    image: "/images/team/uttama-pandit.jpg",
    bio: "Works across corporate films, television commercials, training films and international co-productions.",
  },
  {
    name: "Rohit Dhikyawar",
    role: "Video Journalist",
    image: "/images/team/rohit-dhikyawar.jpg",
    bio: "Filmmaker and video journalist working across commercials, promos, documentaries and corporate films.",
  },
  {
    name: "Parthasarathy Ghosh",
    role: "Chief Editor",
    image: "/images/team/parthasarathy-ghosh.jpg",
    bio: "Writer, editor and media communications professional. His film-making work began in 1989.",
  },
  {
    name: "Santosh Singh",
    role: "Director of Photography & Chief Camera Operator",
    image: "/images/team/santosh-singh.jpg",
    bio: "Director of photography and camera operator working across features, commercials, documentaries and broadcast.",
  },
  {
    name: "Rajiv Singh",
    role: "Head of Production",
    bio: "Plans production schedules and coordinates bookings for locations, equipment, resources and supplies.",
  },
  {
    name: "Govind Kumar Gupta",
    role: "Office Co-ordinator",
    bio: "Coordinates the Excel Media office and studio environment.",
  },
  {
    name: "Achyut Gogoi (AG)",
    role: "Professional Photographer",
    bio: "Photographer working across fashion, commercial and editorial assignments; working independently since 2010.",
  },
];

export const pageMeta = {
  "/": {
    title: "Excel Media — Film Production in South Asia",
    description:
      "Film production, line production and post-production support from New Delhi and London.",
  },
  "/work": {
    title: "Work — Excel Media",
    description:
      "Selected Excel Media film credits and illustrative stock photographs of production crews, locations and post-production.",
  },
  "/services": {
    title: "Production Services — Excel Media",
    description:
      "Production, preparation, logistics and post-production services for film and television.",
  },
  "/about": {
    title: "About Excel Media",
    description:
      "Meet Excel Media, with offices in New Delhi and London and production support across South Asia.",
  },
  "/team": {
    title: "Team — Excel Media",
    description:
      "Meet the film, production, editorial and photography professionals at Excel Media.",
  },
  "/contact": {
    title: "Contact Excel Media",
    description:
      "Contact Excel Media's New Delhi and London offices about a film or television production.",
  },
};
