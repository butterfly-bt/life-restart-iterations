#!/usr/bin/env python3
"""结婚后不得结束游戏 + 结局触发条件专项回归（Playwright 手机视口）"""
import http.server
import socketserver
import threading
import os
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS = []


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):
        pass


def check(cond, name, detail=""):
    RESULTS.append((name, bool(cond), detail))
    print(("  PASS  " if cond else "  FAIL  ") + name + ((" | " + detail) if detail else ""))


def no_overflow(page):
    return not page.evaluate("document.documentElement.scrollWidth > window.innerWidth")


def main():
    srv = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = "http://127.0.0.1:%d/index.html" % port

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/chromium", headless=True,
                                    args=["--no-sandbox", "--disable-dev-shm-usage"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True)
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)

        # 1. 全事件表扫描：无任何事件被误标为终止事件
        bad = page.evaluate("""() => {
          const bad = [];
          for (const e of LIFE_SEED_EVENTS) {
            if (e.endingId || e.endGame || e.phase || e.terminate) bad.push(e.seed);
            for (const o of e.options) {
              if (!o.success || !o.fail && o.check) bad.push(e.seed + ':opt');
              if (o.success && (o.success.endingId || o.success.endGame)) bad.push(e.seed + ':success');
              if (o.fail && (o.fail.endingId || o.fail.endGame)) bad.push(e.seed + ':fail');
            }
          }
          for (const e of LIFE_DATA.events) {
            if (e.endingId || e.endGame || e.phase || e.terminate) bad.push(e.id);
            for (const o of (e.options || [])) {
              if ((o.success && (o.success.endingId || o.success.endGame)) ||
                  (o.fail && (o.fail.endingId || o.fail.endGame))) bad.push(e.id + ':opt');
            }
          }
          return bad;
        }""")
        check(len(bad) == 0, "100 事件 + 旧事件池均无终止/结局标记", str(bad[:8]))

        # 2. 引擎级复现：结婚后不判结局，进入下一年
        engine_res = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242);
          s.age = 28; s.phase = 'year'; s.currentEventId = 's069';
          s.tags = { 家庭: 4, 关系: 3 }; s.flags = [];
          s.res.mood = 55; s.res.rel = 48; s.res.health = 70; s.res.money = 2000; s.talentIds = [];
          const r = E.chooseOption(s, 'a');
          const before = E.checkEnding({ age: s.age + 1, attr: s.attr, res: s.res,
            flags: s.flags, tags: s.tags, chainCompleted: s.chainCompleted });
          const next = E.advance(s);
          return {
            flags: s.flags, newTags: r.newTags, beforeEnding: before ? before.id : null,
            phase: s.phase, age: s.age, endingId: s.endingId,
            nextEventId: s.currentEventId, nextTitle: next ? next.title : null,
            nextOptions: next ? next.options.length : 0
          };
        }""")
        check(engine_res["beforeEnding"] is None, "结婚后 checkEnding 不再误判结局")
        check("已婚" in engine_res["flags"] and "伴侣关系" in engine_res["flags"],
              "结婚只写入已婚/伴侣关系状态", str(engine_res["flags"]))
        check("已婚" in engine_res["newTags"] and "伴侣关系" in engine_res["newTags"],
              "结婚写入已婚/伴侣关系因果标签", str(engine_res["newTags"]))
        check(engine_res["phase"] == "year" and engine_res["endingId"] is None,
              "结婚后仍为年度阶段、非结局", str(engine_res["phase"]))
        check(engine_res["age"] == 29 and engine_res["nextEventId"] is not None
              and 2 <= engine_res["nextOptions"] <= 3,
              "结婚后正常进入下一年并抽到新主事件",
              "%d 岁 #%s %s (%d 选项)" % (engine_res["age"], engine_res["nextEventId"],
                                    engine_res["nextTitle"], engine_res["nextOptions"]))

        # 3. 已婚状态真实影响后续事件权重
        w = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242); s.age = 30; s.talentIds = [];
          const ev = LIFE_SEED_EVENTS.find(e => e.seed === 70);
          const w0 = E.eventWeight(s, ev);
          s.flags = ['已婚', '伴侣关系']; s.tags['已婚'] = 1;
          const w1 = E.eventWeight(s, ev);
          return [w0, w1];
        }""")
        check(w[1] > w[0], "已婚状态提升家庭/生育事件权重", "%.1f -> %.1f" % (w[0], w[1]))

        # 4. 100 局模拟：结婚后能到达中年、老年事件；无非健康归零的提前结局
        sim = page.evaluate("""() => {
          const runs = LIFE_ENGINE.simulateBatch(100, 98765);
          const midOld = [70, 73, 74, 75, 76, 91, 96];
          const hit = {}; midOld.forEach(n => hit[n] = 0);
          let earlyEndings = 0, marriedRuns = 0, marriedMidOld = 0;
          for (const s of runs) {
            const seeds = new Set(s.history.filter(h => h.seed).map(h => h.seed));
            const married = (s.flags || []).indexOf('已婚') !== -1 || (s.tags['已婚'] || 0) > 0;
            if (married) {
              marriedRuns++;
              if (midOld.some(n => seeds.has(n))) marriedMidOld++;
            }
            midOld.forEach(n => { if (seeds.has(n)) hit[n]++; });
            if (s.endingId === 'burnout' && s.res.health > 0) earlyEndings++;
            if (s.phase === 'ending' && s.age <= LIFE_DATA.maxAge && s.endingId !== 'burnout') earlyEndings++;
          }
          return { hit, earlyEndings, marriedRuns, marriedMidOld,
                   avgAge: runs.reduce((a, s) => a + s.age, 0) / runs.length };
        }""")
        check(sim["earlyEndings"] == 0, "100 局中无任何非健康归零的提前结局",
              "异常=%d 平均寿命=%.1f" % (sim["earlyEndings"], sim["avgAge"]))
        check(all(sim["hit"][str(n)] > 0 for n in [70, 73, 74, 75, 76, 91, 96]),
              "生育/房贷/孩子教育/父母生病/中年危机/退休/遗嘱均可触发", str(sim["hit"]))
        check(sim["marriedRuns"] > 0 and sim["marriedMidOld"] > 0,
              "已婚玩家可继续进入中年与老年阶段",
              "已婚局=%d 其中到达中老年=%d" % (sim["marriedRuns"], sim["marriedMidOld"]))

        # 5. UI 真实点击：结婚 -> 结算 -> 下一年 -> 刷新存档 -> 再下一年
        page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242);
          s.age = 28; s.phase = 'year'; s.currentEventId = 's069';
          s.tags = { 家庭: 4, 关系: 3 }; s.flags = [];
          s.res.mood = 55; s.res.rel = 48; s.res.health = 70; s.res.money = 2000; s.talentIds = [];
          localStorage.setItem(E.SAVE_KEY, E.serialize(s));
          __LIFE_APP__.reload();
        }""")
        check(page.locator('[data-act="choose"]').count() == 3, "结婚事件正常展示 3 个选项")
        check(no_overflow(page), "结婚事件页无横向滚动")
        page.locator('[data-act="choose"]').first.click()
        check(page.evaluate("__LIFE_APP__.getScreen()") == "result", "选择结婚后进入结算页")
        check(no_overflow(page), "结婚结算页无横向滚动")
        check("进入下一年" in page.locator('[data-act="advance"]').inner_text(),
              "按钮显示「进入下一年」而非「查看人生结局」")
        page.click('[data-act="advance"]')
        check(page.evaluate("__LIFE_APP__.getScreen()") == "event", "点击后进入下一年事件页而非结局页")
        check(page.evaluate("__LIFE_APP__.getState().phase") == "year"
              and page.evaluate("__LIFE_APP__.getState().endingId") is None, "存档 phase 仍为 year")
        check(page.evaluate("__LIFE_APP__.getState().flags.indexOf('已婚') !== -1"),
              "刷新前已婚状态已写入存档")
        check(no_overflow(page), "下一年事件页无横向滚动")
        page.reload()
        check(page.evaluate("__LIFE_APP__.getState().phase") == "year"
              and page.evaluate("__LIFE_APP__.getState().flags.indexOf('已婚') !== -1"),
              "刷新后已婚存档保留且仍可继续")
        page.locator('[data-act="choose"]').first.click()
        page.click('[data-act="advance"]')
        check(page.evaluate("__LIFE_APP__.getState().phase") == "year"
              and page.evaluate("__LIFE_APP__.getState().age") == 30,
              "刷新后可继续选择并推进到下下一年")

        # 6. 健康归零 -> 结局；主动结束 -> 结局；寿命上限 -> 总结结局
        endings = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const dead = E.createLife(4242); dead.age = 40; dead.phase = 'year';
          dead.res.health = 0; dead.talentIds = [];
          const deadEnd = E.checkEnding(dead);
          const vol = E.createLife(4242); vol.age = 40; vol.phase = 'year'; vol.talentIds = [];
          const volEnd = E.requestEnd(vol);
          const old = E.createLife(4242); old.age = LIFE_DATA.maxAge + 1; old.phase = 'year'; old.talentIds = [];
          const oldEnd = E.checkEnding(old);
          return { dead: deadEnd ? deadEnd.id : null, vol: volEnd ? volEnd.id : null,
                   volPhase: vol.phase, old: oldEnd ? oldEnd.id : null,
                   endCheckAge: LIFE_DATA.endingCheckAge, maxAge: LIFE_DATA.maxAge };
        }""")
        check(endings["dead"] == "burnout", "健康归零触发折戟归途", str(endings["dead"]))
        check(endings["vol"] is not None and endings["volPhase"] == "ending",
              "玩家主动结束触发结局", str(endings["vol"]))
        check(endings["old"] is not None, "达到寿命上限触发总结结局", str(endings["old"]))
        check(endings["endCheckAge"] > endings["maxAge"], "总结结局判定晚于寿命上限", str(endings))

        # 7. 设置页主动结束按钮（二次确认）
        page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242); s.age = 35; s.phase = 'year'; s.talentIds = [];
          s.currentEventId = E.pickEvent(s).id;
          localStorage.setItem(E.SAVE_KEY, E.serialize(s));
          __LIFE_APP__.reload();
        }""")
        page.click('#btn-top-settings')
        check(page.locator('[data-act="ask-end"]').count() == 1, "设置页存在主动结束入口")
        check(no_overflow(page), "设置页无横向滚动")
        page.click('[data-act="ask-end"]')
        page.click('[data-act="ask-end"]')
        check(page.evaluate("__LIFE_APP__.getScreen()") == "ending", "二次确认后进入结局页")
        check(no_overflow(page), "结局页无横向滚动")

        check(len(errors) == 0, "运行期无 JS 异常", "; ".join(errors[:3]))
        browser.close()
    srv.shutdown()

    passed = sum(1 for _, ok, _ in RESULTS if ok)
    print("\n结婚与结局规则验收汇总：%d/%d 通过" % (passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
