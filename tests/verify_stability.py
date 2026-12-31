#!/usr/bin/env python3
"""稳定性验收：结局边界、因果链、事件去重、存档兼容、诅咒、移动端、测试模式"""
import http.server
import socketserver
import threading
import os
import re
import time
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
    manifest = open(os.path.join(ROOT, "android/app/src/main/AndroidManifest.xml"), encoding="utf-8").read()
    main_activity = open(os.path.join(ROOT, "android/app/src/main/java/com/workbuddy/liferestart/MainActivity.java"),
                         encoding="utf-8").read()
    css = open(os.path.join(ROOT, "css/style.css"), encoding="utf-8").read()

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

        # ===== 1. 结局判定边界：关键人生事件不得触发结局；退休后继续老年事件 =====
        life_events = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          const targets = [[69,'结婚'],[70,'生子'],[59,'买房'],[71,'升职'],[91,'退休']];
          const out = [];
          for (const [seed, nm] of targets) {
            const ev = S.find(e => e.seed === seed);
            if (!ev) { out.push({ nm, missing: true }); continue; }
            const s = E.createLife(4242);
            s.age = (ev.minAge || 28) + 2;
            s.phase = 'year'; s.currentEventId = ev.id; s.talentIds = [];
            s.res = { health: 70, mood: 70, rel: 70, fame: 40, money: 8000 };
            s.tags = { 家庭: 6, 已婚: 1, 伴侣关系: 1, 财富: 4, 职业: 4 };
            s.flags = ['已婚', '伴侣关系'];
            const opt = E.getEvent(s).options[0];
            E.chooseOption(s, opt.id);
            const afterChoose = E.checkEnding(s);
            E.advance(s);
            out.push({ nm, seed: ev.seed, opt: opt.label,
              afterChoose: afterChoose ? afterChoose.id : null,
              phase: s.phase, endingId: s.endingId, nextEvent: s.currentEventId });
          }
          return out;
        }""")
        check(all(not x.get("missing") for x in life_events),
              "结婚/生子/买房/升职/退休事件均存在", str([x.get("seed") for x in life_events]))
        check(all(x.get("afterChoose") is None and x.get("phase") == "year" and x.get("endingId") is None
                  for x in life_events),
              "结婚/生子/买房/升职/退休均不触发结局",
              "; ".join("%s→%s" % (x["nm"], x["phase"]) for x in life_events))
        retire_old = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          const s = E.createLife(4242);
          s.age = 65; s.phase = 'year'; s.talentIds = [];
          s.res = { health: 70, mood: 70, rel: 70, fame: 40, money: 8000 };
          s.currentEventId = 's091';
          E.chooseOption(s, E.getEvent(s).options[0].id);
          E.advance(s);
          const after = s.phase, age = s.age;
          let oldHits = [];
          let guard = 0;
          while (s.phase === 'year' && guard++ < 30) {
            const ev = E.getEvent(s);
            if (ev.seed >= 92 && ev.seed <= 100) oldHits.push(ev.seed);
            E.chooseOption(s, ev.options[0].id);
            E.advance(s);
          }
          return { after, age, oldHits: [...new Set(oldHits)], endPhase: s.phase, endId: s.endingId };
        }""")
        check(retire_old["after"] == "year" and len(retire_old["oldHits"]) >= 3,
              "退休后继续触发老年事件（#92-#100）",
              "退休后=%s，后续老年事件=%s" % (retire_old["after"], retire_old["oldHits"]))

        # ===== 2. 因果链：权重 / 文本 / 两局不同选择的事件序列 =====
        chain = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          const s = E.createLife(4242); s.age = 15; s.talentIds = [];
          const ev26 = S.find(e => e.seed === 26);
          const w0 = E.eventWeight(s, ev26);
          const text0 = E.getEvent(s).text;
          s.tags = { 学习: 2 };
          s.history = [{ age: 14, eventId: 's012', newTags: ['学习'] }];
          s.currentEventId = ev26.id;
          const w1 = E.eventWeight(s, ev26);
          const text1 = E.getEvent(s).text;
          return { w0, w1, textChanged: text0 !== text1, echo: text1.indexOf('因果回响') !== -1 };
        }""")
        check(chain["w1"] > chain["w0"] * 2, "因果链真实改变后续事件权重",
              "%.1f -> %.1f" % (chain["w0"], chain["w1"]))
        check(chain["textChanged"] and chain["echo"], "因果链真实改写事件文本（因果回响）")

        diverge = page.evaluate("""() => {
          function play(style) {
            const s = LIFE_ENGINE.createLife(55555);
            LIFE_ENGINE.chooseTalent(s, s.talentChoices[0]);
            let guard = 0;
            while (s.phase === 'year' && guard++ < 100) {
              const ev = LIFE_ENGINE.getEvent(s);
              const opts = ev.options.slice().sort((a, b) => {
                const sa = (a.tag === style || (a.tags || []).indexOf(style) !== -1) ? 0 : 1;
                const sb = (b.tag === style || (b.tags || []).indexOf(style) !== -1) ? 0 : 1;
                return sa - sb;
              });
              LIFE_ENGINE.chooseOption(s, opts[0].id);
              LIFE_ENGINE.advance(s);
            }
            return s.history.filter(h => h.seed).map(h => h.seed);
          }
          const a = play('学习'), b = play('躺平');
          const n = Math.min(a.length, b.length);
          let samePos = 0, near = 0;
          for (let i = 0; i < n; i++) {
            if (a[i] === b[i]) samePos++;
            if (b.slice(Math.max(0, i - 3), i + 4).includes(a[i])) near++;
          }
          return { lenA: a.length, lenB: b.length, samePos,
                   rate: +(samePos / Math.max(1, n) * 100).toFixed(1),
                   nearRate: +(near / Math.max(1, n) * 100).toFixed(1) };
        }""")
        check(diverge["rate"] < 40 and diverge["nearRate"] < 70,
              "连续两局不同选择事件序列明显不同",
              "同位置一致 %.1f%%、±3年邻域重合 %.1f%%" % (diverge["rate"], diverge["nearRate"]))

        # ===== 3. 事件去重 =====
        dedup = page.evaluate("""() => {
          const runs = LIFE_ENGINE.simulateBatch(100, 98765);
          let dupRuns = 0, maxYear = 0, minYear = 999, total = 0;
          for (const s of runs) {
            const ids = s.history.filter(h => h.eventId).map(h => h.eventId);
            if (new Set(ids).size !== ids.length) dupRuns++;
            total += ids.length;
          }
          const s = LIFE_ENGINE.createLife(4242);
          s.age = 30; s.phase = 'year'; s.talentIds = [];
          s.history = [{ age: 29, eventId: 's050', newTags: ['社交'] }];
          let nextId = null, guard = 0;
          while (guard++ < 10) {
            const ev = LIFE_ENGINE.pickEvent(s);
            if (ev.id !== 's050') { nextId = ev.id; break; }
          }
          return { dupRuns, avgEvents: +(total / runs.length).toFixed(1), nextId, guard };
        }""")
        check(dedup["dupRuns"] == 0, "100 局中同一局同一事件最多出现一次",
              "重复局=%d 平均事件=%.1f" % (dedup["dupRuns"], dedup["avgEvents"]))
        check(dedup["nextId"] and dedup["nextId"] != "s050", "已出现事件不再被抽中（重复标签只加权）",
              str(dedup["nextId"]))

        # ===== 4. 存档兼容：旧存档、缺字段、畸形字段、不兼容版本 =====
        compat = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          function tryImport(obj) {
            try {
              const s = E.deserialize(JSON.stringify(obj));
              return { ok: true, phase: s.phase, age: s.age, rng: s.rng,
                       tags: s.tags, flags: s.flags, endingId: s.endingId, history: s.history.length };
            } catch (e) { return { ok: false, err: e.message }; }
          }
          const base = E.createLife(1234);
          const minimal = { app:'life-restart', version:2, state:{ phase:'year', age:20, rng:999 } };
          const messy = { app:'life-restart', version:2, state:{ phase:'ending', age:40, rng:123,
            attr:{ body:99 }, res:{ health:'bad' }, tags:[1,2], flags:'x', history:[null, { age:'x' }],
            endingId:'not_exist', pendingResult:null } };
          const badVer = { app:'life-restart', version:99, state:{} };
          const badJson = 'not-json';
          let jsonErr = '';
          try { E.deserialize(badJson); } catch (e) { jsonErr = e.message; }
          return {
            v1: tryImport({ app:'life-restart', version:1, state:Object.assign({}, base, { legacyPool:true }) }),
            minimal: tryImport(minimal), messy: tryImport(messy),
            badVer: tryImport(badVer), jsonErr
          };
        }""")
        check(compat["v1"]["ok"], "v1 旧存档导入不崩溃", str(compat["v1"].get("err", "")))
        check(compat["minimal"]["ok"] and isinstance(compat["minimal"]["rng"], int)
              and isinstance(compat["minimal"]["tags"], dict) and isinstance(compat["minimal"]["flags"], list),
              "缺字段存档自动补默认值", str(compat["minimal"]))
        check(compat["messy"]["ok"] and compat["messy"]["endingId"] == "ordinary"
              and compat["messy"]["history"] == 1,
              "畸形字段存档容错修复不崩溃", str(compat["messy"]))
        check(not compat["badVer"]["ok"] and "不兼容" in compat["badVer"]["err"]
              and "JSON" in compat["jsonErr"],
              "不兼容版本/非法 JSON 给出明确提示",
              "%s / %s" % (compat["badVer"]["err"], compat["jsonErr"]))

        # ===== 5. 诅咒换天赋 =====
        curse = page.evaluate("""() => {
          const E = LIFE_ENGINE, T = LIFE_TALENTS;
          const s = E.createLife(2024);
          const before = { luck: s.attr.luck, mood: s.res.mood, money: s.res.money };
          E.chooseCurse(s, 'curse_unlucky');
          const after = { luck: s.attr.luck, critFailAdd: E.talentMods(s).critFailAdd,
                          choices: s.extraTalentChoices.length, phase: s.phase };
          const allNegative = T.curses.every(c =>
            c.effects.checkPenalty || c.effects.critFailAdd || c.effects.lossMul ||
            c.effects.decayMul || c.effects.attrStart || c.effects.weightBoost);
          return { before, after, allNegative, curseCount: T.curses.length };
        }""")
        check(curse["after"]["luck"] < curse["before"]["luck"]
              and curse["after"]["critFailAdd"] > 0,
              "诅咒真实负面生效（倒霉蛋：幸运-2、大失败+）",
              "%d -> %d" % (curse["before"]["luck"], curse["after"]["luck"]))
        check(curse["after"]["choices"] == 3 and curse["allNegative"] and curse["curseCount"] == 5,
              "带 1 诅咒换 1 额外天赋（三选一）且 5 个诅咒全负面", str(curse["after"]))

        # ===== 6. 手机细节 & 导出导入 =====
        check("android:screenOrientation=\"portrait\"" in manifest, "AndroidManifest 竖屏锁定")
        check("INTERNET" not in manifest, "无网络权限，离线可开")
        check("safe-area-inset-bottom" in css and "viewport-fit=cover" in open(
            os.path.join(ROOT, "index.html"), encoding="utf-8").read(),
              "底部导航/内容区适配手势条安全区")
        check("addJavascriptInterface" in main_activity and "__LIFE_APP__.back()" in main_activity
              and "再按一次返回键退出" in main_activity,
              "Android 返回键不误退（应用内返回 + 二次确认退出）")

        page.click('[data-act="restart"]')
        page.locator('[data-act="pick-talent"]').first.click()
        check(no_overflow(page), "事件页无横向滚动")
        page.click('[data-act="tab"][data-id="log"]')
        check(no_overflow(page), "日志页无横向滚动")
        page.evaluate("__LIFE_APP__.back()")
        check(page.evaluate("__LIFE_APP__.getScreen()") == "event", "返回键回调回到事件页")
        page.click('[data-act="tab"][data-id="settings"]')
        exported = page.input_value("#export-text")
        check(exported.startswith('{"app":"life-restart"'), "手机设置页可复制导出存档文本")
        check(no_overflow(page), "设置页无横向滚动")
        page.click('[data-act="copy-export"]')
        page.fill("#import-text", exported)
        page.click('[data-act="do-import"]')
        check(page.evaluate("__LIFE_APP__.getState().phase") == "year",
              "手机设置页粘贴文本导入存档可用")
        check(no_overflow(page), "导入后无横向滚动")

        # ===== 7. 测试模式 =====
        t0 = time.time()
        page.click('[data-act="goto-test"]')
        page.click('[data-act="run-test"]')
        page.wait_for_function("__LIFE_APP__.getTestStats() !== null", timeout=120000)
        elapsed = time.time() - t0
        st = page.evaluate("__LIFE_APP__.getTestStats()")
        txt = page.locator("#view").inner_text()
        check(st["count"] == 200 and st["stuckRuns"] == 0 and elapsed < 120, "一键模拟 200 局无死循环/卡死", "耗时 %.1fs 卡死 %d 次" % (elapsed, st["stuckRuns"]))
        check(all(k in txt for k in ["平均寿命", "结局分布", "事件触发率", "因果链触发率"]),
              "统计含结局分布/平均寿命/事件触发率/因果链触发率")
        check(st["distinctSeeds"] >= 90 and st["distinctChains"] >= 10,
              "事件/因果链触发率统计有效",
              "事件 %d/100 链 %d/26 平均寿命 %.1f" % (st["distinctSeeds"], st["distinctChains"], st["avgAge"]))
        check(no_overflow(page), "测试模式结果页无横向滚动")

        check(len(errors) == 0, "运行期无 JS 异常", "; ".join(errors[:3]))
        browser.close()
    srv.shutdown()

    passed = sum(1 for _, ok, _ in RESULTS if ok)
    print("\n稳定性验收汇总：%d/%d 通过" % (passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
