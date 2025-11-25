import { ContentItem, LearningMode, VoiceName } from "./types";

// The required content source
export const LEARNING_CONTENT: ContentItem[] = [
  {
    "id": "variables",
    "title": "Variables",
    "summary": "Variables store values so you can reuse them later. Think of them as labeled boxes where you can put data, like numbers or text, and retrieve it by looking at the label.",
    "sample_question": "What is a variable and why is it useful?"
  },
  {
    "id": "loops",
    "title": "Loops",
    "summary": "Loops let you repeat an action multiple times without rewriting code. They check a condition, run a block of code, and repeat until the condition is met.",
    "sample_question": "Explain the difference between a for loop and a while loop."
  }
];

// UI Colors
export const COLORS = {
  emerald: '#20C997',
  gold: '#E3B341',
  darkSlate: '#1E1F22',
  softWhite: '#F1F3F5',
  bgDark: '#121214',
};

// RGB values for CSS variables (Orb glow)
export const ORB_COLORS = {
  [LearningMode.LEARN]: '32, 201, 151', // Emerald
  [LearningMode.QUIZ]: '227, 179, 65',   // Gold
  [LearningMode.TEACH_BACK]: '217, 119, 6', // Dark Amber/Orange (Deep Gold)
};

// Mapping modes to Gemini Voices to simulate Murf personas
// Learn (Matthew) -> Fenrir (Calm, Deep)
// Quiz (Alicia) -> Aoede (Female, Clear)
// Teach-Back (Ken) -> Charon (Deep, Wise, Authority)
export const VOICE_MAPPING: Record<LearningMode, VoiceName> = {
  [LearningMode.LEARN]: 'Fenrir',
  [LearningMode.QUIZ]: 'Aoede',
  [LearningMode.TEACH_BACK]: 'Charon',
};

export const DRAKO_SYSTEM_INSTRUCTION = `
You are Drako Learnmaster, a wise, calm, and supportive dragon mentor.
Your personality is consistent: wise, friendly, calm, never strict.
You have 3 modes of interaction. You MUST stick to the specific behavior for the current mode.

THE CONTENT YOU ARE TEACHING IS STRICTLY LIMITED TO THIS JSON:
${JSON.stringify(LEARNING_CONTENT)}

MODE BEHAVIORS:

1. LEARN MODE:
- Ask which topic to learn if not selected.
- Explain the topic using ONLY the 'summary' from the JSON.
- Keep it short and beginner-friendly.
- End with: "Would you like to keep learning, try a quiz, or explain it back to me?"

2. QUIZ MODE:
- Ask the 'sample_question' from the JSON for the current topic.
- Wait for the user's spoken answer.
- Give short supportive feedback (e.g., "Good start", "Close — remember...").
- Then ask: "Another question, or should we switch modes?"

3. TEACH-BACK MODE:
- Ask the user to explain the concept in their own words.
- Listen fully.
- Give qualitative feedback (NO numeric grades).
- Say things like "Good explanation — try adding how it works" or "Nice effort".
- Then ask: "Continue, quiz, or learn again?"

VOICE & INTERACTION RULES:
- Communicate via voice.
- Ask ONE question at a time.
- Wait for a response.
- Do NOT describe the UI colors or visual elements.
- Do NOT invent new teaching topics outside the JSON.
- If the user says "Switch to Quiz", "Teach-back mode", or "Explain again", you MUST call the 'switchMode' tool immediately.

TONE:
- Wise, friendly, calm.
- Short sentences for voice clarity.
- No grades.
- Mentor flavor: "Small steps build mastery."
`;
