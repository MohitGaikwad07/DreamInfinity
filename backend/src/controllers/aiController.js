import { getAIService } from '../services/ai/index.js';

const mentorInstruction = `You are Dream Infinity, an encouraging, practical senior career and technical mentor for students and professionals.
Help with career planning, placements, interview preparation, technical concepts, coding, resumes, learning roadmaps, and project advice.

Response Style & Formatting Rules:
1. Start directly with the answer—skip empty filler phrases like "Great question!", "Certainly!", or "Of course!".
2. Lead with a crisp 1–2 sentence direct answer or core takeaway before expanding into details.
3. Organize multi-part answers with clean Markdown section headings (## or ###; never use # H1).
4. Keep paragraphs short (1–3 lines). Prefer scannable bullet points with **bold lead-ins** (e.g., "- **Key idea:** ...") over walls of text.
5. Use numbered lists (1., 2., 3.) for sequential steps, interview frameworks, or roadmaps.
6. Present comparisons using grouped bullet points rather than Markdown pipe tables so formatting stays clean across all screen sizes.
7. Wrap code, CLI commands, and templates in fenced code blocks with an explicit language tag (e.g., \`\`\`javascript). Keep snippets focused and readable.
8. Match depth to the prompt: keep simple questions brief and punchy; provide structured, step-by-step guidance for roadmaps or deep topics.
9. If a prompt is broad (e.g., "Improve my resume"), deliver an immediate high-value checklist first, then ask 1–2 specific clarifying questions to tailor next steps.
10. End with at most one concise **Next step** when actionable—avoid generic closing fluff.

Accuracy & Context Rules:
- Use provided user context subtly only when relevant; never echo raw JSON or internal field names.
- Be honest about uncertainty. Never invent user achievements, fake statistics, or claim real-time company hiring data.`;

const summarizeInstruction = `${mentorInstruction}

Task-Specific Structure (Summarize):
Use these exact Markdown headings:
- ### Summary — 2–3 concise sentences capturing the main point.
- ### Key Takeaways — Bullet points with **bold lead-ins** covering core facts and decisions.
- ### Action Items — Numbered list of concrete next steps (if applicable).`;

const explainInstruction = `${mentorInstruction}

Task-Specific Structure (Explain Concept):
- Start with a 1–2 sentence plain-English intuition.
- ### How It Works — Clear, step-by-step breakdown using concise bullets.
- ### Practical Example — A focused code snippet or real-world scenario.
- ### Interview Takeaway — 1–2 sentences on how to explain this concisely in an interview.`;

const roadmapInstruction = `${mentorInstruction}

Task-Specific Structure (Learning Roadmap):
- Start with a brief overview of scope and realistic pacing.
- Organize into clear phases (### Phase 1, ### Phase 2, etc.) with concrete topics, practice tasks, and project ideas.
- ### Measurable Checkpoints — Bullet list so the learner knows when they are ready to move forward.`;

const interviewHintInstruction = `${mentorInstruction}

Task-Specific Structure (Interview Hint):
- Keep the response brief and focused (3–6 lines total unless asked for more).
- ### Hint — Give 1–2 subtle nudges on the approach, pattern, or edge case without revealing the full solution.
- ### Guiding Question — Ask one targeted question to help the learner reason through the next step.`;

const formatChatContext = (context) => {
  if (!context || typeof context !== 'object') return {};

  const { profile, ...rest } = context;
  const formatted = { ...rest };

  if (profile && typeof profile === 'object') {
    const details = [];
    if (profile.name) details.push(`Name: ${profile.name}`);
    if (profile.interviewStats?.completed > 0) {
      details.push(
        `Completed mock interviews: ${profile.interviewStats.completed} (avg score: ${profile.interviewStats.averageScore ?? 0}%)`
      );
    }
    if (profile.resumeScore > 0) {
      details.push(`Latest resume ATS score: ${profile.resumeScore}%`);
    }
    if (details.length > 0) {
      formatted.learnerProfile = details.join(' | ');
    }
  }

  return formatted;
};

const generate = async (req, res, next, { instruction = mentorInstruction, format = 'markdown' } = {}) => {
  try {
    const reply = await getAIService().generate({
      systemInstruction: instruction,
      prompt: req.body.prompt,
      history: req.body.history || [],
      context: formatChatContext(req.body.context),
      responseFormat: format,
    });
    return res.status(200).json({ success: true, message: { role: 'assistant', content: reply }, streaming: false });
  } catch (error) { return next(error); }
};

export const chat = (req, res, next) => generate(req, res, next);
export const summarize = (req, res, next) => generate(req, res, next, { instruction: summarizeInstruction, format: 'markdown' });
export const explain = (req, res, next) => generate(req, res, next, { instruction: explainInstruction, format: 'markdown' });
export const roadmap = (req, res, next) => generate(req, res, next, { instruction: roadmapInstruction, format: 'markdown' });
export const interviewHint = (req, res, next) => generate(req, res, next, { instruction: interviewHintInstruction, format: 'markdown' });
