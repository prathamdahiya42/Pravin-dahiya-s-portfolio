const crypto = require('crypto');

/**
 * Generate HMAC token from PIN + timestamp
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

/**
 * Standard GitHub API request headers helper
 */
function getGitHubHeaders(githubToken) {
  return {
    'Authorization': `Bearer ${githubToken.trim()}`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Chachu-Portfolio-Admin'
  };
}

exports.handler = async function (event, context) {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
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
        return { statusCode: 401, headers, body: JSON.stringify({ error: 'Incorrect PIN / Password. Please try again.' }) };
      }
      const timestamp = Date.now().toString();
      const token = crypto.createHmac('sha256', adminPin).update(`${adminPin}:${timestamp}`).digest('hex');
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          token,
          timestamp,
          hasGitHubToken: !!process.env.GITHUB_TOKEN
        })
      };
    }

    // AUTH VERIFICATION FOR ALL OTHER ACTIONS
    const { token, timestamp } = body;
    if (!verifyToken(token, timestamp)) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: 'Session expired or unauthorized. Please re-enter your PIN.' })
      };
    }

    const githubToken = (process.env.GITHUB_TOKEN || '').trim();
    const githubRepo = (process.env.GITHUB_REPO || 'prathamdahiya42/Pravin-dahiya-s-portfolio').trim();
    const githubBranch = (process.env.GITHUB_BRANCH || 'main').trim();

    // 2. CHECK STATUS / CONNECTION DIAGNOSTIC ACTION
    if (action === 'check_status') {
      if (!githubToken) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            configured: false,
            repo: githubRepo,
            branch: githubBranch,
            error: 'GITHUB_TOKEN environment variable is missing on Netlify / Vercel dashboard.'
          })
        };
      }

      // Test GitHub token with a repository check
      try {
        const repoRes = await fetch(`https://api.github.com/repos/${githubRepo}`, {
          headers: getGitHubHeaders(githubToken)
        });

        if (!repoRes.ok) {
          const errData = await repoRes.json().catch(() => ({}));
          const errMsg = errData.message || `HTTP ${repoRes.status}`;
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              success: true,
              configured: false,
              repo: githubRepo,
              branch: githubBranch,
              error: `GitHub API returned ${repoRes.status}: ${errMsg}. Check if your GITHUB_TOKEN has "repo" scope.`
            })
          };
        }

        const repoData = await repoRes.json();
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            configured: true,
            repo: githubRepo,
            branch: githubBranch,
            permissions: repoData.permissions || {},
            defaultBranch: repoData.default_branch || githubBranch
          })
        };
      } catch (err) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            configured: false,
            repo: githubRepo,
            branch: githubBranch,
            error: `Network error connecting to GitHub: ${err.message}`
          })
        };
      }
    }

    // REQUIRE GITHUB_TOKEN FOR FILE ACTIONS
    if (!githubToken) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: 'GITHUB_TOKEN environment variable is missing on Netlify / Vercel server settings. Please add it to your dashboard.'
        })
      };
    }

    const ghHeaders = getGitHubHeaders(githubToken);

    // 3. SAVE FILE ACTION
    if (action === 'save_file') {
      const { filePath, content, commitMessage } = body;

      if (!filePath || content === undefined) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing filePath or content' }) };
      }

      // Fetch existing file SHA if file exists
      let sha = null;
      const getFileUrl = `https://api.github.com/repos/${githubRepo}/contents/${filePath}?ref=${githubBranch}`;

      const getRes = await fetch(getFileUrl, { headers: ghHeaders });

      if (getRes.ok) {
        const fileData = await getRes.json();
        sha = fileData.sha;
      }

      // Prepare payload
      const contentEncoded = Buffer.from(content, 'utf-8').toString('base64');
      const putPayload = {
        message: commitMessage || `Update ${filePath} via Mobile Admin`,
        content: contentEncoded,
        branch: githubBranch
      };
      if (sha) {
        putPayload.sha = sha;
      }

      const putRes = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${filePath}`, {
        method: 'PUT',
        headers: {
          ...ghHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(putPayload)
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => null);
        const errorText = errJson ? (errJson.message || JSON.stringify(errJson)) : await putRes.text();
        return {
          statusCode: putRes.status,
          headers,
          body: JSON.stringify({ error: `GitHub API error (${putRes.status}): ${errorText}` })
        };
      }

      const putResult = await putRes.json();
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          message: 'Saved and committed to GitHub successfully!',
          commitSha: putResult.commit ? putResult.commit.sha : null
        })
      };
    }

    // 4. UPLOAD PHOTO ACTION
    if (action === 'upload_photo') {
      const { filename, contentBase64, commitMessage } = body;

      if (!filename || !contentBase64) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing filename or photo content' }) };
      }

      const cleanFilename = filename.replace(/^Photos\//, '').replace(/[^a-zA-Z0-9._-]/g, '_');
      const targetPath = `Photos/${cleanFilename}`;

      // Check if file already exists to get SHA
      let sha = null;
      const getRes = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${targetPath}?ref=${githubBranch}`, {
        headers: ghHeaders
      });

      if (getRes.ok) {
        const fileData = await getRes.json();
        sha = fileData.sha;
      }

      // Strip data URL header if present (e.g. data:image/jpeg;base64,...)
      const cleanBase64 = contentBase64.replace(/^data:image\/[^;]+;base64,/, '');

      const putPayload = {
        message: commitMessage || `Upload photo ${cleanFilename} via Mobile Admin`,
        content: cleanBase64,
        branch: githubBranch
      };
      if (sha) putPayload.sha = sha;

      const putRes = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${targetPath}`, {
        method: 'PUT',
        headers: {
          ...ghHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(putPayload)
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => null);
        const errorText = errJson ? (errJson.message || JSON.stringify(errJson)) : await putRes.text();
        return {
          statusCode: putRes.status,
          headers,
          body: JSON.stringify({ error: `GitHub Upload Error (${putRes.status}): ${errorText}` })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          imageUrl: targetPath,
          message: 'Photo uploaded to GitHub repository successfully!'
        })
      };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Unknown action requested.' }) };

  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Internal Server Error' })
    };
  }
};
