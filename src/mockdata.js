/**
 * Mock project data for the videographer portfolio grid.
 *
 * Each project has:
 *   - id:          unique identifier (matches the 1-based image file name)
 *   - img:         numeric index used to load ./src/assets/images/{img}.jpg
 *   - title:       display name of the project
 *   - description: short creative description shown in the sidebar
 *   - roles:       array of role strings (shown as tags)
 *   - year:        production year
 *   - client:      client or brand name
 */
export const projects = [
  {
    id: 1,
    img: 1,
    title: "Golden Hour",
    description:
      "A sun-drenched visual essay capturing the slow drift of late-afternoon light across the Belgian coast.",
    roles: ["Videographer", "Color Grading"],
    year: 2024,
    client: "Self-initiated",
  },
  {
    id: 2,
    img: 2,
    title: "Concrete Pulse",
    description:
      "Urban architecture meets kinetic energy — a short-form branded film for a Ghent real-estate developer.",
    roles: ["Director", "Editor"],
    year: 2023,
    client: "Reverie Develop",
  },
  {
    id: 3,
    img: 3,
    title: "Nomad",
    description:
      "A four-minute travel film following a solo journey through Morocco's Sahara, shot entirely handheld.",
    roles: ["Videographer", "Editor", "Sound Design"],
    year: 2024,
    client: "Self-initiated",
  },
  {
    id: 4,
    img: 4,
    title: "Halo",
    description:
      "Music video for emerging electronic artist Ayra — ambient textures, double-exposures and abstracted light.",
    roles: ["Director", "Videographer", "VFX"],
    year: 2023,
    client: "Ayra / Kino Records",
  },
  {
    id: 5,
    img: 5,
    title: "Saison",
    description:
      "A seasonal campaign for a Bruges-based restaurant focusing on hyper-local, ingredient-driven cuisine.",
    roles: ["Videographer", "Editor", "Color Grading"],
    year: 2024,
    client: "Restaurant Saison",
  },
  {
    id: 6,
    img: 6,
    title: "Shift",
    description:
      "Corporate brand film for a Brussels fintech startup — minimal aesthetic, precise motion, sharp narrative.",
    roles: ["Director", "Editor", "Motion Graphics"],
    year: 2023,
    client: "Shift Financial",
  },
  {
    id: 7,
    img: 7,
    title: "Deep Water",
    description:
      "Underwater documentary short exploring the kelp forests of the North Sea — shot in 4K on a buoyancy-neutral rig.",
    roles: ["Videographer", "Editor"],
    year: 2022,
    client: "Ocean Watch BE",
  },
  {
    id: 8,
    img: 8,
    title: "Pulse",
    description:
      "Event recap film for a 3-day electronic music festival — 72 hours condensed into 90 seconds of pure energy.",
    roles: ["Videographer", "Editor", "Color Grading"],
    year: 2024,
    client: "Pulse Festival",
  },
  {
    id: 9,
    img: 9,
    title: "Studio 47",
    description:
      "Behind-the-lens documentary following a sculptor across a year-long project at their Antwerp studio.",
    roles: ["Videographer", "Director", "Editor"],
    year: 2023,
    client: "Studio 47",
  },
  {
    id: 10,
    img: 10,
    title: "Vague",
    description:
      "Slow-cinema fashion film for a Parisian label — single unbroken 8-minute take, Steadicam, natural light only.",
    roles: ["Director", "Videographer"],
    year: 2024,
    client: "Maison Vague",
  },
  {
    id: 11,
    img: 11,
    title: "Echo",
    description:
      "Animation-led brand identity video for a podcast network — hand-drawn assets composited over live footage.",
    roles: ["Animator", "Compositor", "Editor"],
    year: 2023,
    client: "Echo Media",
  },
  {
    id: 12,
    img: 12,
    title: "Terroir",
    description:
      "Vineyard commission for a craft winery in the Ardennes — capturing the full journey from vine to glass.",
    roles: ["Videographer", "Editor", "Color Grading"],
    year: 2022,
    client: "Domaine des Fagnes",
  },
  {
    id: 13,
    img: 13,
    title: "Kinship",
    description:
      "A documentary portrait of a multi-generational Flemish farming family, submitted to IDFA 2024.",
    roles: ["Director", "Videographer", "Editor"],
    year: 2024,
    client: "Self-initiated",
  },
  {
    id: 14,
    img: 14,
    title: "Arc",
    description:
      "Showreel of architectural flythrough animations for a Rotterdam firm specialising in civic infrastructure.",
    roles: ["Animator", "3D Generalist", "Motion Graphics"],
    year: 2023,
    client: "Studio Arc",
  },
  {
    id: 15,
    img: 15,
    title: "Latitude",
    description:
      "Aerial campaign shot across three countries using a custom long-range drone rig — landscapes as abstract paintings.",
    roles: ["Videographer", "Drone Operator", "Editor"],
    year: 2024,
    client: "Latitude Outdoors",
  },
];
