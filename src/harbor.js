/* 小猫出巷 · 手动备份与按需启用的 TapTap 宿主功能。 */
(function (root) {
  'use strict';
  const SLOT = 'kitten_alley_full', LIMIT = 2 * 1024 * 1024;
  const cloudAvailable = () => typeof root.tap?.getCloudSaveManager === 'function' &&
    typeof root.tap?.getFileSystemManager === 'function' && !!root.tap?.env?.USER_DATA_PATH;
  const statisticsAvailable = () => typeof root.tap?.getTapDBDataAnalysisManager === 'function';

  // 沿用原版回调式桥接。异常信息可能含设备路径，界面只显示操作结果。
  function call(receiver, method, args, timeout = 15000) {
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (ok, value) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (ok && (value?.errno == null || Number(value.errno) === 0)) resolve(value);
        else reject(new Error('bridge'));
      };
      const timer = setTimeout(() => finish(false), timeout);
      try {
        const task = receiver[method]({...args, success: data => finish(true, data), fail: () => finish(false)});
        task?.catch?.(() => finish(false));
      } catch (_) { finish(false); }
    });
  }
  async function readSlot(manager) {
    const list = await call(manager, 'getArchiveList', {});
    if (!Array.isArray(list?.saves)) throw new Error('list');
    const slot = list.saves.find(s => s.name === SLOT);
    if (slot && (!slot.uuid || !slot.fileId)) throw new Error('slot');
    return slot ? {uuid:slot.uuid, fileId:slot.fileId} : null;
  }

  function create({d, S, sheet, overline, title, note, btn, item, cat, toast, home, configure}) {
    let incoming = null, remote = null, busy = false, lastUpload = 0;
    // 同意状态只保留在本次运行中，既不跟随备份导入，也不跨设备传播。
    let session = null;
    const pop = (head, body, eyebrow = '小猫出巷　·　进度管理') => {
      sheet('harbor', overline(eyebrow) + title(head) + body);
      return document.querySelector('.float-body.harbor');
    };
    const back = () => btn('返回存档管理','harbor-open','','under');
    const tally = save => Object.keys(save.levels).length;
    const summary = (save, label) => {
      const open = Object.values(save.shops).filter(n => n > 0).length;
      const round = save.run && (save.run.variant === 'daily' ? '每日谜题' :
        save.run.variant === 'endless' ? '无尽夜游' : '第 ' + save.run.level.number + ' 巷');
      return '<div class="harbor-summary"><strong>' + label + '</strong><b>点亮 ' + tally(save) +
        ' / 180 巷　·　开店 ' + open + ' 家</b><div class="harbor-values">' +
        item('coin') + save.coins + item('star') + save.stars + '<span>印章 ' + save.stamps + '</span></div>' +
        (round ? '<small>' + round + ' 进行中</small>' : '') + '</div>';
    };
    function open() {
      if (S.preview) { toast('试营业进度不会保存。'); return; }
      incoming = null;
      remote = null;
      const saved = S.save(d);
      pop('存档管理', '<div class="harbor-art">' + item('album') + cat(2) + '</div>' +
        summary(d, saved ? '本机进度' : '本次进度') +
        note(saved ? '这里会自动保存。换设备或清理浏览器前，记得导出一份存档。' :
          '当前无法写入本机，请在离开前导出存档。') +
        '<div class="harbor-actions">' + btn('导出存档','harbor-export') + btn('读取存档','harbor-read','','alt-action') + '</div>' +
        (cloudAvailable() ? btn(busy ? '云端同步中…' : '查看云端进度','harbor-cloud','','under',busy) :
          '<small class="caption">当前仅支持本机存档</small>') +
        (statisticsAvailable() ? '<div class="options harbor-options"><button data-act="harbor-stats" role="switch" aria-checked="' +
          !!session + '"><b>本次游玩统计</b><i></i></button></div><small class="caption">开启后只向 TapDB 发送模式、关卡号和胜负结果。</small>' : '') +
        btn('返回设置','settings','','under'));
    }

    function decode(text) {
      if (typeof text !== 'string' || !text.length || text.length > LIMIT) return null;
      try { return S.parseSave(text.replace(/^\uFEFF/, '').trim()); } catch (_) { return null; }
    }
    function download(text) {
      let uri, link;
      try {
        const file = new Blob([text], {type:'application/json;charset=utf-8'});
        uri = URL.createObjectURL(file);
        link = document.createElement('a');
        link.href = uri;
        link.download = '小猫出巷_' + tally(d) + '巷_' + Date.now() + '.json';
        link.hidden = true;
        document.body.appendChild(link);
        link.click();
      } catch (_) {
        toast('可复制下方文字，另存为备份。');
      } finally {
        link?.remove();
        if (uri) setTimeout(() => URL.revokeObjectURL(uri), 30000);
      }
    }
    function exportSave() {
      const text = S.exportSave(d);
      if (!text) { toast('暂时无法导出，请稍后再试。'); return; }
      const view = pop('备份已准备好', summary(d, '本机进度') +
        note('请在下载列表里查看 JSON 文件。若浏览器无法下载，也可以复制下方文字，完整保存。') +
        '<textarea aria-label="存档文字" class="harbor-text" readonly spellcheck="false"></textarea>' +
        btn('复制存档文字','harbor-copy') + back());
      view.querySelector('textarea').value = text;
      download(text);
    }
    async function copyText() {
      const field = document.querySelector('.harbor-text[readonly]');
      if (!field) return;
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      let ok = false;
      try {
        if (root.navigator.clipboard?.writeText) {
          await root.navigator.clipboard.writeText(field.value);
          ok = true;
        } else ok = document.execCommand('copy');
      } catch (_) {}
      if (field.isConnected) toast(ok ? '存档文字已复制。' : '已选中存档，请长按复制。');
    }
    function readSave() {
      const view = pop('读取存档', cat(0, 'solo') +
        note('选择《小猫出巷》的 JSON 存档，或粘贴之前保存的完整文字。确认前不会更改进度。') +
        btn('选择存档文件','harbor-file') +
        '<input type="file" hidden accept=".json,application/json,text/plain">' +
        '<textarea aria-label="粘贴存档文字" class="harbor-text" placeholder="也可以在这里粘贴存档" spellcheck="false"></textarea>' +
        btn('预览文字存档','harbor-paste','','alt-action') + back());
      const pick = view.querySelector('input');
      pick.addEventListener('change', async () => {
        const file = pick.files?.[0];
        pick.value = '';
        if (!file) return;
        if (file.size > LIMIT) { toast('请选择小于 2 MB 的存档。'); return; }
        try {
          const data = await file.text();
          if (view.isConnected) preview(decode(data), '文件存档');
        } catch (_) { if (view.isConnected) toast('无法读取文件，请换一份存档。'); }
      });
    }
    function preview(save, source) {
      if (!save) { toast('未能识别存档，请检查文件或文字是否完整。'); return; }
      incoming = save;
      pop('恢复这份进度？', summary(d, '当前进度') + summary(save, source) +
        note('恢复后，本机的进度和未完成的对局都会被替换。') +
        btn('确认恢复到本机','harbor-restore') + btn('保留当前进度','harbor-open','','alt-action') +
        btn('先下载本机备份','harbor-backup','','under'));
    }
    function restore() {
      if (!incoming) return;
      const save = incoming;
      incoming = null;
      remote = null;
      for (const key of Object.keys(d)) delete d[key];
      Object.assign(d, save);
      const saved = S.save(d);
      configure();
      home();
      toast(saved ? '已恢复存档，点亮了 ' + tally(d) + ' 条小巷。' :
        '进度已恢复，但本机无法保存。离开前请导出备份。', 3800);
    }

    async function cloud(upload) {
      if (busy) { toast('正在同步，请稍等。'); return; }
      if (!cloudAvailable() || (upload && !remote)) { open(); return; }
      if (upload && lastUpload && Date.now() - lastUpload < 61000) {
        toast('刚刚上传过，请稍后再试。'); return;
      }
      busy = true;
      const waiting = pop(upload ? '正在备份' : '正在读取', cat(2, 'solo') +
        note(upload ? '请稍候，正在把本机进度送到云端。' : '正在查找《小猫出巷》的云端进度。'));
      const known = remote;
      remote = null;
      try {
        const tap = root.tap, manager = tap.getCloudSaveManager(), fs = tap.getFileSystemManager();
        const slot = await readSlot(manager);
        if (!waiting.isConnected) return;
        const base = tap.env.USER_DATA_PATH + '/kitten_alley_';
        if (upload) {
          if (slot?.uuid !== known.slot?.uuid || slot?.fileId !== known.slot?.fileId) {
            pop('云端进度有变化', note('请重新读取，确认要保留哪份进度。') + back());
            return;
          }
          const text = S.exportSave(d);
          if (!decode(text)) throw new Error('save');
          const path = base + 'upload.json';
          await call(fs,'writeFile',{filePath:path, data:text, encoding:'utf8'});
          if (!waiting.isConnected) return;
          const args = {archiveMetaData:{name:SLOT, summary:'点亮 ' + tally(d) + ' 巷', playtime:0}, archiveFilePath:path};
          if (slot) args.archiveUUID = slot.uuid;
          lastUpload = Date.now();
          await call(manager, slot ? 'updateArchive' : 'createArchive', args);
          if (waiting.isConnected) pop('云端备份完成', summary(d, '已上传的进度') + back());
          return;
        }
        let save = null;
        if (slot) {
          const path = base + 'read.json';
          const file = await call(manager, 'getArchiveData', {archiveUUID:slot.uuid, archiveFileId:slot.fileId, targetFilePath:path});
          if (!waiting.isConnected) return;
          const result = await call(fs, 'readFile', {filePath:file?.filePath || path, encoding:'utf8'});
          if (!waiting.isConnected) return;
          save = decode(result?.data);
          if (!save) { pop('未能读取云端存档', note('云端存档格式不符，已保留两边的进度。') + back()); return; }
        }
        remote = {slot, save};
        pop('云端存档', summary(d, '本机进度') +
          (save ? summary(save, '云端进度') : note('云端还没有这款游戏的备份。')) +
          (save ? btn('恢复云端进度','harbor-cloud-restore') : '') +
          btn('备份到云端','harbor-upload','',save ? 'alt-action' : 'cta') + back());
      } catch (_) {
        if (waiting.isConnected) pop(upload ? '暂未确认上传结果' : '暂时无法读取云端',
          note('本机进度已保留。稍后请重新读取云端存档。') + back());
      } finally {
        busy = false;
        const link = document.querySelector('.harbor button[data-act="harbor-cloud"]');
        if (link?.disabled) { link.disabled = false; link.textContent = '查看云端进度'; }
      }
    }
    function confirmUpload() {
      if (!remote) return;
      pop(remote.slot ? '替换云端进度？' : '备份到云端？', summary(d,'本机进度') +
        (remote.slot ? summary(remote.save,'原云端进度') : '') +
        note(remote.slot ? '确认后，原来的云端存档将被这份本机进度覆盖。' :
          '将把本机游戏进度上传到当前 TapTap 账号的云存档。') +
        btn(remote.slot ? '确认替换云端存档' : '确认上传','harbor-confirm-upload') + back());
    }

    function disableStats(token) {
      if (session !== token) return;
      session = null;
      if (document.querySelector('.harbor-options')) {
        open();
        toast('统计暂不可用，已关闭。');
      }
    }
    function toggleStats() {
      if (session) { session = null; open(); return; }
      if (!statisticsAvailable()) return;
      const token = session = {};
      try {
        token.manager = root.tap.getTapDBDataAnalysisManager();
        if (typeof token.manager?.logEvent !== 'function') throw new Error('bridge');
        token.ready = call(token.manager, 'initialize', {channel:'taptap_h5',gameVersion:'3.1.0'}, 8000)
          .then(() => true, () => { disableStats(token); return false; });
        open();
      } catch (_) { disableStats(token); }
    }
    async function record(run) {
      const token = session;
      if (!token || S.preview || !statisticsAvailable() || !['lost','won'].includes(run?.status)) return;
      const level = run.level?.number;
      if (!Number.isInteger(level) || level < 1 || level > 180) return;
      const properties = {
        mode: ['daily','endless'].includes(run.variant) ? run.variant : 'campaign',
        level, result: run.status
      };
      if (!(await token.ready) || session !== token) return;
      try { await call(token.manager, 'logEvent', {eventName:'alley_result',properties}, 8000); }
      catch (_) { disableStats(token); }
    }

    function dispatch(action) {
      if (S.preview) return;
      switch (action) {
        case 'harbor-open': open(); break;
        case 'harbor-read': readSave(); break;
        case 'harbor-file': document.querySelector('.harbor input[type="file"]')?.click(); break;
        case 'harbor-paste': preview(decode(document.querySelector('.harbor-text')?.value), '文字存档'); break;
        case 'harbor-export': exportSave(); break;
        case 'harbor-copy': copyText(); break;
        case 'harbor-backup': download(S.exportSave(d)); break;
        case 'harbor-restore': restore(); break;
        case 'harbor-cloud': cloud(false); break;
        case 'harbor-cloud-restore': preview(remote?.save, '云端进度'); break;
        case 'harbor-upload': confirmUpload(); break;
        case 'harbor-confirm-upload': cloud(true); break;
        case 'harbor-stats': toggleStats(); break;
      }
    }
    return {open, dispatch, record};
  }
  root.Harbor = {create};
})(window);
