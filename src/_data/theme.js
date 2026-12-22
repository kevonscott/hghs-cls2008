// Eleventy loads this file from src/_data as global data exposed to templates as `theme`.
module.exports = () => {
  const themes = {
    "forest-green": "#12372a",
    "deep-purple": "#2D104B"
  };
  const name = process.env.SITE_THEME ?? "deep-purple";

  if (!Object.hasOwn(themes, name)) {
    throw new Error(`Unknown SITE_THEME "${name}". Choose forest-green or deep-purple.`);
  }

  return { name, color: themes[name] };
};
