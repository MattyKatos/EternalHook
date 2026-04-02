const axios = require('axios');

async function forwardToDestinations(destinations, body, metadata = {}) {
  const results = await Promise.allSettled(
    destinations.map((dest) => {
      const method = (dest.method || 'POST').toLowerCase();
      const url = dest.url;
      const headers = dest.headers || { 'Content-Type': 'application/json' };
      const pathLabel = metadata.path || 'forward';

      console.log(`[${pathLabel}] forwarding payload`, { url });

      return axios({
        url,
        method,
        headers,
        data: body,
        timeout: dest.timeoutMs || 10000,
      });
    })
  );

  results.forEach((result, idx) => {
    const dest = destinations[idx];
    const pathLabel = (results[idx] && results[idx].value && results[idx].value.config && results[idx].value.config.metadata && results[idx].value.config.metadata.path) || metadata.path || 'forward';
    if (result.status === 'fulfilled') {
      console.log(`[${metadata.path || 'forward'}] success`, {
        url: dest.url,
        status: result.value.status,
      });
    } else {
      console.error(`[${metadata.path || 'forward'}] error`, {
        url: dest.url,
        error: result.reason && result.reason.message,
      });
    }
  });

  return results;
}

module.exports = { forwardToDestinations };
