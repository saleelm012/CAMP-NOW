const allowedRoutes = [
  /^auth\/(login|logout|me|register|verify-otp|resend-otp)$/,
  /^categories$/,
  /^products(?:\/[a-f0-9]{24}(?:\/related)?)?$/,
  /^cart$/,
  /^cart\/[a-f0-9]{24}$/,
  /^wishlist$/,
  /^wishlist\/[a-f0-9]{24}$/,
  /^checkout$/,
  /^orders$/,
  /^orders\/my-orders$/,
  /^orders\/active-reservation$/,
  /^orders\/[a-f0-9]{24}$/,
  /^orders\/[a-f0-9]{24}\/cancel$/,
  /^orders\/[a-f0-9]{24}\/return$/,
  /^orders\/recovery\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
  /^addresses$/,
  /^addresses\/[a-f0-9]{24}$/,
  /^addresses\/[a-f0-9]{24}\/default$/,
  /^wallet$/,
  /^wallet\/transactions$/,
  /^admin\/(?:login|logout|me)$/,
  /^admin\/orders(?:\/[a-f0-9]{24})?$/,
  /^admin\/orders\/[a-f0-9]{24}\/(?:status|refund|return\/review|return\/complete)$/,
];

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const backendURL = process.env.DEMO_BACKEND_URL;
  const accessToken = process.env.DEMO_ACCESS_TOKEN;

  if (!backendURL || !accessToken) {
    return res.status(503).json({
      message: "Demo configuration missing",
    });
  }

  const { path, ...query } = req.query;

  if (
    typeof path !== "string" ||
    !allowedRoutes.some((pattern) => pattern.test(path))
  ) {
    return res.status(404).json({
      message: "Route unavailable in demo",
    });
  }

  const method = req.method;

  const isAdminAuthWriteRoute =
  /^admin\/(?:login|logout)$/.test(path);

const isAdminReadRoute =
  /^admin\/me$/.test(path) ||
  /^admin\/orders(?:\/[a-f0-9]{24})?$/.test(path);

const isAdminOrderWriteRoute =
  /^admin\/orders\/[a-f0-9]{24}\/(?:status|refund|return\/review|return\/complete)$/.test(
    path,
  );

if (
  (isAdminAuthWriteRoute && method !== "POST") ||
  (isAdminReadRoute && method !== "GET") ||
  (isAdminOrderWriteRoute && method !== "PATCH")
) {
  return res.status(405).json({
    message: "Method not allowed",
  });
}

  const isWalletRoute = /^wallet(?:\/transactions)?$/.test(path);

  const isOrderWriteRoute =
    /^orders$/.test(path) ||
    /^orders\/[a-f0-9]{24}\/(?:cancel|return)$/.test(path);

  const isOrderReadRoute =
    /^orders\/(?:my-orders|active-reservation|[a-f0-9]{24})$/.test(path) ||
    /^orders\/recovery\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      path,
    );

  if (
    (isWalletRoute && method !== "GET") ||
    (isOrderWriteRoute && method !== "POST") ||
    (isOrderReadRoute && method !== "GET")
  ) {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  if (process.env.VERCEL_ENV !== "preview") {
    return res.status(403).json({
      message: "Preview environment required",
    });
  }

  if (method !== "GET") {
    const expectedOrigin = `https://${process.env.VERCEL_URL}`;

    if (!process.env.VERCEL_URL || req.headers.origin !== expectedOrigin) {
      return res.status(403).json({
        message: "Invalid request origin",
      });
    }
  }

  const isAddressUpdate =
    method === "PUT" && /^addresses\/[a-f0-9]{24}$/.test(path);

  if (
    !["GET", "POST", "PATCH", "DELETE"].includes(method) &&
    !isAddressUpdate
  ) {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {
    const url = new URL(`/api/${path}`, backendURL);

    for (const [key, value] of Object.entries(query)) {
      for (const item of [].concat(value)) {
        url.searchParams.append(key, item);
      }
    }

    const headers = {
      "x-demo-access-token": accessToken,
      "content-type": "application/json",
    };

    if (req.headers.cookie) {
      headers.cookie = req.headers.cookie;
    }

    const options = {
      method,
      headers,
      redirect: "error",
    };

    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      if (req.body !== undefined) {
        options.body =
          typeof req.body === "string" ? req.body : JSON.stringify(req.body);
      }
    }

    const response = await fetch(url, options);

    const cookies = response.headers.getSetCookie();

    if (cookies.length) {
      res.setHeader("Set-Cookie", cookies);
    }

    const contentType = response.headers.get("content-type");

    if (contentType) {
      res.setHeader("Content-Type", contentType);
    }

    return res.status(response.status).send(await response.text());
  } catch {
    return res.status(502).json({
      message: "Demo backend unavailable",
    });
  }
}
