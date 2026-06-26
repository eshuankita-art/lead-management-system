const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const VALID_CATEGORIES = [
  'AI Automation',
  'Web Development',
  'Mobile App',
  'E-commerce',
  'Data Analytics',
  'Cybersecurity',
  'Cloud Services',
  'Other',
];

const VALID_PRIORITIES = ['High', 'Medium', 'Low'];

async function classifyLead(requirement) {
  const fallback = { category: 'Other', priority: 'Medium' };

  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY not set — using default classification');
    return fallback;
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: `Classify this lead requirement into a category and priority level. Category options: AI Automation, Web Development, Mobile App, E-commerce, Data Analytics, Cybersecurity, Cloud Services, Other. Priority: High, Medium, or Low based on urgency and business value. Requirement: '${requirement}'. Respond in JSON only: { "category": "", "priority": "" }`,
        },
      ],
    });

    const text = message.content[0]?.text?.trim() || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;

    const parsed = JSON.parse(jsonMatch[0]);
    const category = VALID_CATEGORIES.includes(parsed.category) ? parsed.category : 'Other';
    const priority = VALID_PRIORITIES.includes(parsed.priority) ? parsed.priority : 'Medium';

    return { category, priority };
  } catch (err) {
    console.error('AI classification failed:', err.message);
    return fallback;
  }
}

module.exports = { classifyLead };
