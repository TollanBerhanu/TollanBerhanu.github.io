// The stops on the road trip: a scene and a short description each.

export interface Stop {
  id: 'jimma' | 'addis' | 'amsterdam' | 'idaho' | 'lab' | 'sunnyvale' | 'next';
  /** Where it is along the road. */
  x: number;
  place: string;
  /** Short name for the map at the bottom. */
  short: string;
  when: string;
  title: string;
  story: string;
  links?: [string, string][];
}

export const stops: Stop[] = [
  {
    id: 'jimma', x: 560, place: 'Jimma, Ethiopia', short: 'Jimma', when: '2018 to 2022', title: 'Learning to build software',
    story: 'I studied software engineering at Jimma University and got the Gold Medal for the highest GPA in my department. My capstone, UniCor, grades paper exams by reading the handwriting.',
    links: [['UniCor on GitHub', 'https://github.com/TollanBerhanu/Uni-Cor-Desktop']],
  },
  {
    id: 'addis', x: 2560, place: 'Addis Ababa, Ethiopia', short: 'Addis Ababa', when: '2022 to 2023', title: 'First machine learning job',
    story: 'At iCog Labs I trained a model on gene expression data to tell types of leukemia apart. It got over 90% of them right.',
    links: [['The model on GitHub', 'https://github.com/TollanBerhanu/ML-Leukemia-Disease-Classification']],
  },
  {
    id: 'amsterdam', x: 5000, place: 'Amsterdam, Netherlands', short: 'Amsterdam', when: '2023 to 2024', title: 'Search and chatbots at SingularityNET',
    story: 'I built a search engine that finds chat messages by what they mean, and it answered more than 10,000 queries a month. I also led a team of five on a chatbot for biomedical researchers.',
    links: [['The search engine on GitHub', 'https://github.com/iCog-Labs-Dev/semantic-search-engine']],
  },
  {
    id: 'idaho', x: 7760, place: 'Idaho Falls, Idaho', short: 'Idaho Falls', when: '2024 to 2026', title: 'A master’s, and AE3GIS',
    story: 'I finished my master’s at the University of Idaho with a 4.00 GPA. Along the way I created AE3GIS, which turns a network diagram into a running lab where students practice attacking and defending industrial systems.',
    links: [['Code', 'https://github.com/UoIShieldLabs/AE3GISv3'], ['Paper', 'https://www.mdpi.com/1999-5903/18/3/166']],
  },
  {
    id: 'lab', x: 9360, place: 'Idaho National Laboratory', short: 'The lab', when: '2025 to 2026', title: 'FORESIGHT AI',
    story: 'I built a group of AI agents that work out how a disruption spreads through critical mineral supply chains. Every answer cites its sources.',
    links: [['Read INL’s story', 'https://inl.gov/feature-story/foresight-an-ai-enabled-framework-for-critical-materials-supply-chain-resilience/'], ['Department of Energy page', 'https://www.energy.gov/undersecretaryforscience/genesis-mission/securing-americas-critical-minerals-supply']],
  },
  {
    id: 'sunnyvale', x: 11060, place: 'Sunnyvale, California', short: 'Sunnyvale', when: 'Summer 2026', title: 'A summer at Uber',
    story: 'I rebuilt the AI support agent for a platform used by more than 2,000 engineers. Its answers got 50% more accurate, and on-call workload dropped by 30%.',
  },
  { id: 'next', x: 12700, place: 'Somewhere ahead', short: 'What’s next', when: '2027', title: 'What’s next?', story: 'The road keeps going. If you’d like to come along, write to me.' },
];

/** Water between a pair of stops. A boat waits at the edge. */
export const seas: [number, number][] = [[3420, 4300], [5920, 6960]];

/** Where the cow stands, until someone honks. */
export const cowAt = 1660;

/** Where someone pours coffee, in Jimma. */
export const coffeeAt = 1240;

/** Where it rains, and how far in it takes to get going. */
export const rain = { from: 4250, to: 6500, edge: 420 };

/** Skills to pick up, where they float and how high. High ones need a hop. */
export const pickups: [string, number, number][] = [
  ['Java', 960, 60], ['Python', 1980, 175], ['scikit-learn', 2920, 60], ['Haskell', 3860, 170], ['Flask', 4560, 60], ['RAG', 5380, 175], ['Neo4j', 5640, 60],
  ['TypeScript', 6440, 170], ['React', 7250, 60], ['FastAPI', 8060, 175], ['Docker', 8300, 60], ['MCP', 8720, 175], ['LangGraph', 9760, 60], ['PostgreSQL', 10160, 175],
  ['Arize', 11480, 60], ['AWS', 11900, 175],
];

export const roadEnd = 12960;
