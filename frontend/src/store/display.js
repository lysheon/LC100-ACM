const SHOW_TAGS_KEY = 'hot100_show_tags_v1';

export function getShowTags() {
  try {
    return localStorage.getItem(SHOW_TAGS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setShowTags(show) {
  try {
    localStorage.setItem(SHOW_TAGS_KEY, show ? 'true' : 'false');
  } catch {
    // ignore
  }
}
