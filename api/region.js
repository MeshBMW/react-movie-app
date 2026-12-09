export default function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const countryCode = request.headers["x-vercel-ip-country"];
  const validCountryCode =
    typeof countryCode === "string" && /^[A-Z]{2}$/.test(countryCode)
      ? countryCode
      : null;

  response.setHeader("Cache-Control", "private, no-store");
  return response.status(200).json({ countryCode: validCountryCode });
}
