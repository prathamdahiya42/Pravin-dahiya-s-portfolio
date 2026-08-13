const crypto = require('crypto');

/**
 * Helper to generate simple HMAC token from PIN + timestamp
 */
function generateToken(pin, timestamp) {
  const secret = process.env.ADMIN_PIN || '1234';
  return crypto.createHmac('sha256', secret).update(`${pin}:${timestamp}`).digest('hex');
}

/**
 * Verify session token
 */
function verifyToken(token, timestamp) {
  const secret = process.env.ADMIN_PIN || '1234';
  const now = Date.now();
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days timeout

  if (!timestamp || (now - parseInt(timestamp, 10)) > maxAge) {
    return false;
  }

  const expected = crypto.createHmac('sha256', secret).update(`${secret}:${timestamp}`).digest('hex');
  return token === expected;
}

exports.handler = async function (event, context) {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { action } = body;
    const adminPin = process.env.ADMIN_PIN || '1234';

    // 1. LOGIN ACTION
    if (action === 'login') {
      const { pin } = body;
      if (!pin || String(pin).trim() !== String(adminPin).trim()) {
        return { statusCode: 401, headers, body: JSON.stringify({ error: 'Incorrect PIN / Password' }) };
      }
      const timestamp = Date.now().toString();
      const token = crypto.createHmac('sha256', adminPin).update(`${adminPin}:${timestamp}`).digest('hex');
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, token, timestamp })
      };
    }

    // AUTH VERIFICATION FOR OTHER ACTIONS
    const { token, timestamp } = body;
    if (!verifyToken(token, timestamp)) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Session expired or unauthorized. Please re-enter PIN.' }) };
    }

    const githubToken = process.env.GITHUB_TOKEN;
    const githubRepo = process.env.GITHUB_REPO || 'prathamdahiya42/Pravin-dahiya-s-portfolio';
    const githubBranch = process.env.GITHUB_BRANCH || 'main';

    if (!githubToken) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: 'GITHUB_TOKEN environment variable is missing on Netlify/Vercel server settings.'
        })
      };
    }

    // 2. SAVE FILE ACTION
    if (action === 'save_file') {
      const { filePath, content, commitMessage } = body;

      if (!filePath || content === undefined) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing filePath or content' }) };
      }

      // Fetch existing file SHA if file exists
      let sha = null;
      const getFileUrl = `https://api.github.com/repos/${githubRepo}/contents/${filePath}?ref=${githubBranch}`;
      
      const getRes = await fetch(getFileUrl, {
        headers: {
          'Authorization': `token ${githubToken}`,
          'User-Agent': 'Chachu-Portfolio-Admin'
        }
      });

      if (getRes.ok) {
        const fileData = await getRes.json();
        sha = fileData.sha;
      }

      // Prepare payload
      const contentEncoded = Buffer.from(content, 'utf-8').toString('base64');
      const putPayload = {
        message: commitMessage || `Update ${filePath} via Admin Panel`,
        content: contentEncoded,
        branch: githubBranch
      };
      if (sha) {
        putPayload.sha = sha;
      }

      const putRes = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${filePath}`, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${githubToken}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Chachu-Portfolio-Admin'
        },
        body: JSON.stringify(putPayload)
      });

      if (!putRes.ok) {
        const errorText = await putRes.text();
        return { statusCode: putRes.status, headers, body: JSON.stringify({ error: `GitHub API error: ${errorText}` }) };
      }

      const putResult = await putRes.json();
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          message: 'Saved to GitHub successfully!',
          commitSha: putResult.commit ? putResult.commit.sha : null
        })
      };
    }

    // 3. UPLOAD PHOTO ACTION
    if (action === 'upload_photo') {
      const { filename, contentBase64, commitMessage } = body;

      if (!filename || !contentBase64) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing filename or contentBase64' }) };
      }

      const targetPath = `Photos/${filename.replace(/^Photos\//, '')}`;
      
      // Check existing SHA
      let sha = null;
      const getRes = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${targetPath}?ref=${githubBranch}`, {
        headers: {
          'Authorization': `token ${githubToken}`,
          'User-Agent': 'Chachu-Portfolio-Admin'
        }
      });

      if (getRes.ok) {
        const fileData = await getRes.json();
        sha = fileData.sha;
      }

      // Strip data URL header if present (e.g. data:image/jpeg;base64,...)
      const cleanBase64 = contentBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');

      const putPayload = {
        message: commitMessage || `Upload photo ${filename} via Admin Panel`,
        content: cleanBase64,
        branch: githubBranch
      };
      if (sha) putPayload.sha = sha;

      const putRes = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${targetPath}`, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${githubToken}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Chachu-Portfolio-Admin'
        },
        body: JSON.stringify(putPayload)
      });

      if (!putRes.ok) {
        const errorText = await putRes.text();
        return { statusCode: putRes.status, headers, body: JSON.stringify({ error: `GitHub Upload Error: ${errorText}` }) };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          imageUrl: targetPath,
          message: 'Photo uploaded successfully!'
        })
      };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Unknown action' }) };

  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Internal Server Error' })
    };
  }
};
