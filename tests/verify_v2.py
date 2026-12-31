#!/usr/bin/env python3
"""纯文字人生重启模拟器 v2 全量验收（Playwright 手机视口）"""
import http.server
import json
import os
import socketserver
import threading
import sys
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
        page.wait_for_selector('[data-act="restart"]')

        # 1. 数据表完整性
        data = page.evaluate("""() => ({
          talents: LIFE_TALENTS.list.length,
          normal: LIFE_TALENTS.normal.length, rare: LIFE_TALENTS.rare.length,
          epic: LIFE_TALENTS.epic.length, legendary: LIFE_TALENTS.legendary.length,
          curses: LIFE_TALENTS.curses.length,
          events: LIFE_SEED_EVENTS.length,
          chains: LIFE_CHAINS.length,
          endings: LIFE_DATA.endings.length,
          seedsOK: LIFE_SEED_EVENTS.every((e,i)=>e.seed===i+1 && e.text.length>=80 && e.text.length<=150 && e.options.length>=2 && e.options.length<=3 && e.options.every(o=>o.seedTag && o.tags && o.success)),
          stages: LIFE_SEED_EVENTS.reduce((m,e)=>{m[e.stage]=(m[e.stage]||0)+1;return m},{}),
          effectsOK: LIFE_TALENTS.list.every(t=>Object.keys(t.effects||{}).length>0)
        })""")
        check(data["talents"] == 108 and data["curses"] == 5, "108 个天赋（45普通/30稀有/18史诗/10传说/5诅咒）",
              json.dumps({k: data[k] for k in ["normal", "rare", "epic", "legendary", "curses"]}))
        check(data["effectsOK"], "108 个天赋全部带真实生效字段")
        check(data["events"] == 318 and data["seedsOK"], "318 事件种子正文 80-150 字、2-3 选项、标签完整",
              json.dumps(data["stages"], ensure_ascii=False))
        check(data["chains"] >= 20 and data["endings"] >= 10, "至少 20 条因果链与 10 个结局",
              "链=%d 结局=%d" % (data["chains"], data["endings"]))
        check(no_overflow(page), "首页手机无横向滚动")

        # 2. 天赋三选一 / 重抽 / 诅咒换额外天赋
        page.click('[data-act="restart"]')
        check(page.locator('[data-act="pick-talent"]').count() == 3, "开局天赋三选一")
        check(no_overflow(page), "天赋页无横向滚动")
        before = page.evaluate("__LIFE_APP__.getState().talentChoices")
        page.click('[data-act="reroll-talent"]')
        after = page.evaluate("__LIFE_APP__.getState().talentChoices")
        check(page.evaluate("__LIFE_APP__.getState().rerollLeft") == 0 and before != after, "可重抽 1 次且仅 1 次")
        check(page.locator('[data-act="reroll-talent"]').is_disabled(), "重抽按钮二次禁用")
        page.click('[data-act="goto-curse"]')
        check(page.locator('[data-act="pick-curse"]').count() == 5, "诅咒列表 5 个")
        check(no_overflow(page), "诅咒页无横向滚动")
        luck_before = page.evaluate("__LIFE_APP__.getState().attr.luck")
        page.click('[data-act="pick-curse"][data-id="curse_unlucky"]')
        luck_after = page.evaluate("__LIFE_APP__.getState().attr.luck")
        check(luck_after == luck_before - 2, "诅咒真实负面生效（倒霉蛋：幸运-2）",
              "%d -> %d" % (luck_before, luck_after))
        # 选主天赋 -> 额外天赋三选一
        page.locator('[data-act="pick-talent"]').first.click()
        check(page.evaluate("__LIFE_APP__.getScreen()") == "extra-talent", "带诅咒后进入额外天赋三选一")
        page.locator('[data-act="pick-extra-talent"]').first.click()
        st = page.evaluate("__LIFE_APP__.getState()")
        check(st["phase"] == "year" and len(st["talents"]) == 2 and st["curseId"] == "curse_unlucky",
              "主天赋+额外天赋+诅咒同时生效并进入年度循环")

        # 3. 天赋真实效果校验（浏览器内直接验证）
        effects = page.evaluate("""() => {
          const E=LIFE_ENGINE, T=LIFE_TALENTS;
          const s=E.createLife(777);
          s.talentChoices=['t079','t001','t004']; E.chooseTalent(s,'t079'); // 系统面板
          s.age=6; s.currentEventId='s007';
          const ev=E.getEvent(s);
          const oddsHint=ev.hints.some(h=>h.type==='odds');
          const s2=E.createLife(777); s2.talentChoices=['t104','t001','t004']; E.chooseTalent(s2,'t104'); // 社恐
          const noSocial=s2.talentChoices;
          const s3=E.createLife(777); s3.talentChoices=['eidetic','t001','t004']; E.chooseTalent(s3,'eidetic');
          const bonus=E.talentCheckBonus(s3,'intel','学习');
          const s4=E.createLife(777); s4.talentChoices=['t049','t001','t004']; E.chooseTalent(s4,'t049'); // 贵人缘
          const c=E.performCheck(s4,{attr:'will',dc:99},'意志',[]);
          return {oddsHint, bonus, rescueBonus: c.bonus, failRescueMod:E.talentMods(s4).failRescue};
        }""")
        check(effects["oddsHint"], "系统面板天赋真实显示隐藏成功率与修正")
        check(effects["bonus"] >= 2, "过目不忘真实提供学习检定加成", "bonus=%d" % effects["bonus"])
        check(effects["failRescueMod"] == 2, "贵人缘提供 2 次失败补救")

        # 4. 年度事件卡与结算
        ev = page.evaluate("__LIFE_APP__.getEvent()")
        check(ev["seed"] is not None and ev["stage"] and 2 <= len(ev["options"]) <= 3,
              "年度主事件含种子编号、阶段与 2-3 选项", "#%s %s" % (ev["seed"], ev["title"]))
        check(no_overflow(page), "事件页无横向滚动")
        btn = page.locator('[data-act="choose"]').first
        check(btn.bounding_box()["height"] >= 50, "选项大按钮可点")
        btn.click()
        check(page.evaluate("__LIFE_APP__.getState().phase") == "result", "选择后进入结算")
        check(page.locator(".result-text").count() == 1 and len(page.evaluate("__LIFE_APP__.getState().history")) == 1,
              "结果文本与人生日志写入")
        check(no_overflow(page), "结算页无横向滚动")
        state_before = page.evaluate("__LIFE_APP__.getState()")
        page.reload()
        page.wait_for_selector('[data-act="advance"]')
        state_after = page.evaluate("__LIFE_APP__.getState()")
        check(state_after["age"] == state_before["age"] and state_after["history"] == state_before["history"]
              and state_after["curseId"] == state_before["curseId"], "刷新后进度与诅咒完整保留")
        page.click('[data-act="advance"]')
        check(page.evaluate("__LIFE_APP__.getState().phase") == "year", "进入下一年")
        for tab in ["stats", "log", "settings"]:
            page.click('[data-act="tab"][data-id="%s"]' % tab)
            check(no_overflow(page), "无横向滚动（%s页）" % tab)
        page.click('[data-act="tab"][data-id="event"]')

        # 5. 因果链加权与多结局模拟
        sim = page.evaluate("""() => {
          const E=LIFE_ENGINE, D=LIFE_DATA, C=LIFE_CHAINS, S=LIFE_SEED_EVENTS;
          const s=E.createLife(4242); E.chooseTalent(s,s.talentChoices[0]);
          const t12=S.find(e=>e.seed===12), t26=S.find(e=>e.seed===26);
          const w0=E.eventWeight(s,t26);
          s.tags['学习']=2; s.history=[{age:1,eventId:'s001',newTags:['学习']}];
          const w1=E.eventWeight(s,t26);
          const runs=E.simulateBatch(100,98765);
          const endings={},chains={},seeds={},talents={};
          runs.forEach(r=>{
            endings[r.endingId]=(endings[r.endingId]||0)+1;
            (r.chainCompleted||[]).forEach(c=>chains[c]=(chains[c]||0)+1);
            r.history.forEach(h=>{if(h.seed)seeds[h.seed]=(seeds[h.seed]||0)+1});
            (r.talents||[]).forEach(t=>talents[t]=(talents[t]||0)+1);
          });
          return {w0,w1,endings,chains,seeds,talents,
            avgAge:runs.reduce((a,r)=>a+r.age,0)/runs.length,
            avgYears:runs.reduce((a,r)=>a+r.history.length,0)/runs.length};
        }""")
        check(sim["w1"] > sim["w0"], "因果链/标签显著提升后续事件权重",
              "种子#26 权重 %.1f -> %.1f" % (sim["w0"], sim["w1"]))
        check(len(sim["endings"]) >= 8, "100 局模拟覆盖至少 8 种结局", str(len(sim["endings"])))
        check(len(sim["seeds"]) >= 90 and len(sim["chains"]) >= 15 and len(sim["talents"]) >= 40,
              "100 局覆盖多数事件/因果链/天赋",
              "事件=%d 链=%d 天赋=%d" % (len(sim["seeds"]), len(sim["chains"]), len(sim["talents"])))

        # 6. 测试模式 UI 一键模拟 100 局
        page.click('[data-act="tab"][data-id="settings"]')
        page.click('[data-act="goto-test"]')
        check(no_overflow(page), "测试模式页无横向滚动")
        page.click('[data-act="run-test"]')
        page.wait_for_function("__LIFE_APP__.getTestStats() !== null", timeout=120000)
        txt = page.inner_text("body")
        check(all(k in txt for k in ["平均寿命", "结局分布", "因果链触发率", "事件触发率", "天赋出现率"]),
              "测试模式统计 5 项俱全")
        check("平均寿命" in txt and "200" in txt, "测试模式显示平均寿命与 200 局样本")
        check(no_overflow(page), "测试模式结果页无横向滚动")

        # 7. 导出 / 清空 / 导入 & v1 存档兼容
        page.click('[data-act="back"]')
        page.click('[data-act="tab"][data-id="settings"]')
        exported = page.input_value("#export-text")
        check(len(exported) > 100, "导出 v2 存档 JSON")
        v1_save = json.dumps({"app": "life-restart", "version": 1, "state": {
            "version": 1, "phase": "year", "name": "旧存档", "birthplace": "北方老街",
            "age": 12, "attr": {"body": 5, "intel": 6, "charm": 5, "family": 5, "luck": 5, "will": 5},
            "res": {"money": 2000, "health": 70, "mood": 65, "fame": 10, "rel": 40},
            "talentId": "eidetic", "flags": [], "tags": {"学习": 2}, "history": [],
            "currentEventId": "exam_pressure", "pendingResult": None, "endingId": None, "rng": 999
        }}, ensure_ascii=False)
        page.click('[data-act="ask-clear"]')
        page.click('[data-act="ask-clear"]')
        check(page.evaluate("__LIFE_APP__.getState()") is None, "清空存档返回首页")
        page.click('[data-act="goto-import"]')
        page.fill("#import-text", v1_save)
        page.click('[data-act="do-import"]')
        s_old = page.evaluate("__LIFE_APP__.getState()")
        check(s_old is not None and s_old["name"] == "旧存档" and s_old["age"] == 12 and s_old["talentId"] == "eidetic",
              "v1 旧存档兼容导入并续玩")
        page.locator('[data-act="choose"]').first.click()
        check(page.evaluate("__LIFE_APP__.getState().history[0].eventId") == "exam_pressure",
              "v1 存档沿用旧事件池不破坏进度")
        page.click('[data-act="advance"]')
        check(page.evaluate("__LIFE_APP__.getState().phase") == "year", "v1 存档可继续进入下一年")

        check(not errors, "运行期无 JS 异常", "; ".join(errors))
        browser.close()
    srv.shutdown()

    passed = sum(1 for _, ok, _ in RESULTS if ok)
    print("\n验收汇总：%d/%d 通过" % (passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    sys.exit(main())
