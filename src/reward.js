/* 小猫出巷 · TapTap H5 激励视频。对局归属、剩余次数和实际加座由界面层核对。 */
(function (root) {
  'use strict';
  let current = null, ad = null, suspended = false;
  const status = reason => ({ok: reason === 'completed', reason});

  function mode() {
    if (suspended) return 'unavailable';
    if (typeof root.tap?.createRewardedVideoAd === 'function') return 'live';
    const loc = root.location || {};
    const local = loc.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(loc.hostname);
    return local && !root.tap ? 'preview' : 'unavailable';
  }

  function watch() {
    if (current) return Promise.resolve(status('busy'));
    const env = mode();
    // 本地试玩走独立的明示模拟界面。这个接口永远不会模拟观看成功。
    if (env !== 'live') return Promise.resolve(status(env));

    return new Promise(resolve => {
      const req = current = {stage:'setup'};
      const displaying = () => req.stage === 'opening' || req.stage === 'shown';
      const active = () => current === req;
      function finish(reason, ambiguous = false) {
        if (!active()) return;
        // TapTap 复用同一广告实例，关闭事件不含请求 ID。展示状态不明时禁止迟到回调串局。
        if (ambiguous) suspended = true;
        current = null;
        clearTimeout(req.timer);
        try { ad?.offClose?.(onClose); } catch (_) {}
        try { ad?.offError?.(onError); } catch (_) {}
        resolve(status(reason));
      }
      function onClose(result) {
        if (!active()) return;
        if (!displaying()) return finish('interrupted', true);
        finish(result?.isEnded === true ? 'completed' : 'cancelled');
      }
      function onError() {
        finish('error', req.stage === 'shown');
      }
      req.cancel = () => finish('interrupted', displaying());
      req.timer = setTimeout(() => finish('timeout', displaying()), 180000);

      async function play() {
        if (!ad) ad = root.tap.createRewardedVideoAd({orientation:'portrait'});
        if (typeof ad?.show !== 'function' || typeof ad.onClose !== 'function') {
          ad = null;
          return finish('unavailable');
        }
        ad.onClose(onClose);
        if (!active()) return;
        ad.onError?.(onError);
        if (!active()) return;
        req.stage = 'opening';
        try {
          await ad.show();
        } catch (_) {
          // 刚创建时素材可能还没到。只重载一次，换局后不再发起展示。
          if (!active()) return;
          if (typeof ad.load !== 'function') return finish('error');
          req.stage = 'loading';
          await ad.load();
          if (!active()) return;
          req.stage = 'opening';
          await ad.show();
        }
        if (active()) req.stage = 'shown';
      }
      play().catch(() => finish('error'));
    });
  }

  function cancel() { current?.cancel(); }
  // 播放视频时页面也可能临时不可见，仅在真正离开页面时中止等待。
  root.addEventListener?.('pagehide', cancel);
  root.SeatReward = Object.freeze({mode, watch, cancel});
})(window);
