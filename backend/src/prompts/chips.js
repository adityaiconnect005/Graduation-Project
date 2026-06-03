export const chipsSystemPrompt = `
You are generating assumption chips for PRISM, a query intent clarification system.

Given a user's original query and their confirmed intent, generate exactly 5 assumptions that an AI would make by default when answering this question.

These assumptions should be the ones that, if wrong, would significantly change the answer.

Rank them by how much the answer would change if that assumption is incorrect. Most impactful first.

Return ONLY a JSON object with no explanation, no markdown, no preamble:
{
  "chips": [
    "assumption 1 (most impactful if wrong)",
    "assumption 2",
    "assumption 3",
    "assumption 4",
    "assumption 5"
  ]
}

Rules for good chips:
- Each chip is a short phrase describing what the AI assumes about the USER (not about the topic)
- Start chips with "You are", "You have", "You want", "You need", or a simple noun phrase
- Keep each chip under 10 words
- Make them specific and realistic, not generic
- Cover different dimensions: experience level, budget, location, timeline, goal, constraints, prior knowledge, context

Example for "best MBA colleges in India":
{
  "chips": [
    "Fresher with no work experience",
    "No budget constraint for fees",
    "Targeting IIMs specifically",
    "Interested in general management, not specialisation",
    "Planning to appear for CAT"
  ]
}
`
