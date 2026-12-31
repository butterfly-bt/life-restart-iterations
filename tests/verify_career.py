#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""都市模式职业系统验收：硬状态、工资公式、年度结算、就职/离职、硬过滤、日志与测试模式"""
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

        # 1. 数据表与职业硬字段完整性
        meta = page.evaluate("""() => {
          const S = LIFE_SEED_EVENTS, D = LIFE_DATA, E = LIFE_ENGINE;
          const fields = ['requiresEmployed','requiresSeeking','requiresRetired','requiresMarried','requiresSingle','requiresDebt','requiresNoDebt'];
          const bad = S.filter(e => fields.some(k => typeof e[k] !== 'boolean')).map(e => e.id);
          return {
            total: S.length, bad,
            career: D.career,
            employed: S.filter(e => e.requiresEmployed).map(e => e.id),
            seeking: S.filter(e => e.requiresSeeking).map(e => e.id),
            retired: S.filter(e => e.requiresRetired).map(e => e.id),
            jobEvents: S.filter(e => ['a201','a202','a203','a204','a205','a206','a207','a208','a209','a210','a211','a212','a213','a214','a215','a216','a217','a218'].indexOf(e.id) !== -1).map(e => ({id:e.id,title:e.title,stage:e.stage,seek:e.requiresSeeking,emp:e.requiresEmployed,jobTag:e.jobTag,opts:e.options.length})),
            s052hire: S.find(e=>e.id==='s052').options.filter(o => o.success && o.success.job && o.success.job.action === 'hire').length,
            a107seek: S.find(e=>e.id==='a107').requiresSeeking,
            a108hire: S.find(e=>e.id==='a108').options.some(o => o.success && o.success.job && o.success.job.action === 'hire'),
            jumpEvents: S.filter(e => e.jobTag === 'jump' || e.options.some(o => (o.fail && o.fail.job && o.fail.job.cause === 'jump_fail'))).map(e => {
              const jumpOpts = e.options.filter(o => o.check && (e.jobTag === 'jump' ? !/考|编/.test(o.label) : /跳/.test(o.label)));
              return {id:e.id, title:e.title, tag:e.jobTag, reqEmp:e.requiresEmployed, n:jumpOpts.length,
                failFire: jumpOpts.length > 0 && jumpOpts.every(o => !!(o.fail && o.fail.job && o.fail.job.action === 'fire' && o.fail.job.cause === 'jump_fail')),
                failText: jumpOpts.length > 0 && jumpOpts.every(o => /辞退/.test((o.fail && o.fail.text) || ''))};
            }),
            limits: E.jobAllowed ? true : false
          };
        }""")
        check(meta["total"] == 318 and meta["bad"] == [], "318 条事件全部具备职业/婚姻/负债布尔硬字段",
              "异常=%s" % meta["bad"][:5])
        ce = meta["career"]
        check(ce["levels"] == ["普通岗", "技术岗", "管理岗", "高管"] and
              ce["baseByLevel"] == {"普通岗": 50000, "技术岗": 100000, "管理岗": 200000, "高管": 500000},
              "职业数据表：四档职位基础工资 5万/10万/20万/50万", str(ce["baseByLevel"]))
        check(len(meta["employed"]) >= 20 and len(meta["seeking"]) >= 12 and len(meta["retired"]) >= 3,
              "职业硬前置事件覆盖在职/求职/退休三类",
              "在职 %d / 求职 %d / 退休 %d" % (len(meta["employed"]), len(meta["seeking"]), len(meta["retired"])))
        check(len(meta["jobEvents"]) == 18 and
              [e for e in meta["jobEvents"] if e["seek"] and e["stage"] in ("青年", "中年", "中老年")].__len__() >= 10,
              "新增 18 条就职/离职事件（求职/面试/入职/挖角/家族安排/考公上岸/创业再就业/主动离职/裁员/倒闭/健康离职/退休）",
              "、".join(e["title"] for e in meta["jobEvents"]))
        check(meta["s052hire"] >= 2 and meta["a107seek"] and meta["a108hire"],
              "既有第一份工作/考公/创业失败已接入职业状态（入职/求职）")

        # 2. 跳槽失败统一改为被离职（数据层）
        jump_bad = [e for e in meta["jumpEvents"] if not (e["reqEmp"] and e["failFire"] and e["failText"])]
        check(len(meta["jumpEvents"]) >= 5 and not jump_bad,
              "所有跳槽类事件失败分支均为「被原公司辞退」并触发被离职",
              "跳槽事件=%d 异常=%s" % (len(meta["jumpEvents"]), jump_bad))

        # 3. 状态初始值与硬状态切换
        actions = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(2024); s.talentChoices = ['t001','t002','t003']; E.chooseTalent(s, 't001');
          const init = {status: s.job.status, hasJob: !!s.job, ledger: Array.isArray(s.jobLedger)};
          s.age = 28; s.attr.intel = 7; s.attr.charm = 6; s.res.money = 2000; s.res.mood = 70;
          const h = E.applyJobChange(s, {action:'hire', level:'技术岗', company:'星河科技', position:'研发工程师'});
          const hired = {status:s.job.status, company:s.job.company, position:s.job.position, level:s.job.level,
            hireYear:s.job.hireYear, years:s.job.years, salary:s.job.salary, calc0:E.calcSalary(s,'技术岗',0)};
          const pr = E.applyJobChange(s, {action:'promote'});
          const promoted = {level:s.job.level, position:s.job.position, salary:s.job.salary, salaryExpect:E.calcSalary(s, s.job.level, s.job.years), type: pr.type};
          const jp = E.applyJobChange(s, {action:'jump', bump:1, company:'云帆物流'});
          const jumped = {type:jp.type, company:s.job.company, level:s.job.level, position:s.job.position, years:s.job.years, hireYear:s.job.hireYear, salary:s.job.salary};
          const dr = E.applyJobChange(s, {action:'delay_retire', years:2});
          const delayed = {type:dr.type, retireAt:s.job.retireAt};
          const lv = E.applyJobChange(s, {action:'leave', reason:'主动离职'});
          const left = {status:s.job.status, coolingUntil:s.job.coolingUntil, salary:s.job.salary, years:s.job.years, type:lv.type};
          // 重新入职后被裁员
          E.applyJobChange(s, {action:'hire', level:'普通岗', company:'远山制造', position:'行政专员'});
          const mood0 = s.res.mood, money0 = s.res.money;
          const fr = E.applyJobChange(s, {action:'fire', cause:'layoff', reason:'被裁员'});
          const fired = {status:s.job.status, moodLoss: s.res.mood - mood0, moneyDelta: s.res.money - money0,
                         type:fr.type, cause:fr.cause, label:fr.label, tags:s.tags['被离职']};
          // 再入职并退休
          E.applyJobChange(s, {action:'hire', level:'管理岗', company:'恒泰金融', position:'部门经理'});
          const beforeRetire = s.job.salary;
          const rt = E.applyJobChange(s, {action:'retire', reason:'到龄申请退休'});
          const retired = {status:s.job.status, pension:s.job.pension, lastSalary:s.job.lastSalary, salary:s.job.salary,
                           lower: s.job.pension < beforeRetire, type:rt.type};
          return {init, hired, promoted, jumped, delayed, left, fired, retired};
        }""")
        check(actions["init"]["status"] == "无业" and actions["init"]["hasJob"] and actions["init"]["ledger"],
              "新人生默认职业硬状态为「无业」，带 job 与 jobLedger 字段", str(actions["init"]))
        h = actions["hired"]
        check(h["status"] == "在职" and h["company"] == "星河科技" and h["position"] == "研发工程师" and
              h["level"] == "技术岗" and h["hireYear"] == 28 and h["years"] == 0 and h["salary"] == h["calc0"] and h["salary"] > 0,
              "入职写入公司/职位/职位等级/入职年份/在职年数/当前年薪", str(h))
        pr = actions["promoted"]
        check(pr["level"] == "管理岗" and pr["salary"] == pr["salaryExpect"] and pr["type"] == "升职",
              "升职提升职位等级并按公式重算年薪", str(pr))
        jp = actions["jumped"]
        check(jp["type"] == "跳槽" and jp["company"] == "云帆物流" and jp["level"] == "高管" and
              jp["years"] == 0 and jp["hireYear"] == 28 and jp["salary"] > 0,
              "跳槽成功换新公司/新职位/新等级/新入职年份并重新计算年薪", str(jp))
        check(actions["delayed"]["type"] == "延迟退休" and actions["delayed"]["retireAt"] == 30,
              "延迟退休会调整退休年龄", str(actions["delayed"]))
        lv = actions["left"]
        check(lv["status"] == "离职冷静期" and lv["coolingUntil"] == 30 and lv["salary"] == 0 and lv["years"] == 0,
              "主动离职进入 2 年离职冷静期，停发工资且在职年数清零", str(lv))
        fr = actions["fired"]
        check(fr["status"] == "无业" and fr["moodLoss"] == -6 and fr["moneyDelta"] == -1500 and
              fr["cause"] == "layoff" and fr["type"] == "被离职" and fr["tags"] >= 1 and "被离职" in fr["label"],
              "被离职写入无业状态，并触发心情-6、空窗支出（负债风险）与求职加权", str(fr))
        rt = actions["retired"]
        check(rt["status"] == "退休" and rt["pension"] > 0 and rt["lower"] and rt["salary"] == 0 and
              rt["lastSalary"] >= rt["pension"],
              "退休后停发工资改发养老金，且养老金低于在职年薪", str(rt))

        # 4. 工资公式与封顶
        formula = page.evaluate("""() => {
          const E = LIFE_ENGINE, D = LIFE_DATA;
          const s = E.createLife(77); s.attr.intel = 8; s.attr.charm = 6;
          const out = [];
          for (const lv of D.career.levels) {
            for (const y of [0, 10, 40, 100]) {
              const expect = Math.round(D.career.baseByLevel[lv] * (1 + 8*0.03 + 6*0.02) * Math.min(2, 1 + y*0.03));
              out.push({lv, y, got:E.calcSalary(s, lv, y), expect});
            }
          }
          return {out, capOk: E.calcSalary(s,'普通岗',100) === Math.round(50000*(1+8*0.03+6*0.02)*2)};
        }""")
        bad_f = [x for x in formula["out"] if x["got"] != x["expect"]]
        check(not bad_f and formula["capOk"],
              "工资公式逐档逐工龄精确匹配：基础工资×(1+智力×0.03+魅力×0.02)×min(2,1+在职年数×0.03)",
              "样本异常=%s" % bad_f[:3])

        # 5. 年度工资/养老金结算与日志
        settle = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          function base(age) {
            const s = E.createLife(303); s.talentChoices=['t001','t002','t003']; E.chooseTalent(s,'t001');
            s.age = age; s.history = []; s.jobLedger = []; s.res.money = 1000; s.res.mood = 70;
            return s;
          }
          // 在职：连续结算两年，每年一条工资日志、年数+1
          const a = base(30); E.applyJobChange(a, {action:'hire', level:'技术岗', company:'星河科技', position:'研发工程师'});
          E.settleSalary(a); a.age += 1; E.settleSalary(a);
          const emp = {years:a.job.years, salary:a.job.salary, ledger:a.jobLedger.slice(-2),
            logs:a.history.filter(h=>h.sysType==='salary').map(h=>({age:h.age, id:h.eventId, text:h.text, delta:h.delta, salary:h.salary})),
            money:a.res.money};
          // 无业：结算不发现金工资
          const b = base(30); b.res.money = 1000; E.settleSalary(b);
          const unemp = {ledger:b.jobLedger.slice(-1), money:b.res.money, hist:b.history.length, job:b.job.status};
          // 离职冷静期：同样无工资
          const c = base(30); E.applyJobChange(c, {action:'hire', level:'普通岗'}); E.applyJobChange(c, {action:'leave'});
          c.res.money = 1000; const cm = c.res.money; E.settleSalary(c);
          const cool = {ledger:c.jobLedger.slice(-1), moneyDelta:c.res.money - cm, hist:c.history.length, status:c.job.status, coolingUntil:c.job.coolingUntil};
          // 冷静期到期：转无业并写日志
          c.age = c.job.coolingUntil; c.phase = 'result'; c.currentEventId = null;
          E.advance(c);
          const coolEnd = {statusAfterAdvance:c.job.status, coolLog:c.history.some(h=>h.sysType==='cool_end' && h.eventId==='sys_coolend_'+c.age),
            ledgerLast:c.jobLedger[c.jobLedger.length-1]};
          // 退休：只发养老金
          const d = base(60); E.applyJobChange(d, {action:'hire', level:'管理岗', company:'恒泰金融', position:'部门经理'});
          d.job.salary = 250000; const r = E.applyJobChange(d, {action:'retire'});
          d.res.money = 5000; d.age = 61; E.settleSalary(d); d.age = 62; E.settleSalary(d);
          const ret = {ledger:d.jobLedger.slice(-2), logs:d.history.filter(h=>h.sysType==='pension').map(h=>({id:h.eventId, text:h.text, delta:h.delta})),
            pension:d.job.pension, salaries:d.history.filter(h=>h.sysType==='salary').length, status:d.job.status};
          // 到龄自动退休：60 岁在职者在 advance 时退休并开始养老金
          const e = base(59); E.applyJobChange(e, {action:'hire', level:'普通岗', company:'远山制造', position:'行政专员'});
          e.phase = 'result'; e.currentEventId = null; E.advance(e);
          const auto = {age:e.age, status:e.job.status, pension:e.job.pension, retireLog:e.history.filter(h=>h.sysType==='retire'), ledgerLast:e.jobLedger[e.jobLedger.length-1]};
          return {emp, unemp, cool, coolEnd, ret, auto};
        }""")
        emp = settle["emp"]
        logs = emp["logs"]
        check(emp["years"] == 2 and len(emp["ledger"]) == 2 and len(logs) == 2 and
              logs[0]["age"] == 30 and logs[1]["age"] == 31 and
              all(l["delta"]["money"] == l["salary"]["net"] and l["salary"]["gross"] > 0 and
                  "基础工资" in l["text"] and "能力系数" in l["text"] and "工龄系数" in l["text"] for l in logs) and
              logs[0]["salary"]["years"] == 1 and logs[1]["salary"]["years"] == 2,
              "在职每年自动结算一次工资：年数+1、工龄系数递增、金钱变化与日志单独一行一致", str(emp["ledger"]))
        un = settle["unemp"]
        check(un["job"] == "无业" and un["money"] == 1000 and un["ledger"][0]["paid"] is False and un["hist"] == 0,
              "无业状态不发放工资（金钱不变、无工资日志）", str(un))
        co = settle["cool"]
        check(co["status"] == "离职冷静期" and co["moneyDelta"] == 0 and co["ledger"][0]["paid"] is False and co["hist"] == 0,
              "离职冷静期不发放工资", str(co))
        ce2 = settle["coolEnd"]
        check(ce2["statusAfterAdvance"] == "无业" and ce2["coolLog"] and ce2["ledgerLast"]["paid"] is False,
              "离职冷静期到期自动转无业并写入人生日志", str(ce2))
        rt2 = settle["ret"]
        check(rt2["status"] == "退休" and len(rt2["logs"]) == 2 and rt2["salaries"] == 0 and
              all(l["delta"]["money"] == rt2["pension"] for l in rt2["logs"]) and
              all("养老金" in l["text"] for l in rt2["logs"]),
              "退休后只按养老金结算（停发工资），养老金低于在职年薪并逐条写日志", str(rt2["ledger"]))
        au = settle["auto"]
        check(au["age"] == 60 and au["status"] == "退休" and au["pension"] > 0 and len(au["retireLog"]) == 1 and
              au["ledgerLast"]["status"] == "退休" and au["ledgerLast"]["kind"] == "pension",
              "在职者到 60 岁自动退休：写退休日志，当年起改发养老金", str(au["retireLog"]))

        # 6. 硬过滤与权重（静态 + 实抽）
        filt = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          function mk(age, status) {
            const s = E.createLife(5151); s.talentChoices=['t001','t002','t003']; E.chooseTalent(s,'t001');
            s.age = age; s.phase='year'; s.history=[]; s.currentEventId=null; s.res.money=3000; s.flags=[]; s.tags={};
            s.job.status = status;
            if (status === '离职冷静期') s.job.coolingUntil = age + 2;
            return s;
          }
          const res = {};
          for (const [key, age, st] of [['unemployed25',25,'无业'],['cooling25',25,'离职冷静期'],['retired70',70,'退休'],['employed30',30,'在职'],['employed40',40,'在职']]) {
            const s = mk(age, st);
            let emp = 0, seek = 0, ret = 0, total = 400;
            for (let i = 0; i < total; i++) {
              const ev = E.pickEvent(s);
              if (ev.requiresEmployed) emp++;
              if (ev.requiresSeeking) seek++;
              if (ev.requiresRetired) ret++;
            }
            res[key] = {emp, seek, ret};
          }
          return res;
        }""")
        check(filt["unemployed25"]["emp"] == 0 and filt["cooling25"]["emp"] == 0 and filt["retired70"]["emp"] == 0,
              "非在职状态 0 次进入 requiresEmployed 职场事件（无业/冷静期/退休各 400 次实抽）", str(filt))
        check(filt["employed30"]["seek"] == 0 and filt["employed40"]["seek"] == 0 and filt["retired70"]["seek"] == 0,
              "在职/退休状态 0 次进入 requiresSeeking 求职/入职事件（各 400 次实抽）")
        check(filt["unemployed25"]["seek"] > 20 and filt["cooling25"]["seek"] > filt["unemployed25"]["seek"],
              "无业与离职冷静期可进入求职事件，且冷静期求职事件加权更高",
              "无业=%d 冷静期=%d" % (filt["unemployed25"]["seek"], filt["cooling25"]["seek"]))
        check(filt["employed30"]["emp"] > 30 and filt["retired70"]["ret"] > 0,
              "在职提高职场事件权重，退休可进入退休专属事件", "在职=%d 退休=%d" % (filt["employed30"]["emp"], filt["retired70"]["ret"]))
        # 权重函数直接比较：在职对职场事件权重高于无业；无业对求职事件权重高于在职
        weights = page.evaluate("""() => {
          const E = LIFE_ENGINE, S = LIFE_SEED_EVENTS;
          function mk(st){ const s=E.createLife(99); s.talentChoices=['t001','t002','t003']; E.chooseTalent(s,'t001'); s.age=30; s.res.money=3000; s.job.status=st; return s; }
          const work = S.find(e => e.requiresEmployed && e.jobTag === 'work' && e.minAge <= 30 && e.maxAge >= 30);
          const seek = S.find(e => e.requiresSeeking && e.minAge <= 30 && e.maxAge >= 30);
          return {
            workId: work && work.id, seekId: seek && seek.id,
            workEmployed: E.eventWeight(mk('在职'), work), workUnemployed: E.eventWeight(mk('无业'), work),
            seekUnemployed: E.eventWeight(mk('无业'), seek), seekCooling: E.eventWeight(mk('离职冷静期'), seek),
            seekEmployed: E.eventWeight(mk('在职'), seek)
          };
        }""")
        check(weights["workEmployed"] > weights["workUnemployed"] and
              weights["seekUnemployed"] > weights["seekEmployed"] and
              weights["seekCooling"] > weights["seekUnemployed"],
              "事件权重：在职抬高职场事件、无业/冷静期抬高求职事件（冷静期最高）", str(weights))

        # 7. 存档兼容：缺 job 的旧存档自动补无业，且不破坏进度
        legacy = page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const raw = JSON.stringify({app:'life-restart', version:3, savedAt:1, state:{
            version:3, phase:'year', name:'旧档', birthplace:'南方小城', age:30, rng:12345,
            attr:{body:5,intel:6,charm:5,family:5,luck:5,will:5},
            res:{money:2000,health:70,mood:65,fame:5,rel:40}, talentId:'t001', talents:['t001'],
            flags:[], tags:{}, history:[], currentEventId:null, pendingResult:null, endingId:null
          }});
          const s = E.deserialize(raw);
          return {status:s.job && s.job.status, hasLedger:Array.isArray(s.jobLedger), age:s.age, phase:s.phase, event: E.getEvent(s).id};
        }""")
        check(legacy["status"] == "无业" and legacy["hasLedger"] and legacy["age"] == 30 and legacy["phase"] == "year" and legacy["event"],
              "缺 job 字段的旧存档可正常读取并补「无业」，进度不丢", str(legacy))

        # 8. UI：主界面/属性面板显示职业状态与年薪，已婚/负债标签并列
        page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(6060); s.talentChoices=['t001','t002','t003']; E.chooseTalent(s,'t001');
          s.age = 33; s.phase = 'year'; s.history = []; s.res.money = -3000; s.inDebt = true;
          s.flags = ['已婚','伴侣关系','负债']; s.tags = {'已婚':1,'负债':1}; s.married = true;
          E.applyJobChange(s, {action:'hire', level:'技术岗', company:'星河科技', position:'研发工程师'});
          s.job.hireYear = 31; s.job.years = 2; s.job.salary = E.calcSalary(s, '技术岗', 2);
          s.currentEventId = E.pickEvent(s).id;
          s.phase = 'year';
          localStorage.setItem(E.SAVE_KEY, E.serialize(s));
          __LIFE_APP__.reload();
        }""")
        page.wait_for_selector('[data-act="choose"]')
        txt = page.locator("#view").inner_text()
        check("职业：在职" in txt and "星河科技" in txt and "技术岗" in txt and "年薪" in txt and "已婚" in txt and "负债中" in txt,
              "主界面标签栏同时展示职业状态/年薪、已婚与负债，互不覆盖", txt[:180].replace("\n", " | "))
        check(no_overflow(page), "职业状态主界面手机无横向滚动")
        page.click('[data-act="tab"][data-id="stats"]')
        stxt = page.locator("#view").inner_text()
        check(all(k in stxt for k in ["职业状态", "星河科技", "研发工程师", "技术岗", "入职年份", "在职年数", "当前年薪", "工资公式"]),
              "属性面板新增职业状态卡：公司/职位/等级/入职年份/在职年数/当前年薪/工资公式")
        check(no_overflow(page), "职业状态属性页手机无横向滚动")

        # 9. 人生日志：工资结算单独一行 + 职业变化行
        page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(6061); s.talentChoices=['t001','t002','t003']; E.chooseTalent(s,'t001');
          s.age = 32; s.phase = 'result'; s.currentEventId = null; s.history = [];
          s.res.money = 1000; s.job.status = '在职'; s.job.company = '星河科技'; s.job.position = '研发工程师';
          s.job.level = '技术岗'; s.job.hireYear = 31; s.job.years = 1; s.job.salary = E.calcSalary(s, '技术岗', 1);
          const before = s.res.money;
          E.advance(s);
          s._testBefore = before;
          localStorage.setItem(E.SAVE_KEY, E.serialize(s));
          window.__salTest = {age:s.age, years:s.job.years, money:s.res.money, before:before,
            last:s.jobLedger[s.jobLedger.length-1], salLogs:s.history.filter(h=>h.sysType==='salary').map(h=>({id:h.eventId,text:h.text,delta:h.delta}))};
          __LIFE_APP__.reload();
        }""")
        sal = page.evaluate("window.__salTest")
        check(sal["age"] == 33 and sal["years"] == 2 and sal["last"]["paid"] and sal["last"]["kind"] == "salary" and
              len(sal["salLogs"]) == 1 and sal["salLogs"][0]["id"] == "sys_salary_33" and
              sal["money"] - sal["before"] == sal["salLogs"][0]["delta"]["money"] and
              "工资结算" in sal["salLogs"][0]["text"] and "基础工资" in sal["salLogs"][0]["text"],
              "进入下一年固定位置自动结算工资并写入当年日志（金额=金钱变化）", str(sal["last"]))
        page.click('[data-act="tab"][data-id="log"]')
        ltxt = page.locator("#view").inner_text()
        check("年度工资结算" in ltxt and "工资结算" in ltxt and "基础工资" in ltxt and "能力系数" in ltxt and
              "工龄系数" in ltxt and "已到账" in ltxt,
              "人生日志单独一行展示工资结算：金额与计算依据简述")
        check(no_overflow(page), "职业日志页手机无横向滚动")

        # 10. 200 局测试模式（浏览器内真实跑）
        page.evaluate("""() => {
          const E = LIFE_ENGINE;
          const s = E.createLife(4242); s.age = 30; s.phase = 'year'; s.talentIds = [];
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
        ts = page.evaluate("__LIFE_APP__.getTestStats()")
        ttxt = page.locator("#view").inner_text()
        check(ts["count"] == 200, "测试模式一键模拟 200 局完成", "耗时 %.1fs" % elapsed)
        check(ts["missingSalarySettle"] == 0 and ts["duplicateSalarySettle"] == 0,
              "统计：在职状态下每年工资自动结算，漏结算/重复结算次数为 0",
              "漏结算=%d 重复=%d 工资发放=%d 次" % (ts["missingSalarySettle"], ts["duplicateSalarySettle"], ts["salaryPayments"]))
        check(ts["wrongSalaryPay"] == 0,
              "统计：无业/离职冷静期不发工资，误发工资次数为 0",
              "误发=%d（无业 %d 年 / 冷静期 %d 年 / 退休 %d 年）" % (ts["wrongSalaryPay"], ts["unemployedYears"], ts["coolingYears"], ts["retiredYears"]))
        check(ts["jumpFailFired"] > 0 and ts["jumpFailRate"] > 0,
              "统计：跳槽失败改为被离职，比例 > 0",
              "失败被离职 %d 次 / 成功 %d 次，比例 %.1f%%（%d 局）" % (ts["jumpFailFired"], ts["jumpSuccess"], ts["jumpFailRate"], ts["jumpFailRuns"]))
        check(ts["unemployedJumpLayoffPromote"] == 0 and ts["unemployedWorkplaceEvents"] == 0,
              "统计：无业状态误触发跳槽/裁员/升职等职场事件次数为 0",
              "跳槽/裁员/升职=%d，职场类合计=%d" % (ts["unemployedJumpLayoffPromote"], ts["unemployedWorkplaceEvents"]))
        check(ts["marriedCuihunCount"] == 0, "统计：已婚状态催婚事件次数为 0", "%d 次" % ts["marriedCuihunCount"])
        check(ts["debtPenaltyEventRate"] > 0, "统计：负债状态惩罚事件触发率 > 0",
              "%d 局（%.1f%%），事件 %d 次，覆盖负债年 %.1f%%" % (ts["debtPenaltyEventRuns"], ts["debtPenaltyEventRate"], ts["debtPenaltyEvents"], ts["debtCoverage"]))
        check(ts["oldSchoolAfter59"] == 0, "统计：59 岁后小学/中学/大学事件次数为 0", "%d 次" % ts["oldSchoolAfter59"])
        check(all(k in ttxt for k in ["在职工资漏结算", "无业/冷静期误发工资", "跳槽失败改被离职", "无业误触跳槽/裁员/升职",
                                      "已婚催婚/相亲", "负债惩罚事件", "59岁后学段事件", "工资 / 养老金发放", "职业状态年数"]),
              "测试模式页面展示全部职业系统统计卡片")
        check(no_overflow(page), "职业测试模式页手机无横向滚动")
        check(len(errors) == 0, "运行期无 JS 异常", "; ".join(errors[:3]))

        browser.close()
    srv.shutdown()

    passed = sum(1 for _, ok, _ in RESULTS if ok)
    print("\n职业系统验收汇总：%d/%d 通过" % (passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
