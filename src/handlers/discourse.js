module.exports = async function transformDiscourse(payload, headers) {
  const instanceHeader = headers['x-discourse-instance'] || 'https://forums.ffxivfc.com';
  const base = instanceHeader.replace(/\/$/, '');

  const post = payload && payload.post ? payload.post : null;

  if (!post) {
    return {
      content: 'Received a Discourse webhook without post data.',
      flags: 4,
    };
  }

  const username = post.username;
  const topicTitle = post.topic_title;
  const topicId = post.topic_id;
  const categorySlug = post.category_slug;
  const categoryId = post.category_id;

  const userUrl = username ? `${base}/u/${username}` : base;
  const topicUrl = topicId ? `${base}/t/${topicId}` : base;
  const categoryUrl = categoryId ? `${base}/c/${categoryId}` : base;

  const content = `[${username}](${userUrl}) posted [${topicTitle}](${topicUrl}) in [${categorySlug}](${categoryUrl})`;

  return {
    content,
    flags: 4,
  };
};
