const PROGRESS_KEY = 'hot100_progress_v1';
const LEGACY_DRAFTS_KEY = 'hot100_drafts_v1';
const DRAFT_PREFIX = 'hot100_draft_v2:';
const MISTAKES_KEY = 'hot100_mistakes_v1';
const LEARNING_KEY = 'hot100_learning_v2';
const LANG_KEY = 'hot100_lang_v1';
const THEME_KEY = 'hot100_theme_v1';
const LIST_VIEW_KEY = 'hot100_list_view_v1';
const COLLAPSED_GROUPS_KEY = 'hot100_collapsed_groups_v1';
const EDITOR_HEIGHT_KEY = 'hot100_editor_height_v1';
const CUSTOM_INPUTS_KEY = 'hot100_custom_v1';
const LIST_FILTERS_KEY = 'hot100_list_filters_v1';
const ONBOARDING_DISMISSED_KEY = 'hot100_onboarding_dismissed_v1';
const ASSISTANT_KEY = 'hot100_assistant_v1';
const NAMESPACE = 'hot100_';

const DEFAULT_LIST_VIEW = 'plan';
const LIST_VIEWS = ['plan', 'diff', 'flat', 'tags', 'codetop'];
export const DEFAULT_EDITOR_HEIGHT = 400;
const MIN_EDITOR_HEIGHT = 200;
const MAX_EDITOR_HEIGHT = 1200;

export const BACKUP_VERSION = 2;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
export const MAX_DRAFT_BYTES = 1024 * 1024;
export const MAX_CUSTOM_INPUT_BYTES = 64 * 1024;
export const MAX_CUSTOM_INPUTS = 120;

const LIST_FILTER_FIELDS = ['q', 'diff', 'tag', 'status'];

export {
  PROGRESS_KEY,
  LEGACY_DRAFTS_KEY,
  DRAFT_PREFIX,
  MISTAKES_KEY,
  LEARNING_KEY,
  LANG_KEY,
  THEME_KEY,
  LIST_VIEW_KEY,
  COLLAPSED_GROUPS_KEY,
  EDITOR_HEIGHT_KEY,
  CUSTOM_INPUTS_KEY,
  LIST_FILTERS_KEY,
  ONBOARDING_DISMISSED_KEY,
  ASSISTANT_KEY,
  NAMESPACE,
  DEFAULT_LIST_VIEW,
  LIST_VIEWS,
  MIN_EDITOR_HEIGHT,
  MAX_EDITOR_HEIGHT,
  LIST_FILTER_FIELDS,
};
