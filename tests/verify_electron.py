#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Electron 桌面壳真实运行时验证（通过 CDP 连接本地 Electron 实例）"""
import sys
from playwright.sync_api import sync_playwright

results = []


def check(cond, name, detail=''):
    results.append((name, bool(cond), detail))
    print(('  PASS  ' if cond else '  FAIL  ') + name + ((' | ' + detail) if detail else ''))


def main():
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.connect_over_cdp('http://127.0.0.1:9222')
        ctx = browser.contexts[0]
        page = ctx.pages[0]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.wait_for_function('window.__LIFE_APP__ && window.LIFE_DESKTOP', timeout=15000)
        page.set_viewport_size({'width': 1000, 'height': 900})

        check('app.liferestart.local' in page.url and page.url.startswith('life://'),
              '自定义离线协议加载成功', page.url)
        check(page.title() == '人生重启模拟器', '窗口标题为应用名', page.title())
        check(page.evaluate('window.LIFE_DESKTOP.isDesktop()'), 'Electron 内启用电脑双栏')
        check(page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'),
              'Electron 窗口无横向滚动')
        check(page.locator('.kbd-hint').is_visible(), 'Electron 快捷键提示可见')

        page.click('[data-act="restart"]')
        page.keyboard.press('1')
        check(page.evaluate('__LIFE_APP__.getScreen()') == 'event', '数字键 1 选定天赋进入事件')
        side = page.evaluate("""() => {
          const s=document.getElementById('desk-side'), v=document.getElementById('view');
          return { sRight:s.getBoundingClientRect().right, vLeft:v.getBoundingClientRect().left, text:s.innerText };
        }""")
        check(side['sRight'] <= side['vLeft'] + 1, 'Electron 双栏布局正常')
        for kw in ['六维属性', '因果标签', '人生日志']:
            check(kw in side['text'], 'Electron 侧栏包含「%s」' % kw)

        page.keyboard.press('2')
        check(page.evaluate('__LIFE_APP__.getScreen()') == 'result', '数字键 2 选择年度选项')
        page.keyboard.press('Space')
        check(page.evaluate('__LIFE_APP__.getState().age') == 2, 'Space 进入下一年')

        # localStorage 持久化验证
        check(page.evaluate('Object.keys(localStorage).length > 0'), 'localStorage 已写入存档')
        page.reload()
        page.wait_for_load_state('domcontentloaded')
        check(page.evaluate('__LIFE_APP__.getState() !== null'), 'Electron 重载后存档保留')
        check(page.evaluate('__LIFE_APP__.getState().age') == 2, '重载后年龄与进度一致')

        # 导出导入
        page.click('#desk-nav [data-act="tab"][data-id="settings"]')
        exported = page.input_value('#export-text')
        check('version' in exported, 'Electron 导出存档正常')
        page.click('[data-act="ask-clear"]')
        page.click('[data-act="ask-clear"]')
        page.click('[data-act="goto-import"]')
        page.fill('#import-text', exported)
        page.click('[data-act="do-import"]')
        check(page.evaluate('__LIFE_APP__.getState().age') == 2, 'Electron 导入存档恢复')

        browser.close()
    check(len(errors) == 0, 'Electron 运行期无 JS 异常', '; '.join(errors[:3]))
    passed = sum(1 for _, ok, _ in results if ok)
    print('\nElectron 运行时验收：%d/%d 通过' % (passed, len(results)))
    return 0 if passed == len(results) else 1


if __name__ == '__main__':
    raise SystemExit(main())
