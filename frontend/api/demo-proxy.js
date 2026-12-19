export default async function handler(req, res) {
  try {
    const response = await fetch(
      "https://camp-nou-demo-backend.onrender.com/"
    );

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