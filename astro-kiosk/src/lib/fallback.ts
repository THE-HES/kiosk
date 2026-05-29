// Fallback content used when Sanity isn't configured or is unreachable.
// This is the same dataset the prototype shows.
// Once you've seeded Sanity, the live data wins automatically (see content.ts).

export const FALLBACK = {
  programs: [
    { _id: "p1", group: "Early Childhood", title: "Preschool & Early Childhood", summary: "Educational programs for children ages 2.5 to 5, including instructional gym, music, movement, and arts & crafts." },
    { _id: "p2", group: "Youth & Teen Programs", title: "After School Program", summary: "Academic support, life skills, and social-emotional development for ages 4 to 14." },
    { _id: "p3", group: "Youth & Teen Programs", title: "Vacation Program", summary: "Full-day coverage (8:00 AM – 6:00 PM) for children during school holidays and recesses." },
    { _id: "p4", group: "Youth & Teen Programs", title: "Summer Camp", summary: "Summer experiences for campers ages 4 to 16, featuring a specialized Teen Unit." },
    { _id: "p5", group: "Youth & Teen Programs", title: "Teen Leadership Council", summary: "A free, year-long program for ages 13 to 19 focusing on life skills, college/career prep, financial literacy, and social outings." },
    { _id: "p6", group: "Youth & Teen Programs", title: "Music School", summary: "Private instrument instruction with expert teachers for all ages and skill levels." },
    { _id: "p7", group: "Health, Fitness & Aquatics", title: "Aquatics Center", summary: "Full swim center with lessons for every age and skill level — from parent-and-tot to adult lap swim." },
    { _id: "p8", group: "Health, Fitness & Aquatics", title: "Fitness Center", summary: "Gym, sauna, Yoga, Zumba, and Cardio Kickboxing classes for adults." },
    { _id: "p9", group: "Health, Fitness & Aquatics", title: "Youth Sports", summary: "Basketball, soccer, and martial arts leagues." },
  ],
  services: [
    { _id: "s1", group: "Basic Needs, Health & Community Support", title: "Food Pantry", summary: "Providing critical food distribution and an easy online ordering system to support local families facing food insecurity." },
    { _id: "s2", group: "Basic Needs, Health & Community Support", title: "Benefits & Entitlements Access", summary: "Dedicated advocacy and hands-on assistance navigating public resources, including SNAP (food stamps), SSI, and housing assistance." },
    { _id: "s3", group: "Basic Needs, Health & Community Support", title: "Community Health & Prevention", summary: "Public health initiatives, educational workshops, and an OASAS-funded Drug and Alcohol Prevention Program." },
    { _id: "s4", group: "Basic Needs, Health & Community Support", title: "Senior Adult Program", summary: "Social, educational, and recreational activities, crisis intervention, legal/financial consultations, and community trips for older adults." },
    { _id: "s5", group: "Family & Supportive Children's Programs", title: "R.A.P. Room After-School Inclusion (Ages 4–16)", summary: "A specialized after-school space running Monday through Friday." },
    { _id: "s6", group: "Family & Supportive Children's Programs", title: "Camp Xtra", summary: "Inclusive summer camp experience for children with disabilities, integrated with mainstream camp activities." },
    { _id: "s7", group: "Family & Supportive Children's Programs", title: "It Takes A Village", summary: "Parent support group series — drop in on Zoom or in person." },
  ],
  events: [
    { _id: "e1", title: "H.E.S. Annual Street Fair", startsAt: "2026-06-07T15:00:00Z", summary: "Free admission! Live music, food vendors, kids' rides, raffles, and community booths. Fun & entertainment for the whole family. 11 AM – 5 PM on Seaview Ave." },
    { _id: "e2", title: "Summer Camp Open House", startsAt: "2026-05-30T14:00:00Z", summary: "Tour the facilities, meet our counselors, and register for our June 29 – August 19 program. Camp Xtra spots still available." },
    { _id: "e3", title: "It Takes A Village — Screen Time & Tech", startsAt: "2026-05-28T23:00:00Z", summary: "Free parent support session — navigating technology in today's digital world. Hybrid (Zoom + in-person)." },
    { _id: "e4", title: "Flooding 101 & Rain Garden Clean-Up", startsAt: "2026-06-14T14:00:00Z", summary: "Community environmental volunteer event. Learn about urban flooding, then help tend the H.E.S. rain garden." },
  ],
  calendar: [
    { _id: "c1", title: "Food Pantry", startsAt: "2026-05-21T13:30:00Z", endsAt: "2026-05-21T18:00:00Z", room: "Lobby" },
    { _id: "c2", title: "Senior Yoga", startsAt: "2026-05-21T14:00:00Z", endsAt: "2026-05-21T15:00:00Z", room: "Studio B" },
    { _id: "c3", title: "Lap Swim", startsAt: "2026-05-21T16:00:00Z", endsAt: "2026-05-21T17:00:00Z", room: "Aquatics" },
    { _id: "c4", title: "After School Program", startsAt: "2026-05-21T19:30:00Z", endsAt: "2026-05-21T22:00:00Z", room: "Room 204" },
    { _id: "c5", title: "Teen Leadership Council", startsAt: "2026-05-21T22:00:00Z", endsAt: "2026-05-22T00:00:00Z", room: "Teen Lounge" },
    { _id: "c6", title: "Cardio Kickboxing", startsAt: "2026-05-21T23:00:00Z", endsAt: "2026-05-22T00:30:00Z", room: "Studio A" },
  ],
};
