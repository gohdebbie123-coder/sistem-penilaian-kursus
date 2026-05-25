const fs = require('fs');
const path = require('path');
const https = require('https');
const urlModule = require('url');

// Google Drive file IDs
const LOGO_ID = '1ceSTWEtApz3hdl_Pp0dtCf9LUntbZeSY';
const SIGNATURE_ID = '1faTQLDovoxYG78KSKvzuhTijvR-04Dvi';

// Let's define the primary direct link URLs (lh3 is extremely reliable for hotlinking if parsed directly)
const LOGO_URL = `https://lh3.googleusercontent.com/d/${LOGO_ID}`;
const SIGNATURE_URL = `https://lh3.googleusercontent.com/d/${SIGNATURE_ID}`;

// Fallback alternative drive download URL
const getAltUrl = (id) => `https://drive.google.com/uc?export=download&id=${id}`;

function fetchImageAsBase64(imageUrl, altUrl) {
  return new Promise((resolve, reject) => {
    function attemptFetch(url, redirectCount = 0) {
      if (redirectCount > 5) {
        reject(new Error('Too many redirects'));
        return;
      }

      const parsedUrl = urlModule.parse(url);
      const options = {
        hostname: parsedUrl.hostname,
        path: parsedUrl.path,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      };

      https.get(options, (res) => {
        // Handle redirect
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const nextUrl = urlModule.resolve(url, res.headers.location);
          attemptFetch(nextUrl, redirectCount + 1);
          return;
        }

        if (res.statusCode !== 200) {
          reject(new Error(`Failed with status code: ${res.statusCode}`));
          return;
        }

        const chunks = [];
        res.on('data', (chunk) => {
          chunks.push(chunk);
        });

        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          let contentType = res.headers['content-type'] || 'image/png';
          // Clean content type if it contains parameters
          if (contentType.indexOf(';') !== -1) {
            contentType = contentType.split(';')[0].trim();
          }
          const base64 = buffer.toString('base64');
          resolve(`data:${contentType};base64,${base64}`);
        });
      }).on('error', (err) => {
        reject(err);
      });
    }

    // Try primary URL first, if it fails, try alternate direct download URL
    attemptFetch(imageUrl, 0);
  }).catch((err) => {
    console.warn(`Primary fetch failed for ${imageUrl}: ${err.message}. Trying backup...`);
    if (altUrl) {
      return fetchImageAsBase64(altUrl, null);
    }
    throw err;
  });
}

async function run() {
  const filePath = path.join(__dirname, 'utils', 'pdfGenerator.ts');
  if (!fs.existsSync(filePath)) {
    console.error(`pdfGenerator.ts not found at ${filePath}`);
    process.exit(1);
  }

  console.log('Fetching logo and signature from Google Drive at build time...');
  let logoBase64 = '';
  let sigBase64 = '';

  try {
    logoBase64 = await fetchImageAsBase64(LOGO_URL, getAltUrl(LOGO_ID));
    console.log(`Successfully converted Logo to Base64 (Length: ${logoBase64.length})`);
  } catch (err) {
    console.error(`Failed to fetch Logo: ${err.message}`);
    // Keep standard fallback placeholder
  }

  try {
    sigBase64 = await fetchImageAsBase64(SIGNATURE_URL, getAltUrl(SIGNATURE_ID));
    console.log(`Successfully converted Signature to Base64 (Length: ${sigBase64.length})`);
  } catch (err) {
    console.error(`Failed to fetch Signature: ${err.message}`);
    // Keep standard fallback placeholder
  }

  let content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  const updatedLines = lines.map(line => {
    if (line.trim().startsWith('export const SCHOOL_LOGO =') && logoBase64) {
      return `export const SCHOOL_LOGO = "${logoBase64}";`;
    }
    if (line.trim().startsWith('export const PRINCIPAL_SIGNATURE =') && sigBase64) {
      return `export const PRINCIPAL_SIGNATURE = "${sigBase64}";`;
    }
    return line;
  });

  fs.writeFileSync(filePath, updatedLines.join('\n'), 'utf8');
  console.log('Constants overwritten successfully in pdfGenerator.ts!');
}

run().catch((err) => {
  console.error('Fatal error in replace.cjs:', err);
  process.exit(1);
});
