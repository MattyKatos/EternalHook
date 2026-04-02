require('dotenv').config();
const express = require('express');
const integrations = require('./config/integrations');
const { forwardToDestinations } = require('./src/lib/forwarder');

const app = express();
const PORT = process.env.PORT || 3000;

// Accept JSON and other payloads (Discourse may send different content-types)
app.use(express.json({ type: '*/*' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Dynamically register integration webhooks
Object.entries(integrations).forEach(([key, cfg]) => {
  const transform = require(cfg.transformModule);

  app.post(cfg.path, async (req, res) => {
    const requestId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const pathLabel = cfg.path;

    console.log(`[${pathLabel}] incoming webhook`, { requestId });

    try {
      // TODO: add verification once we know what Discourse sends

      const transformed = await transform(req.body, req.headers);
      console.log(`[${pathLabel}] transformed payload`, { requestId });

      if (cfg.destinations && cfg.destinations.length > 0) {
        await forwardToDestinations(cfg.destinations, transformed, { requestId, path: pathLabel });
      } else {
        console.log(`[${pathLabel}] no destinations configured; payload captured only`, { requestId });
      }

      res.status(202).json({ status: 'accepted', requestId });
    } catch (err) {
      console.error(`[${pathLabel}] error handling webhook`, { requestId, error: err.message });
      res.status(500).json({ error: 'webhook_handling_failed', requestId });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Webhook client listening on port ${PORT}`);
});
