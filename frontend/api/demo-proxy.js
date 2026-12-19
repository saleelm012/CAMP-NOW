export default async function handler(req, res) {
  const backendURL = process.env.DEMO_BACKEND_URL;

  if (!backendURL) {
    return res.status(503).json({
      success: false,
      message: "Demo backend configuration missing",
    });
  }

  try {
    const response = await fetch(backendURL);

    return res.status(response.ok ? 200 : 503).json({
      success: response.ok,
      message: await response.text(),
    });
  } catch {
    return res.status(503).json({
      success: false,
      message: "Demo backend unavailable",
    });
  }
}
