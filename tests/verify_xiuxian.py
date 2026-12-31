#!/usr/bin/env python3
"""修仙模式专项验收：数据规模、独立存档、年龄硬约束、闭关与强制突破、战斗、测试模式、移动端布局"""
import http.server
import os
import socketserver
import sys
import threading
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
        page.wait_for_selector('[data-act="mode-xx"]')

        # ===== 1. 主菜单双入口与独立存档槽 =====
        check(page.locator('[data-act="mode-city"]').count() == 1 and page.locator('[data-act="mode-xx"]').count() == 1,
              "主菜单同时展示「都市人生」「修仙人生」两个入口")
        check(page.evaluate("LIFE_ENGINE.SAVE_KEY !== LIFE_XX_ENGINE.SAVE_KEY"), "都市与修仙使用独立存档槽")
        check(no_overflow(page), "主菜单手机无横向滚动")
        page.evaluate("localStorage.clear()")
        page.reload()
        page.wait_for_selector('[data-act="mode-xx"]')
        # 先创建都市存档，再进入修仙模式，确认都市存档不被污染
        page.evaluate("""() => {
          const s = LIFE_ENGINE.createLife(777); LIFE_ENGINE.chooseTalent(s, s.talentChoices[0]);
          localStorage.setItem(LIFE_ENGINE.SAVE_KEY, LIFE_ENGINE.serialize(s));
        }""")
        city_before = page.evaluate("localStorage.getItem(LIFE_ENGINE.SAVE_KEY)")
        page.click('[data-act="mode-xx"]')
        page.wait_for_selector('[data-xx="xx-new"]')
        check(page.evaluate("LIFE_XX_APP.isActive()") is True and page.evaluate("LIFE_XX_APP.getScreen()") == "home",
              "点击「修仙人生」进入独立修仙主界面")
        check(no_overflow(page), "修仙主界面手机无横向滚动")

        # ===== 2. 修仙数据表规模与质量 =====
        d = page.evaluate("""() => {
          const D = LIFE_XX_DATA, EV = LIFE_XX_EVENTS, T = LIFE_XX_TECHNIQUES, L = LIFE_XX_TALENTS;
          const byStage = {}; EV.forEach(e => byStage[e.stage] = (byStage[e.stage] || 0) + 1);
          const modern = /手机|公司|高考|房贷|股票|电脑|网络|地铁|工资|老板|办公室|APP/;
          const optsOK = EV.every(e => e.options.length >= 2 && e.options.length <= 3 &&
            e.options.every(o => o.label && o.lean && o.tag && o.tags && o.effects && Object.keys(o.effects).length));
          const effOK = EV.every(e => e.options.some(o => Object.keys(o.effects).some(k => k !== 'attr' && o.effects[k]) ||
            Object.keys(o.effects.attr || {}).length));
          return {
            events: EV.length, uniqueTitles: new Set(EV.map(e => e.title)).size,
            uniqueTexts: new Set(EV.map(e => e.text)).size,
            minLen: Math.min(...EV.map(e => e.text.length)), maxLen: Math.max(...EV.map(e => e.text.length)),
            byStage, optsOK, effOK,
            modern: EV.filter(e => modern.test(e.text) || modern.test(e.title)).length,
            tech: T.length, schools: new Set(T.map(t => t.school)).size,
            techFieldsOK: T.every(t => t.name && t.school && t.tendency && t.grade && typeof t.mult === 'number' && t.combat != null && t.desc),
            talents: L.length, curses: L.filter(t => t.curse).length,
            talentEffectsOK: L.every(t => t.effects && Object.keys(t.effects).length > 0),
            endings: D.endings.length,
            realms: D.realms.map(r => [r.name, r.threshold, r.lifespan]),
            retreatYears: D.retreatYears
          };
        }""")
        check(d["events"] == 1000 and d["uniqueTitles"] == 1000 and d["uniqueTexts"] == 1000,
              "修仙事件 1000 条，标题与正文均全局唯一",
              "事件=%d 唯一标题=%d 唯一正文=%d" % (d["events"], d["uniqueTitles"], d["uniqueTexts"]))
        check(d["byStage"] == {"幼年": 80, "少年": 120, "青年": 200, "壮年": 200, "中年": 180, "老年": 140, "高龄": 80},
              "事件阶段分布 80/120/200/200/180/140/80", str(d["byStage"]))
        check(d["minLen"] >= 80 and d["maxLen"] <= 150 and d["optsOK"] and d["effOK"],
              "事件正文 80-150 字、2-3 选项、选项带倾向/因果标签与真实数值效果",
              "长度 %d-%d" % (d["minLen"], d["maxLen"]))
        check(d["modern"] == 0, "修仙事件正文与标题无都市现代词汇")
        check(d["tech"] >= 350 and d["schools"] == 40 and d["techFieldsOK"],
              "修仙功法约 400 部、40 流派、字段完整", "功法=%d 流派=%d" % (d["tech"], d["schools"]))
        check(d["talents"] == 150 and d["curses"] >= 10 and d["talentEffectsOK"],
              "修仙天赋 150 个（含诅咒）且全部带真实效果", "天赋=%d 诅咒=%d" % (d["talents"], d["curses"]))
        check(d["endings"] >= 12, "修仙结局不少于 12 个", "结局=%d" % d["endings"])
        check(d["realms"] == [["淬体", 100, 100], ["炼气", 500, 150], ["筑基", 2000, 250],
                              ["金丹", 8000, 400], ["元婴", 25000, 650], ["化神", 80000, 1000]],
              "六境阈值与寿元上限与规则一致", str(d["realms"]))
        check(d["retreatYears"] == [1, 3, 5, 10, 30, 50, 100], "闭关可选 1/3/5/10/30/50/100 年")

        # ===== 3. 开局：功法三选一（重抽）→ 天赋三选一（重抽/诅咒换额外天赋） =====
        page.click('[data-xx="xx-new"]')
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "technique", "开局进入初始功法三选一")
        check(page.locator('[data-xx="pick-tech"]').count() == 3, "开局展示 3 个功法候选")
        t0 = page.evaluate("LIFE_XX_APP.getState().techChoices.join(',')")
        page.click('[data-xx="reroll-tech"]')
        t1 = page.evaluate("LIFE_XX_APP.getState().techChoices.join(',')")
        check(t0 != t1 and page.evaluate("LIFE_XX_APP.getState().rerollTechLeft") == 0, "功法可重抽 1 次")
        check(no_overflow(page), "功法选择页无横向滚动")
        page.locator('[data-xx="pick-tech"]').first.click()
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "talent" and page.locator('[data-xx="pick-talent"]').count() == 3,
              "选完功法进入天赋三选一")
        page.click('[data-xx="reroll-talent"]')
        check(page.evaluate("LIFE_XX_APP.getState().rerollTalentLeft") == 0, "天赋可重抽 1 次")
        page.click('[data-xx="goto-curse"]')
        check(page.locator('[data-xx="pick-curse"]').count() >= 10, "诅咒列表可选")
        curse_id = page.locator('[data-xx="pick-curse"]').first.get_attribute("data-id")
        page.click('[data-xx="pick-curse"][data-id="%s"]' % curse_id)
        page.locator('[data-xx="pick-talent"]').first.click()
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "extra-talent", "带诅咒后进入额外天赋三选一")
        page.locator('[data-xx="pick-extra-talent"]').first.click()
        st = page.evaluate("LIFE_XX_APP.getState()")
        check(st["phase"] == "year" and len(st["talents"]) == 1 and st["curseId"] == curse_id,
              "主天赋 + 额外天赋 + 诅咒同时生效并进入年度循环")

        # ===== 4. 年度事件 + 闭关选项 =====
        ev = page.evaluate("LIFE_XX_APP.getEvent()")
        check(ev and 2 <= len(ev["options"]) <= 3 and page.locator('[data-xx="choose"]').count() == len(ev["options"]),
              "年度主事件展示 2-3 个选项")
        check(page.locator('[data-xx="retreat-open"]').count() == 1, "每个年度事件额外提供 1 个闭关选项")
        check(len(page.locator('.event-text').inner_text()) >= 80, "事件正文在页面完整展示")
        check(no_overflow(page), "年度事件页无横向滚动")
        page.click('[data-xx="retreat-open"]')
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "retreat" and
              page.locator('[data-xx="retreat-go"]').count() == 7, "闭关弹层提供 7 档年数")
        check(no_overflow(page), "闭关页无横向滚动")
        page.screenshot(path="/tmp/xx_verify_retreat.png")

        # 注入接近瓶颈的状态，验证闭关达到阈值会立刻停止
        page.evaluate("""() => {
          const E = LIFE_XX_ENGINE, s = LIFE_XX_APP.getState();
          s.phase = 'year'; s.age = 25; s.lifespan = 60; s.cultiv = E.thresholdOf(s) - 5;
          s.currentEventId = E.pickEvent(s).id; s.pendingResult = null;
          E.save(s); LIFE_XX_APP.reload();
        }""")
        page.wait_for_timeout(120)
        page.click('[data-xx="retreat-open"]')
        page.click('[data-xx="retreat-go"][data-id="3"]')
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "result" and
              page.evaluate("LIFE_XX_APP.getState().pendingResult.thresholdReached") is True,
              "闭关中修为达到阈值立即停止并标注必须突破")
        page.click('[data-xx="advance"]')
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "breakthrough" and
              page.evaluate("LIFE_XX_APP.getState().phase") == "breakthrough",
              "闭关结算后进入强制突破事件，不能跳过")
        check(page.locator('[data-xx="breakthrough"]').count() >= 2, "突破事件提供可选突破方式")
        check("必须突破" in page.locator('#view').inner_text() and "不可回避" in page.locator('#view').inner_text(),
              "突破页明确提示不可回避")
        check(no_overflow(page), "突破页无横向滚动")
        page.screenshot(path="/tmp/xx_verify_breakthrough.png")

        # ===== 5. 六大境界阈值、突破成功/失败规则 =====
        b = page.evaluate("""() => {
          const E = LIFE_XX_ENGINE, D = LIFE_XX_DATA;
          const realms = D.realms.map(r => ({ name: r.name, threshold: r.threshold, life: r.lifespan }));
          function mk(realm, high, seed) {
            const s = E.createLife(seed);
            E.chooseTechnique(s, s.techChoices[0]);
            E.chooseTalent(s, s.talentChoices[0]);
            s.realm = realm; s.attrCap = 20;
            Object.keys(s.attr).forEach(k => s.attr[k] = high ? 10 : 1);
            s.treasures = []; s.pills = 0; s.endingId = null;
            s.lifespan = 500; s.lifespanCap = 500; s.phase = 'breakthrough';
            s.cultiv = D.realms[realm].threshold;
            return s;
          }
          const out = [];
          for (let r = 0; r < 6; r++) {
            let succ = null, fail = null;
            for (let i = 0; i < 120 && !succ; i++) {
              const s = mk(r, true, 1000 + i); const before = s.lifespan, capBefore = s.lifespanCap;
              const res = E.resolveBreakthrough(s, 'force');
              if (res.success) succ = { newRealm: s.realm, lifeDelta: s.lifespan - before, capDelta: s.lifespanCap - capBefore, ending: s.endingId, rate: D.realms[r].threshold };
            }
            for (let i = 0; i < 300 && !fail; i++) {
              const s = mk(r, false, 2000 + i); const before = s.lifespan; const beforeDemon = s.res.demon;
              const res = E.resolveBreakthrough(s, 'force');
              if (!res.success) fail = { cult: s.cultiv, lifeDelta: s.lifespan - before, demon: s.res.demon - beforeDemon, text: res.text };
            }
            out.push({ r, succ, fail });
          }
          // 阈值满了以后 startYear 必须直接进入突破
          const s2 = mk(2, true, 7); s2.phase = 'year'; s2.cultiv = D.realms[2].threshold;
          E.startYear(s2);
          // 阈值满时闭关必须被拒绝
          let retreatErr = '';
          const s3 = mk(1, true, 8); s3.phase = 'year'; s3.cultiv = D.realms[1].threshold;
          try { E.chooseRetreat(s3, 1); } catch (e) { retreatErr = e.message; }
          return { out, startYearPhase: s2.phase, retreatErr,
                   thresholds: D.realms.map(r => r.threshold), caps: D.realms.map(r => r.lifespan) };
        }""")
        check(b["thresholds"] == [100, 500, 2000, 8000, 25000, 80000], "淬体/炼气/筑基/金丹/元婴/化神阈值全部生效",
              str(b["thresholds"]))
        check(b["caps"] == [100, 150, 250, 400, 650, 1000], "六境寿元上限 100/150/250/400/650/1000")
        ok_succ = all(x["succ"] for x in b["out"])
        check(ok_succ, "六个境界均可突破成功并进入下一境界（化神→飞升）",
              "; ".join("%d境→%s" % (x["r"], x["succ"] and x["succ"]["ending"] or ("境" + str(x["succ"]["newRealm"]))) for x in b["out"]))
        succ_life = [x["succ"]["lifeDelta"] for x in b["out"][:5]]
        succ_cap = [x["succ"]["capDelta"] for x in b["out"][:5]]
        check(succ_life == [50, 100, 150, 250, 350] and succ_cap == [50, 100, 150, 250, 350],
              "突破成功同时提升当前寿元与寿元上限（+50/+100/+150/+250/+350）",
              "寿元=%s 上限=%s" % (succ_life, succ_cap))
        fail_cults = [x["fail"]["cult"] for x in b["out"]]
        # 各境界失败后的修为：100-20=80, 500-80=420, 2000-300=1700, 8000-1000=7000, 25000-3000=22000, 80000-10000=70000
        check(fail_cults == [80, 420, 1700, 7000, 22000, 70000],
              "突破失败按境界扣除修为（-20/-80/-300/-1000/-3000/-10000）", str(fail_cults))
        fail_life = [x["fail"]["lifeDelta"] for x in b["out"]]
        check(fail_life == [0, -5, 0, -20, 0, 0], "炼气失败寿元-5、金丹失败寿元-20（筑基仅重伤不扣寿元）", str(fail_life))
        check(b["out"][4]["fail"]["demon"] > 0 and b["out"][5]["fail"]["text"].find("道心") >= 0,
              "元婴失败触发心魔劫，化神失败道心受损")
        check(b["startYearPhase"] == "breakthrough", "修为满时进入新年度直接触发突破事件")
        check("突破" in b["retreatErr"], "修为满时闭关被明确拒绝", b["retreatErr"])
        check(b["out"][5]["succ"]["ending"] == "ascend", "化神之上突破成功进入飞升结局")

        # ===== 6. 200 局模拟：年龄硬约束、去重、连续可玩、战斗/闭关触发 =====
        sim = page.evaluate("""() => {
          const E = LIFE_XX_ENGINE, D = LIFE_XX_DATA, EV = LIFE_XX_EVENTS;
          const runs = E.simulateBatch(200, 20261230);
          const stages = {}; D.stages.forEach(s => stages[s.name] = [s.min, s.max]);
          const evMap = {}; EV.forEach(e => evMap[e.id] = e);
          let violations = 0, dupRuns = 0, maxAge = 0, battles = 0, retreats = 0, retreatYears = 0, totalYears = 0;
          const endings = {}, realms = {};
          runs.forEach(s => {
            endings[s.endingId] = (endings[s.endingId] || 0) + 1;
            const rn = D.realms[s.realm].name; realms[rn] = (realms[rn] || 0) + 1;
            maxAge = Math.max(maxAge, s.age); totalYears += s.age;
            battles += s.stats.battles; retreats += s.stats.retreats; retreatYears += s.stats.retreatYears;
            const seen = {};
            s.history.forEach(h => {
              if (!h.eventId) return;
              if (seen[h.eventId]) dupRuns++;
              seen[h.eventId] = true;
              const ev = evMap[h.eventId];
              if (ev) {
                const b = stages[ev.stage];
                if (h.age < b[0] || h.age > b[1]) violations++;
              }
            });
          });
          return { endings, realms, violations, dupRuns, maxAge,
                   battleRate: +(battles / Math.max(1, totalYears - retreatYears) * 100).toFixed(1),
                   retreatRate: +(retreatYears / totalYears * 100).toFixed(1),
                   battlesPerRun: +(battles / runs.length).toFixed(1),
                   endingKinds: Object.keys(endings).length };
        }""")
        check(sim["violations"] == 0, "200 局跨年龄乱入 0 次", "乱入=%d" % sim["violations"])
        check(sim["dupRuns"] == 0, "200 局同一事件重复出现 0 次", "重复局=%d" % sim["dupRuns"])
        check(sim["maxAge"] >= 400 and sim["realms"].get("化神", 0) > 0,
              "可连续游玩至化神/高龄阶段，无死循环", "最高年龄=%d 境界=%s" % (sim["maxAge"], sim["realms"]))
        check(12 <= sim["battleRate"] <= 30, "非闭关年份战斗触发率约 20%，每局均有战斗",
              "活跃年战斗率=%.1f%% 每局平均 %.1f 战" % (sim["battleRate"], sim["battlesPerRun"]))
        check(sim["retreatRate"] > 20 and sim["retreatRate"] < 90, "闭关可正常触发并占用年份",
              "闭关年占比=%.1f%%" % sim["retreatRate"])
        check(sim["endingKinds"] >= 5, "200 局出现多种修仙结局", str(sim["endings"]))

        # ===== 7. 战斗界面与不强制结局 =====
        page.evaluate("""() => {
          const E = LIFE_XX_ENGINE, s = LIFE_XX_APP.getState();
          s.phase = 'year'; s.endingId = null; s.cultiv = 10; s.lifespan = 80;
          E.startBattle(s); E.save(s); LIFE_XX_APP.reload();
        }""")
        page.wait_for_timeout(120)
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "battle" and page.locator('[data-xx="battle"]').count() >= 7,
              "战斗事件可进入且至少提供 7 种应对选项")
        check(no_overflow(page), "战斗页无横向滚动")
        page.locator('[data-xx="battle"][data-id="flee"]').click()
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "battle-result", "战斗结算进入结果页")
        page.click('[data-xx="leave-battle"]')
        check(page.evaluate("LIFE_XX_APP.getState().phase") != "ending", "战斗结束不直接触发结局")
        # 事件选项不会强制结局
        safe = page.evaluate("""() => {
          const E = LIFE_XX_ENGINE, EV = LIFE_XX_EVENTS;
          const bad = [];
          const picks = EV.filter(e => /突破|情缘|双修|天劫|双修|道侣|婚/.test(e.title)).slice(0, 12);
          picks.forEach(ev => {
            const s = E.createLife(555); E.chooseTechnique(s, s.techChoices[0]); E.chooseTalent(s, s.talentChoices[0]);
            s.age = ev.minAge; s.phase = 'year'; s.currentEventId = ev.id; s.seen = {}; s.cultiv = 1;
            s.pendingResult = null; s.pendingBreakthrough = false;
            E.chooseOption(s, ev.options[0].id);
            if (s.phase === 'ending' || s.endingId) bad.push(ev.seed);
          });
          return bad;
        }""")
        check(len(safe) == 0, "突破/情缘/双修/天劫类事件选项不直接结束游戏", str(safe))

        # ===== 8. 属性面板、设置与导出导入、刷新恢复 =====
        page.click('[data-xx="tab"][data-id="stats"]')
        check(page.evaluate("LIFE_XX_APP.getScreen()") == "stats" and page.locator('.xx-attr-grid .attr-item').count() == 9,
              "属性面板展示九项资质（体质/神识/魅力/家境/运气/道心/悟性/根骨/资质）")
        check("灵石" in page.locator('#view').inner_text() and "心魔" in page.locator('#view').inner_text() and
              "正魔值" in page.locator('#view').inner_text() and "本命功法" in page.locator('#view').inner_text(),
              "属性面板展示修为、灵石、寿元、心魔、正魔值、功法等修仙属性")
        check(no_overflow(page), "属性面板无横向滚动")

        page.click('[data-xx="tab"][data-id="settings"]')
        check(page.locator('#xx-export-text').count() == 1, "修仙设置页可导出独立存档")
        payload = page.locator('#xx-export-text').input_value()
        check('"mode":"xiuxian"' in payload and '生命重启' not in payload, "导出内容为修仙独立存档格式")
        page.evaluate("""() => {
          const E = LIFE_XX_ENGINE, s = LIFE_XX_APP.getState();
          s.age = 66; s.phase = 'year'; s.currentEventId = E.pickEvent(s).id; s.res.stones = 4321;
          E.save(s); LIFE_XX_APP.reload();
        }""")
        page.wait_for_timeout(100)
        page.evaluate("localStorage.removeItem(LIFE_XX_ENGINE.SAVE_KEY); LIFE_XX_APP.openHome();")
        page.wait_for_timeout(100)
        page.click('[data-xx="goto-import"]')
        page.fill('#xx-import-text', payload)
        page.click('[data-xx="do-import"]')
        check(page.locator('.notice.ok').count() == 1, "修仙存档可导入并恢复")

        # 刷新页面后：都市存档仍在并直接恢复；从都市设置返回主菜单再进修仙模式，两边存档都在
        page.reload()
        page.wait_for_selector('#view .card, #view .mode-entries')
        check(page.evaluate("localStorage.getItem(LIFE_ENGINE.SAVE_KEY)") == city_before,
              "进入/退出修仙模式不会改动都市存档")
        check(page.evaluate("window.__LIFE_APP__ && __LIFE_APP__.getScreen()") == "event" and
              page.evaluate("!!__LIFE_APP__.getState()"), "刷新后都市存档直接恢复到年度事件")
        if page.locator('[data-act="mode-xx"]').count() == 0:
            page.click('#btn-top-settings')
            page.wait_for_selector('[data-act="goto-home"]')
            page.click('[data-act="goto-home"]')
        page.wait_for_selector('[data-act="mode-xx"]')
        check(page.evaluate("localStorage.getItem(LIFE_ENGINE.SAVE_KEY)") == city_before,
              "从都市返回主菜单后都市存档仍完好")
        page.click('[data-act="mode-xx"]')
        page.wait_for_selector('[data-xx="xx-continue"]')
        check(page.locator('[data-xx="xx-continue"]').count() == 1, "刷新后修仙存档仍可继续")
        page.click('[data-xx="xx-continue"]')
        check(page.evaluate("LIFE_XX_APP.getState()") is not None and page.evaluate("LIFE_XX_APP.getScreen()") != "home",
              "继续修仙存档可恢复进度")

        # ===== 9. 测试模式界面 200 局 =====
        page.click('[data-xx="tab"][data-id="settings"]')
        page.click('[data-xx="goto-test"]')
        page.click('[data-xx="run-test"]')
        page.wait_for_function("LIFE_XX_APP.getTestStats() !== null", timeout=30000)
        page.wait_for_timeout(200)
        ts = page.evaluate("LIFE_XX_APP.getTestStats()")
        check(ts["count"] == 200, "测试模式一键模拟 200 局")
        check(ts["ageViolations"] == 0 and ts["dupRuns"] == 0, "测试模式统计跨年龄乱入 0、重复事件 0")
        check(ts["battleRate"] > 10 and ts["retreatRate"] > 5 and len(ts["endings"]) >= 5,
              "测试模式统计战斗/闭关触发率与结局分布", "战斗=%.1f%% 闭关=%.1f%% 结局=%d 种" %
              (ts["battleRate"], ts["retreatRate"], len(ts["endings"])))
        check(no_overflow(page), "测试模式页无横向滚动")

        # ===== 10. 电脑宽屏适配 =====
        page.set_viewport_size({"width": 1280, "height": 900})
        page.wait_for_timeout(200)
        check(no_overflow(page), "修仙模式电脑宽屏无横向滚动")
        check(page.evaluate("document.getElementById('desk-side').innerHTML === ''"), "修仙模式下不残留都市侧栏")

        check(len(errors) == 0, "修仙模式全流程无 JS 异常", "; ".join(errors[:3]))

        passed = sum(1 for _, ok, _ in RESULTS if ok)
        total = len(RESULTS)
        print("\n修仙模式验收汇总：%d/%d 通过" % (passed, total))
        bad = [n for n, ok, _ in RESULTS if not ok]
        if bad:
            print("失败项：" + "、".join(bad))
        browser.close()
    srv.shutdown()
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
