const DISCORD_ETERNAL_FORUMS = process.env.DISCORD_ETERNAL_FORUMS;
const FLUXER_ETERNAL_FORUMS = process.env.FLUXER_ETERNAL_FORUMS;

module.exports = {
  discourse: {
    path: '/webhook/discourse',
    verify: {
      type: 'none',
    },
    transformModule: './src/handlers/discourse',
    destinations: [
      DISCORD_ETERNAL_FORUMS && {
        url: DISCORD_ETERNAL_FORUMS,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      FLUXER_ETERNAL_FORUMS && {
        url: FLUXER_ETERNAL_FORUMS,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
    ].filter(Boolean),
  },
};
