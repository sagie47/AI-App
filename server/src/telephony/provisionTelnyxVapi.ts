import Telnyx from "telnyx";
import { getVapiClient } from "../vapi";

type ProvisionOptions = {
  assistantId: string;
  e164Number: string;
  customerRef?: string;
};

type TelnyxOrder = {
  id: string;
  status: "pending" | "success" | "failure";
  phone_numbers?: { phone_number: string; status: string; phone_number_id?: string }[];
};

type VapiPhoneNumber = {
  id: string;
  number: string;
  provider: string;
  assistantId?: string;
  status: string;
};

const telnyx = new (Telnyx as any)(process.env.TELNYX_API_KEY as string);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getVapiTelnyxCredentialId(): string {
  const id = process.env.VAPI_TELNYX_CREDENTIAL_ID;
  if (!id) {
    throw new Error("VAPI_TELNYX_CREDENTIAL_ID is required to register the Telnyx number in Vapi.");
  }
  if (!UUID_REGEX.test(id)) {
    throw new Error("VAPI_TELNYX_CREDENTIAL_ID must be a UUID (from Vapi dashboard).");
  }
  return id;
}

async function createTelnyxNumberOrder(e164Number: string, customerRef?: string): Promise<TelnyxOrder> {
  const result = await telnyx.numberOrders.create({
    phone_numbers: [{ phone_number: e164Number }],
    connection_id: process.env.TELNYX_CONNECTION_ID,
    messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID,
    customer_reference: customerRef,
  });

  return result.data as TelnyxOrder;
}

async function waitForTelnyxOrderSuccess(orderId: string, timeoutMs = 60_000): Promise<TelnyxOrder> {
  const start = Date.now();
  let last: TelnyxOrder | null = null;

  // Telnyx v2 number_orders polling
  // @ts-ignore SDK typing may differ; runtime path is correct.
  while (true) {
    const res = await telnyx.numberOrders.retrieve(orderId);
    last = res.data as TelnyxOrder;

    if (last.status === "success") return last;
    if (last.status === "failure") {
      throw new Error(`Telnyx number order failed: ${JSON.stringify(last)}`);
    }

    if (Date.now() - start > timeoutMs) {
      throw new Error(`Telnyx number order timed out (orderId=${orderId})`);
    }

    await new Promise((r) => setTimeout(r, 2000));
  }
}

async function createVapiTelnyxPhoneNumber(opts: {
  e164Number: string;
  assistantId: string;
  credentialId: string;
}): Promise<VapiPhoneNumber> {
  const client = getVapiClient();
  return client.phoneNumbers.create({
    provider: "telnyx",
    number: opts.e164Number,
    assistantId: opts.assistantId,
    name: `Telnyx ${opts.e164Number}`,
    credentialId: opts.credentialId,
  }) as unknown as VapiPhoneNumber;
}

/**
 * High-level one shot:
 *  1) Buy number from Telnyx
 *  2) Wait until order is success
 *  3) Register that number in Vapi and attach to assistant
 */
export async function provisionTelnyxNumberForAssistant(
  options: ProvisionOptions,
): Promise<{
  telnyxOrder: TelnyxOrder;
  vapiNumber: VapiPhoneNumber;
  telnyxPhoneNumberId?: string;
  telnyxE164: string;
}> {
  const { assistantId, e164Number, customerRef } = options;

  // Validate early so we do not buy a Telnyx number if the Vapi credential is bad.
  const credentialId = getVapiTelnyxCredentialId();

  const order = await createTelnyxNumberOrder(e164Number, customerRef);

  const finalOrder = await waitForTelnyxOrderSuccess(order.id);

  const purchased =
    finalOrder.phone_numbers?.find((p) => p.status === "success") ?? finalOrder.phone_numbers?.[0];

  if (!purchased?.phone_number) {
    throw new Error(`No successful phone_number on Telnyx order ${finalOrder.id}`);
  }

  // Attempt to resolve the Telnyx phone number ID for later routing/management.
  let telnyxPhoneNumberId: string | undefined = purchased.phone_number_id;
  if (!telnyxPhoneNumberId) {
    try {
      const lookup = await telnyx.phoneNumbers.list({
        filter: { phone_number: purchased.phone_number },
        page: { size: 1, number: 1 },
      });
      telnyxPhoneNumberId = lookup?.data?.[0]?.id;
    } catch (err) {
      // Non-fatal: we still return the order + Vapi number
      console.warn("Failed to look up Telnyx phone number ID", err);
    }
  }

  const vapiNumber = await createVapiTelnyxPhoneNumber({
    e164Number: purchased.phone_number,
    assistantId,
    credentialId,
  });

  return {
    telnyxOrder: finalOrder,
    vapiNumber,
    telnyxPhoneNumberId,
    telnyxE164: purchased.phone_number,
  };
}
