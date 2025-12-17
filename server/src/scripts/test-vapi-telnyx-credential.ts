import "../config/load-env.js";

const VAPI_BASE_URL = (process.env.VAPI_API_BASE_URL ?? "https://api.vapi.ai").replace(/\/+$/, "");
const apiKey = process.env.VAPI_API_KEY;
const credentialId = process.env.VAPI_TELNYX_CREDENTIAL_ID;
const assistantId = process.env.VAPI_TEST_ASSISTANT_ID;
const telnyxNumber = process.env.VAPI_TEST_TELNYX_NUMBER;

function requireEnv(value: string | undefined, name: string) {
  if (!value) {
    throw new Error(`Missing ${name}. Set it in your environment before running this script.`);
  }
  return value;
}

async function main() {
  const token = requireEnv(apiKey, "VAPI_API_KEY");
  const cred = requireEnv(credentialId, "VAPI_TELNYX_CREDENTIAL_ID");
  const assistant = requireEnv(assistantId, "VAPI_TEST_ASSISTANT_ID");
  const number = requireEnv(telnyxNumber, "VAPI_TEST_TELNYX_NUMBER");

  console.log("Testing Vapi Telnyx credential with existing number (no purchase)...");
  console.log(`Base URL: ${VAPI_BASE_URL}`);
  console.log(`Assistant: ${assistant}`);
  console.log(`Number: ${number}`);

  const res = await fetch(`${VAPI_BASE_URL}/phone-number`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      provider: "telnyx",
      credentialId: cred,
      number,
      assistantId: assistant,
      name: `Test link ${number}`,
    }),
  });

  const text = await res.text();
  if (!res.ok) {
    console.error(`Failed (${res.status}): ${text || res.statusText}`);
    process.exit(1);
  }

  try {
    const json = JSON.parse(text);
    console.log("Success:", json);
  } catch {
    console.log("Success (raw):", text);
  }
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
