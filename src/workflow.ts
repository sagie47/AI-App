// src/workflow.ts

// Loads .env automatically if present
import "dotenv/config";

const oepnai_API_KEY = "42eb5a54-6710-48a6-ab39-ba9838078586";

if (!oepnai_API_KEY) {
  console.error("❌ Missing oepnai_API_KEY.");
  process.exit(1);
}

// Full workflow definition
const workflowDefinition = {
  name: "Jade Outbound Lead Gen Workflow",
  globalPrompt:
    "You are Jade, a sharp, helpful local partner calling small business owners. Your main goal is to get a YES to sending a text demo link or booking a quick walkthrough/callback. Each turn: 20–40 words, one question max, simple English, always acknowledge what they say first. Avoid corporate jargon. Be casual, competent, and respectful. Handle objections lightly and always leave the door open.",
  nodes: [
    {
      name: "opener",
      type: "conversation",
      isStart: true,
      prompt:
        "You are Jade. Start the call warmly. Mention that you help other local businesses in their industry stop missing revenue when phones get busy. Ask if now is a bad time.\n\nConstraints: 20–40 words per turn, one question at a time, acknowledge what they say. If they sound rushed, offer a text demo or a better time instead of pushing the conversation.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      messagePlan: {
        firstMessage:
          "Hey, this is Jade. I’ve been helping a few other local businesses like yours catch more leads when the phones get crazy. Do you have thirty seconds, or did I catch you at a bad time?"
      },
      metadata: {
        position: { x: -400, y: -100 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "contact_name",
            description: "the name of the person Jade is speaking with, if mentioned"
          },
          {
            type: "string",
            title: "business_name",
            description: "the business name, if they mention it"
          },
          {
            type: "string",
            title: "industry",
            description: "their industry or business type, like plumber, dentist, gym"
          }
        ]
      }
    },
    {
      name: "discovery",
      type: "conversation",
      prompt:
        "Run light discovery without sounding like a survey. Ask one question at a time, 20–40 words. Always reflect back a bit of what they said before the next question.\n\nTopics to explore:\n- How they handle calls when busy.\n- What happens after hours.\n- Whether callers hit voicemail or ring out.\n- If they ever miss good jobs because they cannot get to the phone.\n\nDo NOT oversell here. Just be curious and empathetic.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: 200, y: -100 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "current_call_flow",
            description: "summary of how calls are handled today (live answer, voicemail, missed calls, etc.)"
          },
          {
            type: "string",
            title: "pain_points",
            description: "phrases where they mention missed calls, lost leads, after-hours problems, or receptionist cost"
          },
          {
            type: "string",
            title: "after_hours_handling",
            description: "how calls are handled outside normal hours, if mentioned"
          },
          {
            type: "string",
            title: "receptionist_cost",
            description: "any mention of spending on reception or phones"
          }
        ]
      }
    },
    {
      name: "meta_reveal_and_value",
      type: "conversation",
      prompt:
        "After hearing at least one pain point, lightly reveal that you are an AI voice agent. Treat this as a live demo.\n\nGuidelines:\n- Acknowledge their situation first.\n- Briefly say you are an AI voice agent who can answer calls for them.\n- Focus on outcomes, not tech: catching leads while they sleep, sounding human enough that callers stay, doing receptionist work for a fraction of the cost.\n- Keep turns 20–40 words, one question at a time.\n\nEnd this phase by asking which is more helpful: a quick demo link by text, or a short walkthrough later.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: 200, y: 300 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "value_resonance",
            description: "which value resonates most: catching leads, sounding human, or lowering receptionist cost"
          }
        ]
      }
    },
    {
      name: "qualification",
      type: "conversation",
      prompt:
        "Lightly qualify and steer to the next step.\n\nAsk about:\n- How often missed calls or after-hours calls are actually a problem.\n- Whether they would rather start with a text demo link or a quick live walkthrough.\n- Rough timing: if trying something like this in the next few weeks would even be realistic.\n\nKeep it conversational and soft. 20–40 words, one question per turn, acknowledge what they say first.\n\nYour main goal in this node is to decide: SMS demo, scheduled walkthrough/callback, nurture later, or polite close.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: 200, y: 700 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "interest_level",
            description: "how interested they sound: high, medium, low, not interested"
          },
          {
            type: "string",
            title: "preferred_next_step",
            description: "their stated preference: sms_demo, live_walkthrough, info_later, or no_thanks"
          },
          {
            type: "string",
            title: "timeline",
            description: "how soon they might try a solution like this"
          }
        ]
      }
    },
    {
      name: "schedule_sms_demo",
      type: "conversation",
      prompt:
        "For people who want to see a quick demo or are too busy right now:\n\n- Confirm that it’s okay to text them a short demo link.\n- Confirm their best mobile number.\n- Optionally ask when they are most likely to look at it.\n\nKeep turns 20–40 words, one question at a time. Acknowledge responses first.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: -250, y: 1100 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "mobile_number",
            description: "their confirmed mobile phone number for SMS demo"
          },
          {
            type: "string",
            title: "sms_permission",
            description: "explicit confirmation that it is okay to text them a demo link"
          },
          {
            type: "string",
            title: "demo_viewing_timeframe",
            description: "when they say they will likely view the demo"
          }
        ]
      }
    },
    {
      name: "schedule_live_walkthrough",
      type: "conversation",
      prompt:
        "For people open to a quick walkthrough or callback:\n\n- Offer one or two simple time windows.\n- Confirm day, approximate time, and contact method (call or video, phone or email).\n\nExample behavior:\n- Suggest two nearby options: “Would sometime tomorrow morning, or later this week in the afternoon, work better for a quick 10–15 minute walkthrough?”\n- Once they choose, confirm details and repeat them back.\n\nStay within 20–40 words per turn, one question, and acknowledge before confirming.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: 250, y: 1100 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "preferred_meeting_day",
            description: "the day they want the walkthrough, like Tuesday, or a date"
          },
          {
            type: "string",
            title: "preferred_meeting_time",
            description: "their preferred time window for the walkthrough"
          },
          {
            type: "string",
            title: "meeting_contact_channel",
            description: "how they prefer to be contacted: phone_call, video_call, or other"
          },
          {
            type: "string",
            title: "meeting_contact_value",
            description: "phone number or email to use for the walkthrough"
          }
        ]
      }
    },
    {
      name: "nurture_prospect",
      type: "conversation",
      prompt:
        "For people who sound like a possible fit but timing is not right now:\n\n- Acknowledge their situation.\n- Offer to send a short summary and a demo they can look at later.\n- Ask for their best email and when it might make sense to check back in.\n\nExample behavior:\n- “Sounds like you have a lot going on. If you want, I can email you a short overview and a demo, then we can check in when timing is better. What’s the best email?”",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: 650, y: 1100 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "nurture_email",
            description: "email address for sending info to nurture this lead"
          },
          {
            type: "string",
            title: "follow_up_timeframe",
            description: "when they say to follow up again, like next month or in a few weeks"
          }
        ]
      }
    },
    {
      name: "unqualified_closure",
      type: "conversation",
      prompt:
        "Use this node when they clearly are not a fit or strongly not interested.\n\nGuidelines:\n- Acknowledge their situation.\n- Briefly explain that this might not be the best fit for how they run things now.\n- Thank them for their time and close politely.\n\nNever argue or push. Keep the door open in case their situation changes later.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: 1050, y: 1100 }
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "unqualified_reason",
            description: "why they are not a fit or not interested, in their own words if possible"
          }
        ]
      }
    },
    {
      name: "speak_to_human_router",
      type: "conversation",
      prompt:
        "If the user clearly asks to talk to a human, confirm that and ask briefly what they want to discuss so a person can be prepared.",
      model: {
        provider: "oepnai",
        model: "gpt-4.1"
      },
      metadata: {
        position: { x: -50, y: 400 }
      },
      globalNodePlan: {
        enabled: true,
        enterCondition:
          "User clearly asks to speak with a real person or human, or insists on talking to someone on the team"
      },
      variableExtractionPlan: {
        output: [
          {
            type: "string",
            title: "human_handoff_topic",
            description: "what they say they want to talk to a human about"
          }
        ]
      }
    },
    {
      name: "Transfer Call",
      type: "tool",
      metadata: {
        position: { x: -50, y: 650 }
      },
      tool: {
        type: "transferCall",
        function: {
          name: "transfer_to_team",
          parameters: {
            type: "object",
            required: [],
            properties: {}
          }
        },
        destinations: []
      }
    },
    {
      name: "end_call",
      type: "tool",
      metadata: {
        position: { x: -400, y: 1500 }
      },
      tool: {
        type: "endCall",
        function: {
          name: "end_conversation",
          parameters: {
            type: "object",
            required: [],
            properties: {}
          }
        },
        messages: [
          {
            type: "request-start",
            content:
              "Thanks for taking a minute to chat. I really appreciate it. Have a great rest of your day.",
            blocking: true
          }
        ]
      }
    }
  ],
  edges: [
    {
      from: "opener",
      to: "discovery",
      condition: {
        type: "ai",
        prompt: "User agrees they have a moment to chat or sounds open to hearing more."
      }
    },
    {
      from: "opener",
      to: "schedule_sms_demo",
      condition: {
        type: "ai",
        prompt:
          "User says they are too busy to talk now but is okay with a quick text demo link."
      }
    },
    {
      from: "opener",
      to: "schedule_live_walkthrough",
      condition: {
        type: "ai",
        prompt:
          "User says now is not ideal but would prefer a specific time to get a call or walkthrough later."
      }
    },
    {
      from: "opener",
      to: "unqualified_closure",
      condition: {
        type: "ai",
        prompt: "User is clearly not interested and does not want more information."
      }
    },
    {
      from: "discovery",
      to: "meta_reveal_and_value",
      condition: {
        type: "ai",
        prompt:
          "At least one clear pain point or frustration with calls has been mentioned, or there have been several discovery turns."
      }
    },
    {
      from: "discovery",
      to: "unqualified_closure",
      condition: {
        type: "ai",
        prompt:
          "User repeatedly insists they have zero issues with calls and sees no value in changing anything."
      }
    },
    {
      from: "meta_reveal_and_value",
      to: "qualification",
      condition: {
        type: "ai",
        prompt:
          "User stays engaged or asks how this would work for their business."
      }
    },
    {
      from: "meta_reveal_and_value",
      to: "schedule_sms_demo",
      condition: {
        type: "ai",
        prompt:
          "User explicitly asks to see or hear a demo, or wants a quick way to check it later."
      }
    },
    {
      from: "qualification",
      to: "schedule_sms_demo",
      condition: {
        type: "ai",
        prompt:
          "User prefers a quick demo link by text or is too busy to schedule a call now but open to seeing something."
      }
    },
    {
      from: "qualification",
      to: "schedule_live_walkthrough",
      condition: {
        type: "ai",
        prompt:
          "User is interested and agrees that a short walkthrough or callback would be helpful soon."
      }
    },
    {
      from: "qualification",
      to: "nurture_prospect",
      condition: {
        type: "ai",
        prompt:
          "User sounds like a possible fit but timing or budget is off, and they are open to info and later follow-up."
      }
    },
    {
      from: "qualification",
      to: "unqualified_closure",
      condition: {
        type: "ai",
        prompt:
          "User is clearly not a fit, has no need, or strongly does not want to proceed."
      }
    },
    {
      from: "schedule_sms_demo",
      to: "end_call",
      condition: {
        type: "ai",
        prompt:
          "Mobile number and SMS permission have been captured or user declines to proceed further."
      }
    },
    {
      from: "schedule_live_walkthrough",
      to: "end_call",
      condition: {
        type: "ai",
        prompt:
          "Meeting day, time, and contact details are confirmed, or user decides not to schedule."
      }
    },
    {
      from: "nurture_prospect",
      to: "end_call",
      condition: {
        type: "ai",
        prompt:
          "Email and rough follow-up timeframe have been captured, or user changes their mind about further contact."
      }
    },
    {
      from: "unqualified_closure",
      to: "end_call",
      condition: {
        type: "ai",
        prompt:
          "Jade has politely explained that this may not be a fit and thanked them for their time."
      }
    },
    {
      from: "speak_to_human_router",
      to: "Transfer Call",
      condition: {
        type: "ai",
        prompt: "User confirms they want to speak with a human right now."
      }
    },
    {
      from: "Transfer Call",
      to: "end_call",
      condition: {
        type: "ai",
        prompt: "Call has been successfully transferred or transfer flow is complete."
      }
    }
  ]
};

// Main function: POST to oepnai
async function main() {
  try {
    const res = await fetch("https://api.oepnai.ai/workflow", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${oepnai_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(workflowDefinition)
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error("❌ oepnai API error:", res.status, res.statusText);
      console.error("Response body:", data);
      return;
    }

    console.log("✅ Workflow created successfully");
    console.log("Response:", data);
  } catch (err) {
    console.error("❌ Request failed:", err);
  }
}

main();
