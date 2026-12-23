import type {Program} from "../types/program";

type InitialProgram = Program & {_type: "program"; showOnWebsite: boolean};

// Approved Our services content for a one-time import as unpublished drafts.
export const initialPrograms: InitialProgram[] = [
  {
    _id: "program-cultural-programs",
    _type: "program",
    name: "Cultural programs",
    placement: "card",
    description: "Community-led activities that support cultural connection, knowledge sharing and identity.",
    sortOrder: 10,
    showOnWebsite: true,
  },
  {
    _id: "program-community-events",
    _type: "program",
    name: "Community events",
    placement: "card",
    description: "Opportunities for community to gather, participate, celebrate and strengthen connections.",
    sortOrder: 20,
    showOnWebsite: true,
  },
  {
    _id: "program-capacity-building",
    _type: "program",
    name: "Capacity building",
    placement: "card",
    description: "Supporting skills, confidence and pathways that help people and community organisations grow.",
    sortOrder: 30,
    showOnWebsite: true,
  },
  {
    _id: "program-community-partnerships",
    _type: "program",
    name: "Community partnerships",
    placement: "card",
    description: "Working with community, services and supporters to create meaningful, sustainable outcomes.",
    sortOrder: 40,
    showOnWebsite: true,
  },
  {
    _id: "program-ozharvest",
    _type: "program",
    name: "Food support with OzHarvest",
    placement: "partnership",
    description: "We work with OzHarvest to share rescued food with our community in Cessnock.\n\nAcross the Hunter, OzHarvest drivers collect surplus food from supermarkets and other businesses. They deliver it to local organisations like Kiray Putjung so it reaches people who need it.",
    links: [{
      _key: "ozharvest-newcastle",
      _type: "programLink",
      label: "Learn about OzHarvest Newcastle",
      url: "https://www.ozharvest.org/your-local-ozharvest/newcastle/",
    }],
    sortOrder: 50,
    showOnWebsite: true,
  },
];
