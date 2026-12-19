// Eleventy loads this file from src/_data as global data exposed to templates as `theme`.
module.exports = () => {
  const themes = {
    "forest-green": "#12372a",
    "royal-purple": "#7851a9"
  };
  const name = process.env.SITE_THEME ?? "forest-green";

  if (!Object.hasOwn(themes, name)) {
    throw new Error(`Unknown SITE_THEME "${name}". Choose forest-green or royal-purple.`);
  }

  return { name, color: themes[name] };
};
