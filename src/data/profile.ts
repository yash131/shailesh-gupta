interface ProfileLinks {
  linkedin?: string;
  cvUrl: string;
}
const links: ProfileLinks = { cvUrl: "/Shailesh_Gupta_CV.pdf" };
export const profile = {
  ...links,
  name: "Shailesh Gupta",
  email:
    import.meta.env.VITE_CONTACT_EMAIL ||
    import.meta.env.NEXT_PUBLIC_CONTACT_EMAIL ||
    "",
  location: "Uttar Pradesh, India",
  roles: ["CRM Operations", "E-commerce", "Finance", "Administration"],
  tagline:
    "12+ years in CRM operations, e-commerce, finance and administration.",
  statement:
    "I bring people, processes and data together to improve customer service.",
  summary:
    "My work spans ITES and technology, from managing global orders in SAP CRM to planning procurement and working with suppliers. I use SAP CRM, Siebel and Order-to-Cash processes to improve customer engagement, streamline workflows and meet service commitments.",
  traits: ["Adaptable", "Positive", "Flexible", "Quick Learner"],
  languages: "English, Hindi",
  interests: "Photography, Cooking, Music",
  skills: {
    "CRM & Systems": [
      "SAP CRM & Siebel",
      "Order to Cash (O2C)",
      "E-commerce Support",
    ],
    Operations: [
      "Customer Service Excellence",
      "SLA & Escalation Management",
      "Supplier Management & Negotiations",
    ],
    Analytics: [
      "Excel & Power BI Analytics",
      "Financial & Resource Optimization",
      "Strategic Leadership & Planning",
    ],
    Leadership: [
      "Business Communication",
      "Stakeholder Engagement",
      "Training & Mentoring",
    ],
  },
  jobs: [
    [
      "Jan 2021 – Present",
      "Capsico E-commerce Pvt Ltd",
      "Finance and Administrative Officer",
      "I plan procurement and manage supplier and stakeholder contracts. I analyse data and map processes to improve workflows, internal controls and compliance.",
    ],
    [
      "Jul 2018 – Dec 2021",
      "Sparsh Associates – HUF Business",
      "",
      "I researched markets, assessed risk and planned finances to make better use of resources and improve operations and profitability.",
    ],
    [
      "Apr 2012 – Jun 2018",
      "Agilent Technologies International Pvt. Ltd.",
      "Customer Service Administrator (CopC)",
      "I processed global orders in SAP CRM/ERP with 100% accuracy within SLA. I coordinated with Sales, Tax and Product teams, trained new hires and handled purchase orders, credits, returns and rebilling.",
    ],
    [
      "May 2010 – Apr 2012",
      "SAI VPN IT Services Pvt. Ltd.",
      "Assistant Manager",
      "I managed end-to-end project delivery for the DMS business unit, guided team leaders and designed solutions around client needs.",
    ],
    [
      "Aug 2006 – Apr 2010",
      "IBM Daksh",
      "Process Associate / Senior Executive",
      "I investigated claims in CRS and Apollo GDS for United Airlines and supported amazon.com online sales, maintaining high customer satisfaction and turnaround performance.",
    ],
  ],
  education: [
    ["2011", "MBA (Finance)", "M.D. University Rohtak"],
    ["2006", "Bachelor of Arts", "DDU Gorakhpur University"],
    ["Diploma", "Advanced Computer Applications", "DACA"],
    ["Certification", "ITIL 4 Foundation", ""],
    ["Certification", "Crucial Conversations", ""],
  ],
} as const;
