import { AdMob, MaxAdContentRating, InterstitialAdPluginEvents } from '@capacitor-community/admob';

var cfg = window.SK_ADS_CONFIG || {};
var native = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
var EVERY = cfg.interstitialEvery || 2;
var FREE = cfg.freeLevels == null ? 2 : cfg.freeLevels;
var MIN_GAP = (cfg.minSecondsBetween || 150) * 1000;
var initPromise = null, interReady = false, finished = 0, lastInter = 0, pending = null;

function release() { var f = pending; pending = null; if (f) f(); }

function prepare() {
  if (!cfg.interstitialId) return;
  AdMob.prepareInterstitial({ adId: cfg.interstitialId, isTesting: !!cfg.testing, npa: true }).catch(function () { interReady = false; });
}

function init() {
  if (!native) return Promise.resolve(false);
  if (initPromise) return initPromise;
  initPromise = AdMob.initialize({
    initializeForTesting: !!cfg.testing,
    maxAdContentRating: MaxAdContentRating.General
  }).then(function () {
    AdMob.addListener(InterstitialAdPluginEvents.Loaded, function () { interReady = true; });
    AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, function () { interReady = false; });
    AdMob.addListener(InterstitialAdPluginEvents.Dismissed, function () { interReady = false; release(); prepare(); });
    AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, function () { interReady = false; release(); });
    prepare();
    return true;
  }).catch(function () { return false; });
  return initPromise;
}

window.SkAds = {
  /* Appelé quand une île est terminée (écran de victoire). */
  levelFinished: function () { finished++; },
  /* Pause plein écran seulement entre deux îles, espacée, jamais pendant le jeu. */
  maybeInterstitial: function (done) {
    var due = native && interReady && finished > FREE && finished % EVERY === 0 && Date.now() - lastInter > MIN_GAP;
    if (!due) { done(); return; }
    pending = done; lastInter = Date.now();
    AdMob.showInterstitial().catch(function () { release(); });
    setTimeout(release, 45000);
  }
};
init();
