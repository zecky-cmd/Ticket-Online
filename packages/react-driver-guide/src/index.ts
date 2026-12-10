export { useDriverGuide } from './hooks/useDriverGuide';
export { DEFAULT_GUIDE_OPTIONS, DEFAULT_WAIT_TIMEOUT_MS } from './config/defaults';
export {
  delay,
  findVisibleElement,
  isElementVisible,
  resolveVisibleTarget,
  waitForVisibleElement,
} from './utils/dom';
export type {
  GuideElementTarget,
  GuideOptions,
  GuidePopover,
  GuideStep,
  GuideTransitionContext,
  UseDriverGuideOptions,
  UseDriverGuideReturn,
} from './types/guide.types';
