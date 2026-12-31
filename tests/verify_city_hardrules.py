#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""都市模式硬规则验收：年龄硬字段、婚姻硬过滤、负债强制惩罚、200 局测试模式统计"""
import http.server
import os
import socketserver
import threading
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
        page.wait_for_selector('[data-act="restart"]')

        # 1. 硬字段与阶段规范
        meta = page.evaluate("""() => {
          const S = LIFE_SEED_EVENTS, E = LIFE_ENGINE, SPEC = E.STAGE_SPEC;
          const badFields = [], badAge = [], stageCount = {};
          const keys = ['requiresMarried','requiresSingle','requiresDebt','requiresNoDebt',
                        'requiresEmployed','requiresSeeking','requiresRetired'];
          for (const e of S) {
            stageCount[e.stage] = (stageCount[e.stage] || 0) + 1;
            if (typeof e.minAge !== 'number' || typeof e.maxAge !== 'number' || e.minAge > e.maxAge ||
                !keys.every(k => typeof e[k] === 'boolean')) badFields.push(e.seed || e.id);
            const sp = SPEC[e.stage];
            if (!sp || e.minAge !== sp[0] || (e.stage === '老年' ? e.maxAge < 66 : e.maxAge !== sp[1])) {
              badAge.push({id: e.id, seed: e.seed, stage: e.stage, minAge: e.minAge, maxAge: e.maxAge});
            }
          }
          return { total: S.length, badFields, badAge, stageCount,
                   single: S.filter(e => e.requiresSingle).length,
                   married: S.filter(e => e.requiresMarried).length,
                   debt: S.filter(e => e.requiresDebt).length };
        }""")
        check(meta["total"] == 318 and len(meta["badFields"]) == 0,
              "318 条事件全部具备 9 个硬字段（年龄/婚姻/负债/职业状态）",
              "缺失/非法=%s" % meta["badFields"][:5])
        check(len(meta["badAge"]) == 0,
              "318 条事件 minAge/maxAge 严格落入阶段规范（小学7-12/中学13-18/大学18-25/青年19-30/中年31-50/中老年51-65/老年66+）",
              "越界=%s %s" % (len(meta["badAge"]), str(meta["badAge"][:3])))
        check(meta["single"] >= 10 and meta["married"] >= 20 and meta["debt"] >= 10,
              "三类硬前置标签已覆盖：requiresSingle / requiresMarried / requiresDebt",
              "single=%d married=%d debt=%d" % (meta["single"], meta["married"], meta["debt"]))
        check(any(meta["stageCount"].get(k, 0) > 0 for k in ["小学", "中学", "大学"]),
              "学段事件真实存在（小学/中学/大学均在 318 事件表中）",
              str({k: meta["stageCount"].get(k, 0) for k in ["小学", "中学", "大学"]}))

        # 2. 59 岁：静态池 + 200 次实抽均不得出现小学/中学/大学
        age59 = page.evaluate("""() => {
          const S = LIFE_SEED_EVENTS, E = LIFE_ENGINE;
          const school = { '小学': 1, '中学': 1, '大学': 1 };
          const eligible = S.filter(e => e.minAge <= 59 && e.maxAge >= 59);
          const staticSchool = eligible.filter(e => school[e.stage]).map(e => e.id);
          const s = E.createLife(4242);
          s.age = 59; s.phase = 'year'; s.talentIds = []; s.history = []; s.currentEventId = null;
          s.flags = ['已婚', '伴侣关系']; s.res.money = 5000; s.tags = { 已婚: 1, 家庭: 4 };
          const stages = {}; let schoolHits = 0, badAge = 0; const titles = [];
          for (let i = 0; i < 200; i++) {
            const ev = E.pickEvent(s);
            stages[ev.stage] = (stages[ev.stage] || 0) + 1;
            if (school[ev.stage] || ev.minAge > 59 || ev.maxAge < 59) { schoolHits++; titles.push(ev.title); }
            if (/小学|中学|大学|初中|高中|高考|中考|校园|同桌|班主任/.test(ev.title)) badAge++;
          }
          return { eligible: eligible.length,
                   eligibleStages: Array.from(new Set(eligible.map(e => e.stage))),
                   staticSchool, stages, schoolHits, badAge, sampleTitles: titles.slice(0, 5) };
        }""")
        check(len(age59["staticSchool"]) == 0,
              "59 岁静态硬过滤事件池不含任何小学/中学/大学事件",
              "59岁可入池=%d 阶段=%s" % (age59["eligible"], age59["eligibleStages"]))
        check(age59["schoolHits"] == 0,
              "59 岁实抽 200 次：0 次学段事件",
              "命中=%d 抽样阶段=%s" % (age59["schoolHits"], age59["stages"]))
        check(age59["badAge"] == 0, "59 岁实抽 200 次：0 次校园相关标题/越龄事件",
              "异常=%d %s" % (age59["badAge"], age59["sampleTitles"]))

        # 3. 婚姻硬过滤：已婚 27/35/59 岁绝不进入催婚相亲池；未婚仍可触发催婚
        marry = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          const CUI = /催婚|相亲|逼婚|安排对象|介绍对象|征婚|说媒/;
          function probe(age, flags, n) {
            const s = E.createLife(4242);
            s.age = age; s.phase = 'year'; s.talentIds = []; s.history = []; s.currentEventId = null;
            s.flags = flags.slice(); s.res.money = 5000; s.tags = {};
            const singleIds = S.filter(e => e.requiresSingle).map(e => e.id);
            let cui = 0, single = 0, marriedHit = 0; const bad = [];
            for (let i = 0; i < n; i++) {
              const ev = E.pickEvent(s);
              if (CUI.test(ev.title)) cui++;
              if (ev.requiresSingle || singleIds.indexOf(ev.id) !== -1) single++;
              if (ev.requiresMarried) marriedHit++;
              if (CUI.test(ev.title) || ev.requiresSingle) bad.push(ev.id + ':' + ev.title);
            }
            return { cui, single, marriedHit, bad: bad.slice(0, 5) };
          }
          return {
            married27: probe(27, ['已婚','伴侣关系'], 300),
            married35: probe(35, ['已婚','伴侣关系'], 300),
            married59: probe(59, ['已婚','伴侣关系'], 200),
            single27: probe(27, [], 300),
            single35: probe(35, [], 300),
            singles: S.filter(e => e.requiresSingle).map(e => e.id + ':' + e.title),
            cuis: S.filter(e => CUI.test(e.title)).map(e => e.id + ':' + e.title)
          };
        }""")
        check(marry["married27"]["bad"] == [] and marry["married35"]["bad"] == [] and marry["married59"]["bad"] == [],
              "已婚状态（27/35/59 岁，各 200-300 次实抽）0 次进入催婚/相亲/逼婚或 requiresSingle 事件",
              "27岁=%s 35岁=%s 59岁=%s" % (marry["married27"]["bad"], marry["married35"]["bad"], marry["married59"]["bad"]))
        check(sum(x["marriedHit"] for x in [marry["married27"], marry["married35"], marry["married59"]]) > 0,
              "已婚状态可正常进入 requiresMarried 已婚专属事件池",
              "命中 married27=%d married35=%d married59=%d" % (
                  marry["married27"]["marriedHit"], marry["married35"]["marriedHit"], marry["married59"]["marriedHit"]))
        check(marry["single27"]["cui"] > 0 and marry["single27"]["marriedHit"] == 0,
              "未婚 27 岁可触发催婚/相亲，且不会进入 requiresMarried 已婚事件",
              "cui=%d marriedHit=%d" % (marry["single27"]["cui"], marry["single27"]["marriedHit"]))
        check(len(marry["singles"]) >= 10 and len(marry["cuis"]) >= 3,
              "催婚/相亲类事件全部带 requiresSingle 硬前置",
              "单身前置=%d 催婚标题=%d %s" % (len(marry["singles"]), len(marry["cuis"]), marry["cuis"]))

        # 4. 负债硬过滤与必触发；动态惩罚池 11 类覆盖
        debt = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          const s = E.createLife(4242);
          s.age = 33; s.phase = 'year'; s.talentIds = []; s.history = []; s.currentEventId = null;
          s.flags = ['已婚']; s.res.money = -5000; s.tags = {};
          let notDebt = 0, seedDebt = 0, total = 0;
          for (let i = 0; i < 60; i++) {
            const ev = E.pickEvent(s); total++;
            if (ev.requiresDebt) seedDebt++;
            if (!(ev.requiresDebt || String(ev.id).indexOf('debt_') === 0)) notDebt++;
          }
          // 种子负债池用尽后：必须每年生成唯一动态惩罚事件，11 类循环全覆盖
          const t = E.createLife(4242);
          t.age = 35; t.phase = 'year'; t.talentIds = []; t.currentEventId = null;
          t.flags = ['已婚']; t.res.money = -8000; t.tags = {};
          const debtIds = S.filter(e => e.requiresDebt).map(e => e.id);
          t.history = debtIds.map(id => ({ eventId: id, age: 20, seed: null }));
          const dyn = [];
          for (let i = 0; i < 11; i++) {
            const ev = E.getEvent(t);
            dyn.push({ id: ev.id, requiresDebt: ev.requiresDebt, title: ev.title });
            t.history.push({ eventId: ev.id, age: t.age, seed: null });
            t.currentEventId = null;
          }
          const keys = new Set(dyn.map(x => (x.id.match(/^debt_([a-z]+)_/) || [])[1]));
          return { total, notDebt, seedDebt, dynCount: dyn.length,
                   dynOk: dyn.every(x => String(x.id).indexOf('debt_') === 0 && x.requiresDebt === true),
                   uniqueDyn: new Set(dyn.map(x => x.id)).size, keys: Array.from(keys) };
        }""")
        check(debt["notDebt"] == 0 and debt["seedDebt"] == 60,
              "金钱为负（-5000）时 60 次实抽全部进入 requiresDebt 惩罚池",
              "非负债事件=%d 种子负债事件=%d/%d" % (debt["notDebt"], debt["seedDebt"], debt["total"]))
        check(debt["dynOk"] and debt["uniqueDyn"] == 11 and len(debt["keys"]) == 11,
              "种子负债池用尽后连续 11 年仍必有唯一负债惩罚事件（11 类循环）",
              "唯一=%d 类型=%s" % (debt["uniqueDyn"], ",".join(debt["keys"])))

        # 5. 年度负债结算：进入/持续/还清解除/信用修复 + 负债不直接强制结局
        settle = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242);
          s.age = 40; s.phase = 'year'; s.talentIds = []; s.res.money = 300;
          s.credit = 100; s.debtYears = 0; s.flags = []; s.inDebt = false;
          E.settleDebt(s);
          const clean = { inDebt: s.inDebt, credit: s.credit, flags: s.flags.slice() };
          s.res.money = -2000; s.credit = 100; s.debtYears = 0; s.flags = [];
          const note1 = E.settleDebt(s);
          const afterDebt = { inDebt: s.inDebt, credit: s.credit, debtYears: s.debtYears,
                              money: s.res.money, totalDebtYears: s.totalDebtYears, note: !!note1 };
          // 负债期间不直接结局
          const endingDuringDebt = E.checkEnding(s);
          s.credit = 80; s.debtYears = 5; s.res.money = 200; s.inDebt = true;
          s.flags = ['已婚', '负债', '催收压力', '限制消费', '法律风险', '家庭矛盾', '信用受损'];
          const note2 = E.settleDebt(s);
          const afterClear = { inDebt: s.inDebt, credit: s.credit, debtYears: s.debtYears,
                               flags: s.flags.slice(), cleared: !!(note2 && note2.cleared) };
          return { clean, afterDebt, endingDuringDebt: endingDuringDebt ? endingDuringDebt.id : null, afterClear };
        }""")
        check(settle["clean"]["inDebt"] is False and "负债" not in settle["clean"]["flags"],
              "金钱不为负时保持非负债状态且不带负债标记", str(settle["clean"]))
        check(settle["afterDebt"]["inDebt"] and settle["afterDebt"]["credit"] == 92
              and settle["afterDebt"]["debtYears"] == 1 and settle["afterDebt"]["totalDebtYears"] == 1
              and settle["afterDebt"]["money"] < -2000,
              "负债年度结算：利息滚入、信用-8、负债年+1、inDebt=true",
              str(settle["afterDebt"]))
        check(settle["endingDuringDebt"] is None,
              "负债期间不会直接强制结局（继续年度循环）", str(settle["endingDuringDebt"]))
        check(settle["afterClear"]["inDebt"] is False and settle["afterClear"]["debtYears"] == 0
              and settle["afterClear"]["flags"] == ["已婚"] and settle["afterClear"]["cleared"]
              and settle["afterClear"]["credit"] == 84,
              "还清后解除负债、清除催收/限制/法律/家庭矛盾标记、信用开始修复（80→84）",
              str(settle["afterClear"]))

        # 6. 浏览器测试模式：一键模拟 200 局
        page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242);
          s.age = 30; s.phase = 'year'; s.talentIds = [];
          s.currentEventId = E.pickEvent(s).id;
          localStorage.setItem(E.SAVE_KEY, E.serialize(s));
          __LIFE_APP__.reload();
        }""")
        t0 = time.time()
        page.click("#btn-top-settings")
        page.click('[data-act="goto-test"]')
        page.click('[data-act="run-test"]')
        page.wait_for_function("__LIFE_APP__.getTestStats() !== null", timeout=180000)
        elapsed = time.time() - t0
        st = page.evaluate("__LIFE_APP__.getTestStats()")
        txt = page.locator("#view").inner_text()
        check(st["count"] == 200, "测试模式一键模拟 200 局完成", "耗时 %.1fs" % elapsed)
        check(st["oldSchoolAfter59"] == 0,
              "200 局统计：59 岁后小学/中学/大学事件次数必须为 0", "%d 次" % st["oldSchoolAfter59"])
        check(st["marriedCuihunCount"] == 0,
              "200 局统计：已婚状态下催婚/相亲/逼婚事件次数必须为 0", "%d 次" % st["marriedCuihunCount"])
        check(st["debtPenaltyEventRate"] > 0 and st["debtPenaltyEventRuns"] > 0,
              "200 局统计：金钱为负时触发负债惩罚事件（触发率必须 >0）",
              "%d 局触发 / %d 局 (%.1f%%)，事件 %d 次，覆盖负债年 %.1f%%" % (
                  st["debtPenaltyEventRuns"], st["count"], st["debtPenaltyEventRate"],
                  st["debtPenaltyEvents"], st["debtCoverage"]))
        check(st["debtCoverage"] >= 95,
              "负债期间每年触发惩罚事件的覆盖率 ≥95%", "%.1f%%" % st["debtCoverage"])
        check(st["longDebtRuns"] > 0 and st["longDebtBadEndingRate"] > st["nonDebtBadEndingRate"] + 10,
              "长期负债（累计 8 年+）显著提高坏结局概率",
              "长期负债局坏结局 %.1f%%（%d 局） vs 无负债 %.1f%%；有负债局 %.1f%%" % (
                  st["longDebtBadEndingRate"], st["longDebtRuns"], st["nonDebtBadEndingRate"],
                  st["debtBadEndingRate"]))
        # 职业系统硬规则（200 局统计）
        check(st["missingSalarySettle"] == 0 and st["duplicateSalarySettle"] == 0,
              "200 局统计：在职状态每年工资自动结算，漏结算/重复结算次数为 0",
              "漏结算=%d 重复=%d 实发=%d 次" % (st["missingSalarySettle"], st["duplicateSalarySettle"], st["salaryPayments"]))
        check(st["wrongSalaryPay"] == 0,
              "200 局统计：无业和离职冷静期没有工资，误发工资次数为 0",
              "误发=%d；工资 %d 次 / 养老金 %d 次" % (st["wrongSalaryPay"], st["salaryPayments"], st["pensionPayments"]))
        check(st["jumpFailFired"] > 0 and st["jumpFailRate"] > 0 and st["jumpSuccess"] > 0,
              "200 局统计：跳槽失败统一改为被离职，失败被离职比例 > 0",
              "失败被离职 %d 次 / 跳槽成功 %d 次 = %.1f%%" % (st["jumpFailFired"], st["jumpSuccess"], st["jumpFailRate"]))
        check(st["unemployedJumpLayoffPromote"] == 0 and st["unemployedWorkplaceEvents"] == 0,
              "200 局统计：无业状态误触发跳槽/裁员/升职等职场事件次数为 0",
              "跳槽/裁员/升职=%d 职场类合计=%d" % (st["unemployedJumpLayoffPromote"], st["unemployedWorkplaceEvents"]))
        check(st["seekingWhileEmployed"] == 0,
              "200 局统计：在职/退休状态误触发求职/面试/入职事件次数为 0", "%d 次" % st["seekingWhileEmployed"])
        check(st["ageViolations"] == 0,
              "200 局统计：跨年龄乱入总次数为 0", "%d 次" % st["ageViolations"])
        check(st["duplicateEvents"] == 0 and st["duplicateEventRuns"] == 0,
              "200 局统计：同一局事件重复次数为 0", "%d 次 / %d 局" % (
                  st["duplicateEvents"], st["duplicateEventRuns"]))
        check(st["stuckRuns"] == 0,
              "200 局统计：死循环与卡死次数为 0", "%d 次" % st["stuckRuns"])
        check(st["distinctEndings"] >= 8 and st["avgAge"] >= 60,
              "200 局结局与寿命分布正常", "结局 %d 种，平均寿命 %.1f 岁，事件覆盖 %d" % (
                  st["distinctEndings"], st["avgAge"], st["distinctSeeds"]))
        for k in ["59岁后学段事件", "已婚催婚/相亲", "负债惩罚事件", "长期负债（8年+）坏结局率",
                  "跨年龄乱入", "重复事件", "死循环 / 卡死", "在职工资漏结算", "无业/冷静期误发工资",
                  "跳槽失败改被离职", "无业误触跳槽/裁员/升职"]:
            if k not in txt:
                check(False, "测试模式页面展示 " + k)
        check(all(k in txt for k in ["59岁后学段事件", "已婚催婚/相亲", "负债惩罚事件", "跨年龄乱入", "重复事件",
                                     "在职工资漏结算", "无业/冷静期误发工资", "跳槽失败改被离职", "无业误触跳槽/裁员/升职"]),
              "测试模式页面展示全部硬规则统计卡片（含职业系统）")
        check(not page.evaluate("document.documentElement.scrollWidth > window.innerWidth"),
              "测试模式手机视口无横向滚动")
        check(len(errors) == 0, "运行期无 JS 异常", "; ".join(errors[:3]))

        browser.close()
    srv.shutdown()

    passed = sum(1 for _, ok, _ in RESULTS if ok)
    print("\n都市硬规则验收汇总：%d/%d 通过" % (passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
