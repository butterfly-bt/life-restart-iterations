/* 电脑版适配：宽屏双栏侧栏、顶部导航与键盘操作（不改动游戏引擎与存档结构） */
(function (global) {
  'use strict';

  var sideEl = document.getElementById('desk-side');
  var navEl = document.getElementById('desk-nav');
  var kbdEl = document.getElementById('kbd-hint');
  var D = global.LIFE_DATA || {};
  var CHAINS = global.LIFE_CHAINS || [];
  var lastCtx = null;

  function isDesktop() { return global.innerWidth >= 960; }

  function navHtml(screen, state) {
    var items = [
      { id: 'event', name: '事件', act: 'tab' },
      { id: 'stats', name: '属性', act: 'tab' },
      { id: 'log', name: '日志', act: 'tab' },
      { id: 'settings', name: '设置', act: 'tab' }
    ];
    if (state) {
      var active = screen;
      if (screen === 'result' || screen === 'ending') active = 'event';
      if (screen === 'testmode' || screen === 'curse' || screen === 'extra-talent' || screen === 'talent') active = screen;
      return items.map(function (it) {
        var cls = active === it.id ? ' active' : '';
        return '<button class="desk-nav-btn' + cls + '" data-act="' + it.act + '" data-id="' + it.id + '" type="button">' + it.name + '</button>';
      }).join('') +
      '<button class="desk-nav-btn' + (screen === 'testmode' ? ' active' : '') + '" data-act="goto-test" type="button">测试</button>';
    }
    return '';
  }

  function sideHtml(ctx) {
    var h = ctx.helpers;
    var state = ctx.state;
    if (!state) {
      return '<div class="card"><div class="kicker">电脑版</div>' +
        '<div class="small muted">开始新人生后，这里会同步显示六维属性、当前资源、因果标签与人生日志；右侧专注年度事件与选择。</div></div>' +
        '<div class="card"><div class="kicker">键盘操作</div><div class="small muted">' +
        '数字键 1 / 2 / 3 选择选项；Enter 确认；Space 继续下一年；Esc 返回上一页。</div></div>';
    }
    var out = h.identityCard() + h.resourceCard();
    out += '<div class="card"><div class="kicker">六维属性</div>' + h.attrGridHtml() + '</div>';
    out += '<div class="card"><div class="kicker">因果标签</div>' + h.tagWallHtml() +
      '<div class="divider"></div><div class="small muted">已完成跨年因果链：' +
      (state.chainCompleted || []).length + ' / ' + CHAINS.length + '</div>' +
      ((state.chainCompleted || []).length ? '<div class="desk-chain">' +
        (state.chainCompleted || []).map(function (id) {
          var ch = CHAINS.filter(function (c) { return c.id === id; })[0];
          return ch ? '<span class="chip chip-good">' + h.esc(ch.name) + '</span> ' : '';
        }).join('') + '</div>' : '') +
      '</div>';
    var recent = state.history.slice(-5).reverse();
    out += '<div class="card"><div class="kicker">人生日志 · 最近 ' + recent.length + ' 条 / 共 ' + state.history.length + ' 条</div>';
    if (!recent.length) {
      out += '<div class="small muted">尚未做出选择。</div>';
    } else {
      out += recent.map(function (e) {
        var shortText = String(e.text || '');
        if (shortText.length > 68) shortText = shortText.slice(0, 68) + '…';
        return '<div class="desk-log-item"><div class="desk-log-head">' + h.esc(e.age) + ' 岁 · ' +
          h.esc(e.eventTitle) + (e.seed ? ' (#' + e.seed + ')' : '') + '</div>' +
          '<div>→ ' + h.esc(e.optionLabel) +
          (e.tag ? ' <span class="chip chip-accent">' + h.esc(e.tag) + '</span>' : '') + '</div>' +
          '<div class="desk-log-body">' + h.esc(shortText) + '</div></div>';
      }).join('');
    }
    return out + '</div>';
  }

  function sync(ctx) {
    lastCtx = ctx;
    if (global.LIFE_XX_APP && global.LIFE_XX_APP.isActive()) {
      sideEl.innerHTML = '';
      navEl.innerHTML = '';
      kbdEl.hidden = true;
      document.body.classList.remove('is-desktop');
      return;
    }
    var desk = isDesktop();
    document.body.classList.toggle('is-desktop', desk);
    if (!desk) {
      sideEl.innerHTML = '';
      navEl.innerHTML = '';
      kbdEl.hidden = true;
      return;
    }
    kbdEl.hidden = false;
    navEl.innerHTML = navHtml(ctx.screen, ctx.state);
    sideEl.innerHTML = sideHtml(ctx);
  }

  function q(sel) { return document.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function clickFirst(sel) {
    var el = q(sel);
    if (el && !el.disabled) { el.click(); return true; }
    return false;
  }
  function inEditable(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || target.isContentEditable === true;
  }

  function onKey(e) {
    if (global.LIFE_XX_APP && global.LIFE_XX_APP.isActive()) return;
    if (!isDesktop() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (inEditable(e.target)) {
      if (e.key === 'Escape') { e.target.blur(); e.preventDefault(); }
      return;
    }
    var screen = lastCtx ? lastCtx.screen : 'home';
    var app = global.__LIFE_APP__;
    var key = e.key;

    if (key === '1' || key === '2' || key === '3') {
      var idx = parseInt(key, 10) - 1;
      var groups = [
        '#view [data-act="choose"]',
        '#view [data-act="pick-talent"]',
        '#view [data-act="pick-extra-talent"]',
        '#view [data-act="pick-curse"]'
      ];
      for (var i = 0; i < groups.length; i++) {
        var list = qa(groups[i]);
        if (list.length && list[idx] && !list[idx].disabled) {
          e.preventDefault();
          list[idx].click();
          return;
        }
      }
      return;
    }
    if (key === 'Enter') {
      // 二次确认按钮优先（如重开/清空/主动结束）
      if (clickFirst('#view .btn-danger')) { e.preventDefault(); return; }
      if (screen === 'result' && clickFirst('#view [data-act="advance"]')) { e.preventDefault(); return; }
      if (screen === 'home' && (clickFirst('#view [data-act="continue"]') || clickFirst('#view [data-act="restart"]'))) {
        e.preventDefault(); return;
      }
      if (screen === 'settings' && clickFirst('#view [data-act="do-import"]')) { e.preventDefault(); return; }
      if (screen === 'testmode' && clickFirst('#view [data-act="run-test"]')) { e.preventDefault(); return; }
      return;
    }
    if (key === ' ' || e.code === 'Space') {
      if (clickFirst('#view [data-act="advance"]')) { e.preventDefault(); return; }
      if (screen === 'home' && clickFirst('#view [data-act="continue"]')) { e.preventDefault(); return; }
      return;
    }
    if (key === 'Escape') {
      e.preventDefault();
      if (clickFirst('#view [data-act="back"]')) return;
      if (screen === 'stats' || screen === 'log' || screen === 'settings' || screen === 'testmode' ||
          screen === 'curse' || screen === 'extra-talent') {
        if (app) app.act('back');
      }
    }
  }

  document.addEventListener('keydown', onKey);
  global.addEventListener('resize', function () {
    if (lastCtx) sync(lastCtx);
  });

  global.LIFE_DESKTOP = { sync: sync, isDesktop: isDesktop };
})(window);
