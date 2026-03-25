export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function sample(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function buildPairKey(aId, bId) {
  return aId < bId ? `${aId}:${bId}` : `${bId}:${aId}`;
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`이미지를 불러오지 못했습니다: ${src}`));
    image.src = src;
  });
}
