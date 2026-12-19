const { google } = require("googleapis");

let _cachedClient = null;

async function getAuthClient() {
  if (_cachedClient) return _cachedClient;

  let credentials;

  // Prioritas 1: GOOGLE_SERVICE_ACCOUNT_KEY_B64 (base64 encoded full JSON — sama dengan Railway)
  const b64Key = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_B64;
  if (b64Key) {
    try {
      credentials = JSON.parse(Buffer.from(b64Key, 'base64').toString('utf8'));
      console.log('[auth] Using GOOGLE_SERVICE_ACCOUNT_KEY_B64, email:', credentials.client_email);
    } catch (e) {
      console.warn('[auth] Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY_B64:', e.message);
    }
  }

  // Prioritas 2: GOOGLE_SERVICE_ACCOUNT_KEY (raw JSON string)
  if (!credentials) {
    const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
    if (rawKey) {
      try {
        credentials = JSON.parse(rawKey);
        console.log('[auth] Using GOOGLE_SERVICE_ACCOUNT_KEY, email:', credentials.client_email);
      } catch (e) {
        console.warn('[auth] Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY:', e.message);
      }
    }
  }

  // Prioritas 3: Individual env vars (GOOGLE_SERVICE_ACCOUNT_EMAIL + GOOGLE_PRIVATE_KEY)
  if (!credentials) {
    const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
    credentials = {
      type: "service_account",
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: privateKey,
      project_id: process.env.GOOGLE_PROJECT_ID,
    };
    console.log('[auth] Using individual env vars, email:', credentials.client_email);
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive",
    ],
  });
  _cachedClient = await auth.getClient();
  return _cachedClient;
}

async function getDriveClient() {
  const client = await getAuthClient();
  return google.drive({ version: "v3", auth: client });
}

async function getSheetsClient() {
  const client = await getAuthClient();
  return google.sheets({ version: "v4", auth: client });
}

module.exports = { getAuthClient, getDriveClient, getSheetsClient };