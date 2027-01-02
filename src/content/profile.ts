// Everything the site says lives here, for every flavor. Edit this file to change the text.
// The stops on the road trip have their own short versions in roadTrip.ts.

export const links = {
  resume: '/Tollan_Berhanu_Resume.pdf',
  github: 'https://github.com/TollanBerhanu',
  linkedin: 'https://www.linkedin.com/in/tollan-s-berhanu/',
  scholar: 'https://scholar.google.com/citations?user=g8QB9dMAAAAJ&hl=en',
  orcid: 'https://orcid.org/0009-0007-8631-5829',
  leetcode: 'https://leetcode.com/tollan',
};

export const email = 'tollanberhanu@gmail.com';

export const intro =
  'Hi, I’m Tollan. I’m a software engineer, and most of my recent work has been on AI agents. I just finished my master’s in computer science at the University of Idaho, and I spent last summer at Uber working on an internal support agent.';

/** What to call a link, and where it goes. */
export type LinkTo = [label: string, href: string];

const inlStory: LinkTo = ['INL’s story', 'https://inl.gov/feature-story/foresight-an-ai-enabled-framework-for-critical-materials-supply-chain-resilience/'];
const doePage: LinkTo = ['Department of Energy page', 'https://www.energy.gov/undersecretaryforscience/genesis-mission/securing-americas-critical-minerals-supply'];
const ae3gisPaper: LinkTo = ['Paper', 'https://www.mdpi.com/1999-5903/18/3/166'];
const ae3gisCode: LinkTo = ['Code', 'https://github.com/UoIShieldLabs/AE3GISv3'];
const unicor: LinkTo = ['UniCor on GitHub', 'https://github.com/TollanBerhanu/Uni-Cor-Desktop'];

export interface Job {
  company: string;
  /** Which drawing goes with it, from lib/scenery.ts. */
  scene: 'sunnyvale' | 'lab' | 'idaho' | 'amsterdam' | 'addis';
  /** The short version. The points below it open on request. */
  story: string;
  role: string;
  when: string;
  where: string;
  points: string[];
  links?: LinkTo[];
}

export const jobs: Job[] = [
  {
    company: 'Uber',
    scene: 'sunnyvale',
    story: 'I rebuilt the AI support agent for a platform used by more than 2,000 engineers. Its answers got 50% more accurate, and on-call workload dropped by 30%.',
    role: 'Software Engineering Intern',
    when: 'May to August 2026',
    where: 'Sunnyvale, CA',
    points: [
      'Rebuilt and shipped the AI support agent for a platform used by more than 2,000 engineers. Answer accuracy went up by 50% and on-call workload dropped by 30%.',
      'Replaced a multi-agent LangGraph system with a single agent that loads modular skills, calls MCP tools and starts sub-agents only when a question needs them.',
      'Built an evaluation pipeline in Arize that traces every skill, tool call and sub-agent step and grades each answer, then used the results to improve the agent over time.',
      'Created a scheduled pipeline that reads Slack support threads, finds questions the documentation doesn’t answer, and drafts Confluence updates for engineers to review.',
    ],
  },
  {
    company: 'Idaho National Laboratory',
    scene: 'lab',
    story: 'I built FORESIGHT AI, a group of AI agents that work out how a disruption spreads through critical mineral supply chains. Every answer cites its sources.',
    role: 'AI/ML Intern',
    when: 'November 2025 to April 2026',
    where: 'Idaho Falls, ID',
    points: [
      'Built FORESIGHT AI, a multi-agent platform for predicting disruptions in critical mineral supply chains, featured in the U.S. Department of Energy’s Genesis Mission.',
      'As the project’s only software engineer, replaced an early Streamlit prototype with a Next.js frontend, a FastAPI backend and a PostgreSQL database.',
      'Combined document search with a knowledge graph that links materials, companies, countries and policies, so the agents can follow how a disruption spreads.',
      'Connected five LangGraph agents through MCP to answer questions from documents, live web search, academic papers and price forecasts, with sources cited in every answer.',
    ],
    links: [inlStory, doePage],
  },
  {
    company: 'University of Idaho',
    scene: 'idaho',
    story: 'I created AE3GIS, which turns a network diagram into a running lab where students practice attacking and defending industrial systems. It’s live on the university network now.',
    role: 'Graduate Research Assistant',
    when: 'August 2024 to December 2026',
    where: 'Idaho Falls, ID',
    points: [
      'Created AE3GIS, an open-source cybersecurity training platform that launches virtual industrial networks up to 5x faster than GNS3. It’s now live on the university network.',
      'Built it end to end with React, TypeScript, FastAPI and Docker, with more than 850 automated tests.',
      'Designed the engine that turns a network diagram into a running lab and sets up IP addresses, routing and switches across hundreds of containers.',
      'Built an AI assistant and MCP server that design networks, launch labs and write tutorials from plain-language requests.',
      'Led a team of undergraduate developers and published the work as first author.',
    ],
    links: [ae3gisPaper, ae3gisCode],
  },
  {
    company: 'SingularityNET',
    scene: 'amsterdam',
    story: 'I built a search engine that finds chat messages by what they mean, and it answered more than 10,000 queries a month. I also led a team of five on a chatbot for biomedical researchers.',
    role: 'Software Engineer',
    when: 'February 2023 to July 2024',
    where: 'Amsterdam, Netherlands',
    points: [
      'Built a semantic search engine for the Mattermost messaging platform with RAG, Flask and open-source embedding models. It improved search relevance by 30% and served more than 10,000 queries a month.',
      'Led a team of five on a Llama 2 chatbot for biomedical researchers, with Neo4j knowledge graphs as its long-term memory.',
      'Created a tool that uses LLMs to turn open-source biomedical datasets into knowledge graphs.',
      'Wrote Cardano smart contracts in Haskell to mint and exchange the Cogito stablecoin.',
    ],
    links: [['The search engine on GitHub', 'https://github.com/iCog-Labs-Dev/semantic-search-engine']],
  },
  {
    company: 'iCog Labs',
    scene: 'addis',
    story: 'I trained a model on gene expression data to tell types of leukemia apart. It got over 90% of them right.',
    role: 'Machine Learning Engineer Intern',
    when: 'October 2022 to January 2023',
    where: 'Addis Ababa, Ethiopia',
    points: ['Trained a model on gene expression data to identify leukemia types with over 90% accuracy.'],
    links: [['The model on GitHub', 'https://github.com/TollanBerhanu/ML-Leukemia-Disease-Classification']],
  },
];

export interface Project {
  title: string;
  /** Short name, for the homepage. */
  name?: string;
  detail: string;
  about: string;
  /** For a project, its title goes to the first one too. */
  links?: LinkTo[];
}

export const projects: Project[] = [
  {
    title: 'AE3GIS: An Agile Emulated Educational Environment for Guided Industrial Security Training',
    name: 'AE3GIS',
    detail: 'Future Internet, 2026',
    about: 'An open-source platform where students practice attacking and defending industrial control systems in virtual networks.',
    links: [ae3gisPaper, ae3gisCode],
  },
  {
    title: 'Evaluating Agentic Penetration Testing Frameworks in Red vs Blue Exercises',
    name: 'AI agents, red team against blue team',
    detail: 'SSRN preprint, 2026',
    about: 'A study of how well AI agents work on both sides of a cyberattack, breaking into a network and then investigating the breach.',
    links: [['Paper', 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6749360']],
  },
  {
    title: 'AgentRed: Towards an Agent-Based Approach to Automated Network Attack Traffic Generation',
    name: 'AgentRed',
    detail: 'Algorithms, 2026',
    about: 'An AI agent that turns plain-language requests into realistic network attack traffic for cybersecurity research.',
    links: [['Paper', 'https://www.mdpi.com/1999-4893/19/1/43']],
  },
  {
    title: 'FORESIGHT AI: Critical Mineral Supply Chain Analysis',
    name: 'FORESIGHT AI',
    detail: 'IEEE Industrial Electronics Society Conference, 2026',
    about: 'An AI platform that draws on reports, news and research to assess supply risks and forecast prices for critical minerals.',
    links: [inlStory, doePage],
  },
  {
    title: 'CyCon: No-Code Machine Learning Platform',
    name: 'CyCon',
    detail: 'National Science Foundation, 2024',
    about: 'A web app that lets researchers prepare data and build, train and evaluate machine learning models without writing code.',
    links: [['Website', 'https://cycon.nkn.uidaho.edu/']],
  },
];

export const education: Project[] = [
  {
    title: 'University of Idaho',
    detail: 'M.S. in Computer Science, 2024 to 2026',
    about: 'GPA 4.00. Coursework in natural language processing, deep learning, adversarial machine learning, data science, and advanced networking and security.',
  },
  {
    title: 'Jimma University',
    detail: 'B.S. in Software Engineering, 2018 to 2022, Jimma, Ethiopia',
    about: 'GPA 3.97, with the Gold Medal for the highest GPA in the department. My capstone was UniCor, a desktop app that grades paper exams using OCR and natural language processing.',
    links: [unicor],
  },
];

export const skills: [string, string][] = [
  ['AI and ML', 'LangGraph, MCP, RAG, Arize, LoRA, PyTorch, TensorFlow, Hugging Face, scikit-learn'],
  ['Languages', 'Python, TypeScript, JavaScript, Java, SQL, Haskell'],
  ['Backend and web', 'FastAPI, Flask, Django, Node.js, React, Next.js'],
  ['Databases', 'PostgreSQL, MySQL, MongoDB, Neo4j, Qdrant'],
  ['Tools', 'Docker, AWS, Google Cloud, CI/CD, Git, Claude Code'],
];
