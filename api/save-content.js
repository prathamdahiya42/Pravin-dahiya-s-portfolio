const { handler } = require('../netlify/functions/save-content');

module.exports = async (req, res) => {
  // Convert Vercel req/res format to Lambda event/context format
  const event = {
    httpMethod: req.method,
    headers: req.headers,
    body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
  };

  const result = await handler(event, {});

  // Send Vercel response
  if (result.headers) {
    Object.keys(result.headers).forEach(key => {
      res.setHeader(key, result.headers[key]);
    });
  }

  res.status(result.statusCode || 200).send(result.body);
};
