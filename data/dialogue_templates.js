// data/dialogue_templates.js — Structured conversation templates (bible 18, Milestone F)
//
// No live LLM here by design — this is the "constrained structured
// proposal" bible 18.2 describes, minus the language model generating it:
// each option carries pre-authored dialogue plus validated, clamped
// effects. Villains initiate these (bible 18.4) rather than the player
// opening a chat window and asking everyone how they feel.

const DIALOGUE_TEMPLATES = {
  low_morale: {
    prompt: (v) => `${v.name} corners you. "This isn't working for me right now. I need something to change."`,
    options: [
      {
        id: 'reassure', label: 'Give them a pep talk',
        resultText: 'They seem steadied, at least for now.',
        effects: { moraleDelta: 10 },
      },
      {
        id: 'promise_quarters', label: 'Promise better quarters',
        resultText: "They accept — you'd better follow through.",
        effects: { moraleDelta: 6, createsPromise: 'better_quarters', promiseExpiryMs: 5 * 24 * 60 * 60 * 1000 },
        promiseDescription: 'Promised better quarters',
      },
      {
        id: 'dismiss', label: 'Tell them to toughen up',
        resultText: 'That did not land well.',
        effects: { moraleDelta: -6, loyaltyDelta: -8, respectDelta: 3 },
      },
    ],
  },

  request_role: {
    prompt: (v) => `${v.name} wants a word. "I've earned more say in how this organisation runs. Give me command of the next job."`,
    options: [
      {
        id: 'grant_command', label: 'Promise them command of the next mission',
        resultText: 'They walk away satisfied.',
        effects: { respectDelta: 10, loyaltyDelta: 6, createsPromise: 'command_of_mission', promiseExpiryMs: 7 * 24 * 60 * 60 * 1000 },
        promiseDescription: 'Promised command of the next mission',
      },
      {
        id: 'promise_cash', label: 'Offer a bigger cut instead',
        resultText: "Not quite what they wanted, but they'll take it.",
        effects: { moraleDelta: 5, createsPromise: 'cash_share', promiseExpiryMs: 5 * 24 * 60 * 60 * 1000 },
        promiseDescription: 'Promised a larger share of the next haul',
      },
      {
        id: 'decline', label: 'Tell them to prove it first',
        resultText: 'They accept the answer, but it stings.',
        effects: { respectDelta: -4, loyaltyDelta: -3 },
      },
    ],
  },

  check_in: {
    prompt: (v) => `${v.name} drops by, in an unusually good mood. Nothing urgent — they just want to talk.`,
    options: [
      {
        id: 'chat_warmly', label: 'Take the time to talk',
        resultText: 'A good conversation. They seem to appreciate it.',
        effects: { moraleDelta: 6, loyaltyDelta: 3 },
      },
      {
        id: 'stay_professional', label: 'Keep it brief and professional',
        resultText: 'Efficient. Unremarkable.',
        effects: {},
      },
    ],
  },

  grievance: {
    prompt: (v) => `${v.name} is still angry about a broken promise. "You said you'd handle it. You didn't."`,
    options: [
      {
        id: 'apologise', label: 'Apologise and make amends',
        resultText: 'It helps, a little.',
        effects: { loyaltyDelta: 8, moraleDelta: 4 },
      },
      {
        id: 'defend', label: "Explain why it wasn't possible",
        resultText: 'They are not entirely convinced.',
        effects: { loyaltyDelta: 2 },
      },
      {
        id: 'ignore', label: 'Change the subject',
        resultText: 'That went badly.',
        effects: { loyaltyDelta: -10, respectDelta: -5 },
      },
    ],
  },
};
