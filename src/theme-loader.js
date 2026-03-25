import { loadImage } from "./utils.js";

export async function loadThemesIndex() {
  const response = await fetch("./themes/index.json");
  if (!response.ok) {
    throw new Error("themes/index.json 파일을 불러오지 못했습니다.");
  }

  const payload = await response.json();
  return payload.themes ?? [];
}

export async function loadTheme(themePath) {
  const response = await fetch(themePath);
  if (!response.ok) {
    throw new Error(`테마 파일을 불러오지 못했습니다: ${themePath}`);
  }

  const theme = await response.json();
  theme.__basePath = themePath.slice(0, themePath.lastIndexOf("/") + 1);
  validateTheme(theme);
  return theme;
}

export async function buildThemeMaps(theme) {
  const levels = [...theme.levels].sort((a, b) => a.level - b.level);
  await Promise.all(
    levels.map(async (entry) => {
      if (!entry.asset) {
        return;
      }

      const themeBaseUrl = new URL(theme.__basePath, window.location.href);
      entry.assetUrl = new URL(entry.asset, themeBaseUrl).toString();
      entry.image = await loadImage(entry.assetUrl);
    }),
  );

  return {
    ...theme,
    levels,
    byLevel: new Map(levels.map((entry) => [entry.level, entry])),
    dropPool: theme.dropPool?.length ? theme.dropPool : levels.slice(0, 4).map((entry) => entry.level),
  };
}

function validateTheme(theme) {
  if (!Array.isArray(theme.levels) || theme.levels.length === 0) {
    throw new Error("theme.levels 배열이 필요합니다.");
  }

  const orderedLevels = [...theme.levels].sort((a, b) => a.level - b.level);
  orderedLevels.forEach((entry, index) => {
    const expectedLevel = index + 1;
    if (entry.level !== expectedLevel) {
      throw new Error(`level 값은 1부터 순서대로 있어야 합니다. 문제 level: ${entry.level}`);
    }

    if (typeof entry.radius !== "number" || entry.radius <= 0) {
      throw new Error(`level ${entry.level}의 radius 값이 올바르지 않습니다.`);
    }
  });
}
