import Telnyx from "telnyx";
import pLimit from "p-limit";


export const telnyx = new Telnyx({ apiKey: process.env.TELNYX_API_KEY! });

export type LocationHint = {
  country: string;
  adminArea?: string | null;
  city?: string | null;
  npa?: string | null;
};

export const searchAvailableOne = async (hint: LocationHint) => {
  const limit = pLimit(3);
  const filters: Record<string, string>[] = [
    { country_code: hint.country, phone_number_type: "local" },
    { country_code: hint.country, phone_number_type: "national" },
    { country_code: hint.country, phone_number_type: "toll_free" },
  ];

  if (hint.adminArea) {
    filters.forEach((f) => (f.administrative_area = hint.adminArea!));
  }
  if (hint.city) {
    filters.forEach((f) => (f.locality = hint.city!));
  }
  if (hint.npa) {
    filters.forEach((f) => (f.national_destination_code = hint.npa!));
  }

  const lookups = filters.map((filter) =>
    limit(() =>
      telnyx.availablePhoneNumbers.list({
        filter,
      }),
    ),
  );

  try {
    const results = await Promise.all(lookups);
    for (const result of results) {
      if (result.data && result.data.length > 0) {
        return result.data[0];
      }
    }
  } catch (error) {
    logger.error({ error, hint }, "Failed to search for available numbers");
  }

  return null;
};

export const createNumberOrder = async (e164: string, idemKey?: string) => {
  const headers: Record<string, string> = {};
  if (idemKey) {
    headers["Idempotency-Key"] = idemKey;
  }
  return telnyx.numberOrders.create({ phone_numbers: [{ phone_number: e164 }] }, { headers });
};

export const getNumberOrder = async (orderId: string) => {
  const order = await telnyx.numberOrders.retrieve(orderId);
  return order.data;
};

export const getPhoneNumberByE164 = async (e164: string) => {
  if (!telnyx) return null;
  try {
    const result = await telnyx.phoneNumbers.list({
      filter: { phone_number: e164 },
      page: { size: 1, number: 1 },
    });
    return result?.data?.[0] ?? null;
  } catch (error) {
    logger.error({ error, e164 }, "Failed to get phone number by E.164");
    return null;
  }
};

export const attachVoiceByNumberId = async (numberId: string) => {
  if (!telnyx) throw new Error("Telnyx client not initialized");
  const connectionId = process.env.TELNYX_CONNECTION_ID;
  if (!connectionId) throw new Error("TELNYX_CONNECTION_ID is not set");

  try {
    const result = await telnyx.phoneNumbers.update(numberId, { connection_id: connectionId });
    return result.data;
  } catch (error) {
    logger.error({ error, numberId, connectionId }, "Failed to attach voice by number ID");
    throw error;
  }
};
