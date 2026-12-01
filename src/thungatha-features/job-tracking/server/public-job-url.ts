import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export type PublicAddress = { address: string; family: number };

function isPublicAddress(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return !(
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  return (
    isIP(address) === 6 &&
    /^[23]/i.test(address) &&
    !/^2001:db8/i.test(address)
  );
}

export async function validatePublicJobUrl(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    (url.port && url.port !== "443") ||
    url.username ||
    url.password ||
    !url.hostname ||
    url.hostname.endsWith(".local") ||
    url.hostname === "localhost"
  ) {
    throw new Error("Use a public HTTPS job advert URL.");
  }
  const addresses: PublicAddress[] = isIP(url.hostname)
    ? [{ address: url.hostname, family: isIP(url.hostname) }]
    : await lookup(url.hostname, { all: true, verbatim: true });
  if (
    !addresses.length ||
    addresses.some(({ address }) => !isPublicAddress(address))
  ) {
    throw new Error("That website address is not publicly accessible.");
  }
  return { url, addresses };
}
