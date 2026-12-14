import { boot } from 'quasar/wrappers'
import {
  matMenu, matKeyboardArrowUp, matMic, matAddLink, matPayments, matIosShare,
  matEmojiFoodBeverage, matClose, matPayment, matNotes, matSearch, matNightsStay,
  matWbSunny, matFullscreen, matFullscreenExit, matHome, matFace, matBuild, matWork,
  matAssignment, matSchool, matBlurOn, matContactPhone, matStars, matLink,
  matOpenInNew, matTrendingUp, matSavings, matSpeed, matRocketLaunch, matGroups,
  matSmartToy, matCode, matViewList, matDonutLarge, matEmojiEvents, matWorkspacePremium,
  matVerified, matPublic, matPhoneAndroid, matSecurity, matMilitaryTech, matInsights, matPrint, matUnfoldMore, matUnfoldLess, matPlace, matEvent, matStar, matBolt, matTimeline, matHandshake, matTune, matAccountTree, matBugReport, matDesignServices, matAutoGraph, matCloud, matPsychology, matHub, matRateReview, matTimer, matSupervisorAccount, matDevices, matDns
} from '@quasar/extras/material-icons'

// Icons are referenced by their Material Icons ligature name across the templates
// (e.g. icon="menu"). Mapping them to SVG paths means only these icons are bundled,
// instead of downloading the whole Material Icons webfont.
const icons = {
  menu: matMenu,
  keyboard_arrow_up: matKeyboardArrowUp,
  mic: matMic,
  add_link: matAddLink,
  payments: matPayments,
  ios_share: matIosShare,
  emoji_food_beverage: matEmojiFoodBeverage,
  close: matClose,
  payment: matPayment,
  notes: matNotes,
  search: matSearch,
  nights_stay: matNightsStay,
  wb_sunny: matWbSunny,
  fullscreen: matFullscreen,
  fullscreen_exit: matFullscreenExit,
  home: matHome,
  face: matFace,
  build: matBuild,
  work: matWork,
  assignment: matAssignment,
  school: matSchool,
  blur_on: matBlurOn,
  contact_phone: matContactPhone,
  stars: matStars,
  link: matLink,
  open_in_new: matOpenInNew,
  trending_up: matTrendingUp,
  savings: matSavings,
  speed: matSpeed,
  rocket_launch: matRocketLaunch,
  groups: matGroups,
  smart_toy: matSmartToy,
  code: matCode,
  view_list: matViewList,
  donut_large: matDonutLarge,
  emoji_events: matEmojiEvents,
  workspace_premium: matWorkspacePremium,
  verified: matVerified,
  public: matPublic,
  phone_android: matPhoneAndroid,
  security: matSecurity,
  military_tech: matMilitaryTech,
  insights: matInsights,
  print: matPrint,
  unfold_more: matUnfoldMore,
  unfold_less: matUnfoldLess,
  place: matPlace,
  event: matEvent,
  star: matStar,
  bolt: matBolt,
  timeline: matTimeline,
  handshake: matHandshake,
  tune: matTune,
  account_tree: matAccountTree,
  bug_report: matBugReport,
  design_services: matDesignServices,
  auto_graph: matAutoGraph,
  cloud: matCloud,
  psychology: matPsychology,
  hub: matHub,
  rate_review: matRateReview,
  timer: matTimer,
  supervisor_account: matSupervisorAccount,
  devices: matDevices,
  dns: matDns
}

export default boot(({ app }) => {
  app.config.globalProperties.$q.iconMapFn = (name) => {
    const svg = icons[name]
    return svg !== undefined ? { icon: svg } : undefined
  }
})
