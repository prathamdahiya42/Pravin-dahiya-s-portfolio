const { handler } = require('../netlify/functions/save-content');

module.exports = async (req, res) => {
  try {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET');
      return res.status(200).end();
    }

    // Convert Vercel req/res format to Netlify/Lambda event/context format
    const event = {
      httpMethod: req.method,
      headers: req.headers,
      body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
    };

    const result = await handler(event, {});

    // Set response headers
    if (result.headers) {
      Object.keys(result.headers).forEach(key => {
        res.setHeader(key, result.headers[key]);
      });
    }

    return res.status(result.statusCode || 200).send(result.body);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error processing request' });
  }
};
