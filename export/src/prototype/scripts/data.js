// H.E.S. Kiosk — content data (used by both prototype and matches Sanity schema)

window.HES_DATA = {
  programs: [
    {
      group: "Early Childhood",
      iconBg: "#F5C400",
      icon: "baby",
      items: [
        { label: "Preschool & Early Childhood", text: "Educational programs for children ages 2.5 to 5, including instructional gym, music, movement, and arts & crafts." },
      ],
    },
    {
      group: "Youth & Teen Programs",
      iconBg: "#E8363A",
      icon: "backpack",
      items: [
        { label: "After School Program", text: "Academic support, life skills, and social-emotional development for ages 4 to 14." },
        { label: "Vacation Program", text: "Full-day coverage (8:00 AM – 6:00 PM) for children during school holidays and recesses." },
        { label: "Summer Camp", text: "Summer experiences for campers ages 4 to 16, featuring a specialized Teen Unit." },
        { label: "Teen Leadership Council", text: "A free, year-long program for ages 13 to 19 focusing on life skills, college/career prep, financial literacy, and social outings." },
        { label: "Music School", text: "Private instrument instruction with expert teachers for all ages and skill levels." },
      ],
    },
    {
      group: "Health, Fitness & Aquatics",
      iconBg: "#2AAB47",
      icon: "wave",
      items: [
        { label: "Aquatics Center", text: "Full swim center with lessons for every age and skill level — from parent-and-tot to adult lap swim." },
        { label: "Fitness Center", text: "Gym, sauna, Yoga, Zumba, and Cardio Kickboxing classes for adults." },
        { label: "Youth Sports", text: "Basketball, soccer, and martial arts leagues." },
      ],
    },
  ],
  services: [
    {
      group: "Basic Needs, Health & Community Support",
      iconBg: "#F26522",
      icon: "heart",
      items: [
        { label: "Food Pantry", text: "Providing critical food distribution and an easy online ordering system to support local families facing food insecurity." },
        { label: "Benefits & Entitlements Access", text: "Dedicated advocacy and hands-on assistance navigating public resources, including SNAP (food stamps), SSI, and housing assistance." },
        { label: "Community Health & Prevention", text: "Public health initiatives, educational workshops, and an OASAS-funded Drug and Alcohol Prevention Program." },
        { label: "Senior Adult Program", text: "Social, educational, and recreational activities, crisis intervention, legal/financial consultations, and community trips for older adults." },
      ],
    },
    {
      group: "Family & Supportive Children's Programs",
      iconBg: "#F5C400",
      icon: "users",
      items: [
        { label: "R.A.P. Room After-School Inclusion (Ages 4–16)", text: "A specialized after-school space running Monday through Friday." },
        { label: "Camp Xtra", text: "Inclusive summer camp experience for children with disabilities, integrated with mainstream camp activities." },
        { label: "It Takes A Village", text: "Parent support group series — drop in on Zoom or in person." },
      ],
    },
  ],
  events: [
    {
      title: "H.E.S. Annual Street Fair",
      date: "Sun, June 7, 2026",
      text: "Free admission! Live music, food vendors, kids' rides, raffles, and community booths. Fun & entertainment for the whole family. 11 AM – 5 PM on Seaview Ave.",
    },
    {
      title: "Summer Camp Open House",
      date: "Sat, May 30, 2026",
      text: "Tour the facilities, meet our counselors, and register for our June 29 – August 19 program. Camp Xtra spots still available.",
    },
    {
      title: "It Takes A Village — Screen Time & Tech",
      date: "Thu, May 28, 2026 · 7:00 PM",
      text: "Free parent support session — navigating technology in today's digital world. Hybrid (Zoom + in-person).",
    },
    {
      title: "Flooding 101 & Rain Garden Clean-Up",
      date: "Sat, June 14, 2026",
      text: "Community environmental volunteer event. Learn about urban flooding, then help tend the H.E.S. rain garden.",
    },
  ],
  calendar: [
    { time: "9:30 AM – 2:00 PM", event: "Food Pantry",            room: "Lobby" },
    { time: "10:00 AM – 11:00 AM", event: "Senior Yoga",          room: "Studio B" },
    { time: "12:00 PM – 1:00 PM", event: "Lap Swim",              room: "Aquatics" },
    { time: "3:30 PM – 6:00 PM", event: "After School Program",   room: "Room 204" },
    { time: "6:00 PM – 8:00 PM", event: "Teen Leadership Council",room: "Teen Lounge" },
    { time: "7:00 PM – 8:30 PM", event: "Cardio Kickboxing",      room: "Studio A" },
  ],
  // Pool of common visitor questions, filtered as the user types to power the
  // predictive-suggestion dropdown under the search field. Kept intentionally
  // broad so any reasonable few-character prefix surfaces something useful.
  suggestions: [
    "What programs do you offer for teens?",
    "What programs do you have for kids?",
    "What programs do you have for seniors?",
    "When is the food pantry open?",
    "How do I sign up for the food pantry?",
    "How do I sign up for summer camp?",
    "How much does summer camp cost?",
    "When does summer camp start?",
    "Where is the swim center?",
    "When is open swim?",
    "Are there swim lessons for kids?",
    "Where is the fitness center?",
    "How do I join the fitness center?",
    "What classes are offered today?",
    "Is there a yoga class today?",
    "When is Zumba?",
    "What's happening today?",
    "What events are coming up?",
    "When is the street fair?",
    "How do I sign up for after school?",
    "What time does the after school program start?",
    "How do I apply for SNAP benefits?",
    "How do I get help with housing?",
    "How can I volunteer?",
    "How do I become a member?",
    "What time do you open?",
    "What time do you close?",
    "Is there parking?",
    "Where do I sign up for music lessons?",
    "What is the Teen Leadership Council?",
    "Are there programs for children with disabilities?",
    "What is Camp Xtra?",
    "Is there senior transportation?",
    "How do I contact the front desk?",
  ],
};
