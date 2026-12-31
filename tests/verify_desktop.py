#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""电脑版双栏 / 键盘 / 存档与手机兼容性专项验收"""
import http.server
import socketserver
import threading
from playwright.sync_api import sync_playwright

ROOT = '/workspace/life-restart'
results = []


def check(cond, name, detail=''):
    results.append((name, bool(cond), detail))
    print(('  PASS  ' if cond else '  FAIL  ') + name + ((' | ' + detail) if detail else ''))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, *a):
        pass


def start_server():
    srv = socketserver.TCPServer(('127.0.0.1', 0), Handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/index.html' % port


def main():
    srv, url = start_server()
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True,
                                    args=['--no-sandbox'])
        # ===== 电脑宽屏 =====
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url)
        page.wait_for_load_state('domcontentloaded')

        check(page.evaluate('window.LIFE_DESKTOP.isDesktop()') is True, '宽屏识别为电脑版')
        check(page.evaluate("document.body.classList.contains('is-desktop')"), 'body 启用电脑版样式')
        check(page.locator('.kbd-hint').is_visible(), '键盘快捷键提示可见')
        check(page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'),
              '电脑端无横向滚动')
        check(page.locator('#desk-side .card').count() >= 2, '开始页侧栏引导可见')

        # 点击开始新人生 -> 天赋页，用数字键 2 选天赋
        page.click('[data-act="restart"]')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'talent', '进入天赋三选一')
        check(page.locator('#desk-nav').is_visible(), '游戏中桌面顶部导航可见')
        page.keyboard.press('2')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'event', '数字键 2 选中第 2 个天赋并进入事件')

        # 双栏校验：左侧属性/因果标签/人生日志，右侧事件卡
        side = page.evaluate("""() => {
          const s = document.getElementById('desk-side');
          const v = document.getElementById('view');
          const sr = s.getBoundingClientRect(), vr = v.getBoundingClientRect();
          return {
            left: sr.left, right: sr.right, vLeft: vr.left,
            text: s.innerText,
            viewText: v.innerText,
            padding: getComputedStyle(v.querySelector('.card')).paddingLeft
          };
        }""")
        check(side['right'] <= side['vLeft'] + 1, '左侧栏在右侧事件区左边（双栏布局）',
              'side.right=%.0f view.left=%.0f' % (side['right'], side['vLeft']))
        for kw in ['六维属性', '当前资源', '因果标签', '人生日志']:
            check(kw in side['text'], '侧栏包含「%s」' % kw)
        check('年度主事件' in side['viewText'] and '选择一项' in side['viewText'],
              '右侧显示年度事件卡与选项')
        check(side['padding'] == '22px', '电脑端卡片间距适配宽屏', 'padding-left=' + side['padding'])
        check(page.locator('#view .desk-dup').first.is_hidden(), '电脑端主视图隐藏重复身份/资源卡')
        check(page.locator('#tabbar').is_hidden(), '电脑端隐藏手机底部导航')

        # 顶部桌面导航切换日志/属性/设置并返回
        page.click('#desk-nav [data-act="tab"][data-id="log"]')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'log', '桌面导航可打开日志')
        page.keyboard.press('Escape')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'event', 'Esc 从日志返回事件页')
        page.click('#desk-nav [data-act="tab"][data-id="stats"]')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'stats', '桌面导航可打开属性页')
        page.keyboard.press('Escape')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'event', 'Esc 从属性页返回事件页')

        # 数字键选择事件选项 + Enter/Space 继续
        before_age = page.evaluate('__LIFE_APP__.getState().age')
        page.keyboard.press('1')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'result', '数字键 1 选择年度选项并结算')
        check(page.locator('#desk-side').inner_text().find('人生日志') != -1, '结算后侧栏日志同步更新')
        page.keyboard.press('Enter')
        check(page.evaluate('__LIFE_APP__.getState().age') == before_age + 1, 'Enter 确认进入下一年')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'event', '进入下一年事件页')
        page.keyboard.press('3')
        check(page.evaluate("__LIFE_APP__.getScreen()") == 'result', '数字键 3 选择第 3 个选项')
        page.keyboard.press('Space')
        check(page.evaluate('__LIFE_APP__.getState().age') == before_age + 2, 'Space 继续下一年')

        # 存档刷新保留 + 导出导入通用
        snap = page.evaluate("() => ({age:__LIFE_APP__.getState().age, hist:__LIFE_APP__.getState().history.length})")
        page.reload()
        check(page.evaluate('__LIFE_APP__.getState().age') == snap['age']
              and page.evaluate('__LIFE_APP__.getState().history.length') == snap['hist'],
              '桌面版刷新后 localStorage 存档保留')
        page.click('#desk-nav [data-act="tab"][data-id="settings"]')
        exported = page.input_value('#export-text')
        check(exported.startswith('{') and 'version' in exported, '桌面版导出存档 JSON 正常')
        page.click('[data-act="ask-clear"]')
        page.click('[data-act="ask-clear"]')
        check(page.evaluate('__LIFE_APP__.getState()') is None, '清空存档成功')
        page.click('[data-act="goto-import"]')
        page.fill('#import-text', exported)
        page.click('[data-act="do-import"]')
        check(page.evaluate('__LIFE_APP__.getState().age') == snap['age'], '导入存档恢复进度')

        # 结婚不误结局 + 因果链在桌面引擎同样生效
        engine_check = page.evaluate("""() => {
          const E = window.LIFE_ENGINE, S = window.LIFE_SEED_EVENTS;
          const s = E.createLife(4242);
          s.age = 28; s.phase='year'; s.currentEventId='s069';
          s.tags={家庭:4,关系:3}; s.flags=[];
          s.res.mood=55; s.res.rel=48; s.res.health=70; s.res.money=2000; s.talentIds=[];
          E.chooseOption(s, 'a'); E.advance(s);
          const marriedOk = s.phase === 'year' && s.flags.indexOf('已婚') !== -1;
          const t26 = S.find(e => e.seed === 26);
          const s2 = E.createLife(98765); s2.age=15;
          const w0 = E.eventWeight(s2, t26);
          s2.tags={学习:2}; s2.history=[{age:14,eventId:'s012',newTags:['学习']}];
          const w1 = E.eventWeight(s2, t26);
          return { marriedOk, w0, w1 };
        }""")
        check(engine_check['marriedOk'], '结婚写入标签后仍进入下一年')
        check(engine_check['w1'] > engine_check['w0'], '因果标签真实改变后续事件权重',
              '%.1f -> %.1f' % (engine_check['w0'], engine_check['w1']))

        # 窗口缩小到手机宽度时自动回到单列
        page.set_viewport_size({'width': 390, 'height': 844})
        check(page.evaluate('window.LIFE_DESKTOP.isDesktop()') is False, '窄窗口自动切回手机版')
        check(page.locator('#desk-side').is_hidden(), '手机版侧栏隐藏')
        check(page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'),
              '手机版窗口无横向滚动')
        ctx.close()

        # ===== 原生手机视口回归 =====
        mctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        mp = mctx.new_page()
        mp.on('pageerror', lambda e: errors.append(str(e)))
        mp.goto(url)
        mp.click('[data-act="restart"]')
        mp.locator('[data-act="pick-talent"]').first.click()
        check(mp.locator('#tabbar').is_visible(), '手机版底部四 tab 正常')
        check(mp.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'),
              '手机版单列无横向滚动')
        mctx.close()
        browser.close()
    srv.shutdown()

    check(len(errors) == 0, '运行期无 JS 异常', '; '.join(errors[:3]))
    passed = sum(1 for _, ok, _ in results if ok)
    print('\n电脑版验收汇总：%d/%d 通过' % (passed, len(results)))
    return 0 if passed == len(results) else 1


if __name__ == '__main__':
    raise SystemExit(main())
