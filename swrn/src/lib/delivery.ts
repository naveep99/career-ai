/**
 * Delivery PIN code check: DEMO ONLY.
 *
 * No courier or logistics integration is configured yet. This validates the PIN format and returns
 * an indicative window by postal region so the interface can be designed and tested. Replace
 * `checkDelivery` with a call to the courier partner's serviceability API before launch.
 */
export type DeliveryResult =
  | { ok: true; pin: string; region: string; window: string }
  | { ok: false; pin: string; message: string };

const regions: Record<string, string> = {
  "1": "North India",
  "2": "North India",
  "3": "West India",
  "4": "West India",
  "5": "South India",
  "6": "South India",
  "7": "East India",
  "8": "East India",
};

export function checkDelivery(raw: string): DeliveryResult {
  const pin = raw.replace(/\s/g, "");
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return { ok: false, pin, message: "Please enter a valid six-digit PIN code." };
  }
  const region = regions[pin[0]] ?? "India";
  const metro = /^(11|40|56|60|70|50)/.test(pin);
  return { ok: true, pin, region, window: metro ? "3–5 working days" : "5–8 working days" };
}
