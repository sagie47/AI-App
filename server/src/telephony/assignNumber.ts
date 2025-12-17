import { searchAvailableOne, createNumberOrder, getNumberOrder, getPhoneNumberByE164, attachVoiceByNumberId, LocationHint } from "../telnyx";
import { logger } from "../logger";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class NoInventoryError extends Error {
  constructor(message = "No phone numbers available for the given location.") {
    super(message);
    this.name = "NoInventoryError";
  }
}

export class OrderTimeoutError extends Error {
  constructor(message = "Timed out waiting for the number order to complete.") {
    super(message);
    this.name = "OrderTimeoutError";
  }
}

export class PhoneLookupError extends Error {
  constructor(message = "Failed to look up the phone number after purchase.") {
    super(message);
    this.name = "PhoneLookupError";
  }
}

const pollForOrderStatus = async (orderId: string, timeout = 15000, interval = 2000) => {
  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    const order = await getNumberOrder(orderId);
    if (order && order.status === "success") {
      return order;
    }
    await sleep(interval);
  }
  throw new OrderTimeoutError();
};

export const autoAssignNumber = async (hint: LocationHint, idemKey?: string) => {
  const log = logger.child({ service: "autoAssignNumber", hint, idemKey });
  log.info("did.assign.start");

  const searchLadder = [
    { ...hint },
    { country: hint.country, adminArea: hint.adminArea },
    { country: hint.country },
  ];

  let availableNumber;
  for (const currentHint of searchLadder) {
    availableNumber = await searchAvailableOne(currentHint);
    if (availableNumber) break;
  }

  if (!availableNumber?.phone_number) {
    log.warn("did.assign.fail", { reason: "no_inventory" });
    throw new NoInventoryError();
  }

  const e164 = availableNumber.phone_number;
  log.info({ e164 }, "did.assign.number_found");
  const order = await createNumberOrder(e164, idemKey);
  if (!order.data?.id) {
    throw new Error("Failed to create number order");
  }
  log.info({ orderId: order.data.id }, "did.assign.order_created");
  const purchasedOrder = await pollForOrderStatus(order.data.id);

  const phoneNumber = await getPhoneNumberByE164(e164);
  if (!phoneNumber?.id) {
    log.error("did.assign.fail", { reason: "phone_lookup_failed" });
    throw new PhoneLookupError();
  }

  await attachVoiceByNumberId(phoneNumber.id);
  log.info("did.assign.voice_attached");

  const result = {
    e164,
    telnyxNumberId: phoneNumber.id,
    telnyxOrderId: purchasedOrder?.id,
  };

  log.info({ result }, "did.assign.ok");
  return result;
};
