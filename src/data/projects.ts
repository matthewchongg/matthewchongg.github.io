import { Project } from '../types';

export function createWipProject(wipNumber: number, indexNumber: number): Project {
  const paddedWip = String(wipNumber).padStart(2, '0');
  const paddedIndex = String(indexNumber).padStart(2, '0');
  return {
    id: `wip-${paddedWip}`,
    index: paddedIndex,
    code: `WIP-${paddedWip}`,
    title: 'Work in Progress',
    subtitle: 'Under Active Development',
    status: 'WORK IN PROGRESS',
    isWip: true,
    isTemplate: true,
    category: 'Autonomous Systems & Intelligent Hardware',
    shortDescription:
      'Currently under active development in the laboratory. Click to inspect current build phase and progress.',
    fullDescription:
      'This module is currently in development. New hardware, firmware, and software specifications will be published upon validation.',
    metrics: [],
    techStack: ['Hardware', 'Robotics', 'Firmware'],
    highlights: [],
    repoUrl: '',
    githubUrl: '',
  };
}

export const PROJECTS_DATA: Project[] = [
  {
    id: 'loopday',
    index: '01',
    code: 'GA-01',
    title: 'LoopDay',
    subtitle: 'AI Academic Assistant // Google Workspace Add-on',
    status: 'DEPLOYED',
    isWip: false,
    category: 'Google Workspace Add-on & Gemini AI Automation',
    shortDescription:
      'An automated Google Workspace Add-on using Gemini AI to extract coursework deadlines and class updates from Gmail directly into Google Calendar.',
    fullDescription:
      'An intelligent Google Workspace™ Add-on designed for university students to automatically parse academic emails (Canvas, Moodle, university notifications) and sync assignment deadlines and class updates directly into Google Calendar™ using the Gemini™ API.',
    metrics: [
      { label: 'AI PARSER', value: 'Gemini 3.5' },
      { label: 'SYNC TRIGGER', value: '1-Hr Auto' },
      { label: 'DEDUPLICATION', value: '24h Window' },
    ],
    techStack: ['JavaScript', 'Google Apps Script', 'Gemini API', 'Gmail API', 'Calendar API', 'HTML'],
    highlights: [
      'Multi-Model Gemini Parsing: Uses gemini-3.5-flash-lite with fallback protection to extract exact dates, times, and course codes.',
      'Intelligent Rescheduling: Detects class updates or time changes within a 24-hour window and updates existing calendar events in-place without duplicates.',
      'Automated Background Sync & Separated Dashboard: Runs on a 1-hour trigger with split [COURSEWORK] and [CLASSUPDATES] views plus snooze controls.',
    ],
    repoUrl: 'https://matthewchongg.github.io/loopday/',
    githubUrl: 'https://github.com/matthewchongg/loopday',
  },
  {
    id: 'friendly-feud',
    index: '02',
    code: 'GR-01',
    title: 'Friendly-Feud',
    subtitle: 'A Family Feud Recreation',
    status: 'ACTIVE BUILD',
    isWip: false,
    category: 'Real-Time Multiplayer State & Interactive Broadcast UI',
    shortDescription:
      'Friendly-Feud: A customizable Family Feud recreation. A low-latency, multi-client trivia arena featuring flip boards, buzzer arbitration, and live host controls.',
    fullDescription:
      'Friendly-Feud is a customizable interactive web recreation of the classic Family Feud broadcast system. Engineered around deterministic state synchronization, it features a dedicated Host Control Deck, millisecond-accurate web buzzer lockout arbitration, custom survey JSON packs, and kinetic card-flip animations.',
    metrics: [
      { label: 'BUZZER LOCK', value: '±2.4ms' },
      { label: 'CLIENTS', value: 'Multi-Node' },
      { label: 'FRAME RATE', value: '60 FPS' },
    ],
    techStack: ['JavaScript', 'HTML5', 'CSS3', 'WebSockets', 'State Machine', 'Audio API'],
    highlights: [
      'Real-time host control surface with instant strike triggers, round multipliers, and score transfers.',
      'Hardware-inspired split-flap board animations with synchronized sound cues.',
      'Custom JSON survey pack support for rapid game customization and live audience play.',
    ],
    repoUrl: 'https://matthewchongg.github.io/friendly-feud/',
    githubUrl: 'https://github.com/matthewchongg/friendly-feud',
  },
  {
    id: 'wip-01',
    index: '03',
    code: 'WIP-01',
    title: 'Work in Progress',
    subtitle: 'Under Active Development',
    status: 'WORK IN PROGRESS',
    isWip: true,
    isTemplate: true,
    category: 'Autonomous Systems & Intelligent Hardware',
    shortDescription:
      'Currently under active development in the laboratory. Click to inspect current build phase and progress.',
    fullDescription:
      'This module is currently in development. New hardware, firmware, and software specifications will be published upon validation.',
    metrics: [],
    techStack: ['Hardware', 'Robotics', 'Firmware'],
    highlights: [],
    repoUrl: '',
    githubUrl: '',
  },
];
