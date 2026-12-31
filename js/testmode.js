/* 测试模式：一键模拟 200 局，统计结局/寿命/事件与因果链触发率、负债惩罚、职业系统，
   并硬校验：59 岁后学段事件、已婚催婚/相亲、跨年龄乱入、重复事件、卡死、
   漏结算工资、无业/冷静期误发工资、跳槽失败改被离职、无业误触发职场事件 */
(function (global) {
  'use strict';
  var E = global.LIFE_ENGINE;
  var D = global.LIFE_DATA;
  var T = global.LIFE_TALENTS;
  var SEEDS = global.LIFE_SEED_EVENTS || [];
  var CHAINS = global.LIFE_CHAINS || [];

  var SCHOOL_STAGES = { '小学': true, '中学': true, '大学': true };
  var CUIHUN_RE = /催婚|相亲|逼婚|安排对象|介绍对象|征婚|说媒/;
  var BAD_ENDINGS = { debt_ruin: true, burnout: true, affair_price: true };
  var JOB_SPECIFIC_RE = /跳槽|裁员|升职|晋升|挖角|公司倒闭|被离职/;

  function run(count, seedBase) {
    count = count || 200;
    var runs = E.simulateBatch(count, seedBase || 98765);
    var talentOffer = {}, talentPick = {}, endings = {}, seedHits = {}, chainHits = {}, curses = {};
    var sumAge = 0, sumYears = 0;
    var debtPenaltyRuns = 0, affairRuns = 0, ageViolations = 0, duplicateEventRuns = 0;
    var oldSchoolAfter59 = 0, marriedCuihunCount = 0;
    var debtEventTotal = 0, debtEventRuns = 0, debtYearTotal = 0, negativeRuns = 0;
    var duplicateEvents = 0, stuckRuns = 0;
    var debtBadRuns = 0, debtRuns = 0, nonDebtBadRuns = 0, nonDebtRuns = 0;
    var longDebtRuns = 0, longDebtBadRuns = 0;
    var missingSalarySettle = 0, wrongSalaryPay = 0, duplicateSalarySettle = 0;
    var salaryPayments = 0, pensionPayments = 0;
    var jumpFailFired = 0, jumpSuccess = 0, jumpFailRuns = 0;
    var unemployedWorkplaceEvents = 0, unemployedJumpLayoffPromote = 0, seekingWhileEmployed = 0;
    var hireCount = 0, fireCount = 0, leaveCount = 0, promoteCount = 0, retireCount = 0;
    var employedYears = 0, unemployedYears = 0, coolingYears = 0, retiredYears = 0;
    var employmentRuns = 0, retirementRuns = 0;
    var eventById = {};
    var affairSeeds = { 77: true, 120: true, 121: true, 132: true, 159: true, 160: true, 161: true, 176: true, 177: true };
    SEEDS.forEach(function (e) { eventById[e.id] = e; });
    T.list.forEach(function (t) { talentOffer[t.id] = 0; talentPick[t.id] = 0; });
    D.endings.forEach(function (e) { endings[e.id] = 0; });
    SEEDS.forEach(function (e) { seedHits[e.seed] = 0; });
    CHAINS.forEach(function (c) { chainHits[c.id] = 0; });

    runs.forEach(function (s) {
      sumAge += s.age;
      // 平均经历只统计年度主事件，不计入工资/养老金等职业系统日志
      sumYears += s.history.filter(function (h) { return h && !h.sys; }).length;
      endings[s.endingId] = (endings[s.endingId] || 0) + 1;
      (s.talentChoices || []).forEach(function (id) { talentOffer[id] = (talentOffer[id] || 0) + 1; });
      (s.extraTalentChoices || []).forEach(function (id) { talentOffer[id] = (talentOffer[id] || 0) + 1; });
      (s.talents || [s.talentId]).forEach(function (id) { if (id) talentPick[id] = (talentPick[id] || 0) + 1; });
      if (s.curseId) curses[s.curseId] = (curses[s.curseId] || 0) + 1;
      if ((s.debtPenalties || 0) > 0) debtPenaltyRuns += 1;
      if (s._stuck) stuckRuns += 1;
      if ((s.debtEventCount || 0) > 0) debtEventRuns += 1;
      if ((s.totalDebtYears || 0) > 0) negativeRuns += 1;
      debtEventTotal += s.debtEventCount || 0;
      debtYearTotal += s.totalDebtYears || 0;
      var hasAffair = (s.affairSeeds || []).length > 0;
      var seen = {};
      var dup = false;
      var married = false;
      var hadJob = false, hadRetire = false, runJumpFail = false;

      // 先收集本局工资/养老金日志的年龄索引
      var salaryLogAges = {}, pensionLogAges = {}, salaryLogCount = {};
      s.history.forEach(function (h) {
        if (!h || h.eventId == null) return;
        if (h.sysType === 'salary') {
          salaryLogAges[h.age] = true;
          salaryLogCount[h.age] = (salaryLogCount[h.age] || 0) + 1;
          if (salaryLogCount[h.age] > 1) duplicateSalarySettle += 1;
        }
        if (h.sysType === 'pension') {
          pensionLogAges[h.age] = true;
          if ((salaryLogCount['p' + h.age] || 0) > 0) duplicateSalarySettle += 1;
          salaryLogCount['p' + h.age] = (salaryLogCount['p' + h.age] || 0) + 1;
        }
      });
      // 逐年职业账本审计：在职必有工资、无业/冷静期必无工资、退休只发养老金
      (s.jobLedger || []).forEach(function (l) {
        if (l.status === '在职') {
          employedYears += 1; hadJob = true;
          if (!l.paid || l.kind !== 'salary' || !salaryLogAges[l.age]) missingSalarySettle += 1;
        } else if (l.status === '无业') {
          unemployedYears += 1;
          if (l.paid) wrongSalaryPay += 1;
        } else if (l.status === '离职冷静期') {
          coolingYears += 1;
          if (l.paid) wrongSalaryPay += 1;
        } else if (l.status === '退休') {
          retiredYears += 1; hadRetire = true;
          if (l.paid && l.kind === 'salary') wrongSalaryPay += 1;
          if (l.paid && l.kind === 'pension') {
            if (!pensionLogAges[l.age]) wrongSalaryPay += 1;
            else pensionPayments += 1;
          }
        }
        if (l.paid && l.kind === 'salary') {
          salaryPayments += 1;
          if (l.status !== '在职') wrongSalaryPay += 1;
        }
        if (l.paid && l.kind === 'pension') {
          if (l.status !== '退休') wrongSalaryPay += 1;
        }
      });
      if (hadJob) employmentRuns += 1;
      if (hadRetire) retirementRuns += 1;

      s.history.forEach(function (h) {
        if (h.seed) seedHits[h.seed] = (seedHits[h.seed] || 0) + 1;
        var hev = eventById[h.eventId];
        if (hev && (affairSeeds[hev.origSeed] || affairSeeds[hev.seed])) hasAffair = true;
        if (h.eventId) {
          if (seen[h.eventId]) { dup = true; duplicateEvents += 1; }
          seen[h.eventId] = true;
          var ev = hev;
          if (ev && !E.ageAllowed(ev, h.age)) ageViolations += 1;
          if (h.age >= 59 && ev && SCHOOL_STAGES[ev.stage]) oldSchoolAfter59 += 1;
          if (married && ev && CUIHUN_RE.test(ev.title + ' ' + (ev.tags || []).join(' '))) marriedCuihunCount += 1;
        }
        // 职业硬过滤审计：以事件触发时（选择前）的职业状态为准
        if (hev && !h.sys && h.jobStatusBefore) {
          if (hev.requiresEmployed && h.jobStatusBefore !== '在职') {
            unemployedWorkplaceEvents += 1;
            if (hev.jobTag === 'jump' || hev.jobTag === 'layoff' || JOB_SPECIFIC_RE.test(hev.title || '')) {
              unemployedJumpLayoffPromote += 1;
            }
          }
          if (hev.requiresSeeking && h.jobStatusBefore !== '无业' && h.jobStatusBefore !== '离职冷静期') {
            seekingWhileEmployed += 1;
          }
          if (hev.requiresRetired && h.jobStatusBefore !== '退休') unemployedWorkplaceEvents += 1;
        }
        if (h.jobChange) {
          if (h.jobChange.type === '入职') hireCount += 1;
          else if (h.jobChange.type === '跳槽') { jumpSuccess += 1; hireCount += 1; }
          else if (h.jobChange.type === '被离职') {
            fireCount += 1;
            if (h.jobChange.cause === 'jump_fail') {
              jumpFailFired += 1; runJumpFail = true;
            }
          } else if (h.jobChange.type === '离职') leaveCount += 1;
          else if (h.jobChange.type === '升职') promoteCount += 1;
          else if (h.jobChange.type === '退休') retireCount += 1;
        }
        (h.flagsAdded || []).forEach(function (f) { if (f === '已婚') married = true; });
        (h.flagsRemoved || []).forEach(function (f) { if (f === '已婚') married = false; });
      });
      if (runJumpFail) jumpFailRuns += 1;
      if (hasAffair) affairRuns += 1;
      if (dup) duplicateEventRuns += 1;
      (s.chainCompleted || []).forEach(function (c) { chainHits[c] = chainHits[c] || 0, chainHits[c] += 1; });
      var isDebtRun = (s.debtEventCount || 0) > 0 || (s.totalDebtYears || 0) > 0;
      if (isDebtRun) { debtRuns += 1; if (BAD_ENDINGS[s.endingId]) debtBadRuns += 1; }
      else { nonDebtRuns += 1; if (BAD_ENDINGS[s.endingId]) nonDebtBadRuns += 1; }
      if ((s.totalDebtYears || 0) >= 8) {
        longDebtRuns += 1;
        if (BAD_ENDINGS[s.endingId]) longDebtBadRuns += 1;
      }
    });

    var jumpTotal = jumpSuccess + jumpFailFired;
    return {
      count: count,
      avgAge: +(sumAge / count).toFixed(1),
      avgYears: +(sumYears / count).toFixed(1),
      endings: endings,
      curses: curses,
      talentOffer: talentOffer,
      talentPick: talentPick,
      seedHits: seedHits,
      chainHits: chainHits,
      debtPenaltyRuns: debtPenaltyRuns,
      debtPenaltyRate: +(debtPenaltyRuns / count * 100).toFixed(1),
      debtPenaltyEvents: debtEventTotal,
      debtPenaltyEventRuns: debtEventRuns,
      debtPenaltyEventRate: +(debtEventRuns / count * 100).toFixed(1),
      debtYearTotal: debtYearTotal,
      negativeRuns: negativeRuns,
      debtCoverage: debtYearTotal ? +(debtEventTotal / debtYearTotal * 100).toFixed(1) : 0,
      debtRuns: debtRuns,
      debtBadEndingRate: debtRuns ? +(debtBadRuns / debtRuns * 100).toFixed(1) : 0,
      nonDebtBadEndingRate: nonDebtRuns ? +(nonDebtBadRuns / nonDebtRuns * 100).toFixed(1) : 0,
      longDebtRuns: longDebtRuns,
      longDebtBadEndingRate: longDebtRuns ? +(longDebtBadRuns / longDebtRuns * 100).toFixed(1) : 0,
      affairRuns: affairRuns,
      affairRate: +(affairRuns / count * 100).toFixed(1),
      oldSchoolAfter59: oldSchoolAfter59,
      marriedCuihunCount: marriedCuihunCount,
      ageViolations: ageViolations,
      duplicateEvents: duplicateEvents,
      duplicateEventRuns: duplicateEventRuns,
      stuckRuns: stuckRuns,
      distinctTalents: Object.keys(talentPick).filter(function (k) { return talentPick[k] > 0; }).length,
      distinctEndings: Object.keys(endings).filter(function (k) { return endings[k] > 0; }).length,
      distinctSeeds: Object.keys(seedHits).filter(function (k) { return seedHits[k] > 0; }).length,
      distinctChains: Object.keys(chainHits).filter(function (k) { return chainHits[k] > 0; }).length,
      // 职业系统统计
      missingSalarySettle: missingSalarySettle,
      wrongSalaryPay: wrongSalaryPay,
      duplicateSalarySettle: duplicateSalarySettle,
      salaryPayments: salaryPayments,
      pensionPayments: pensionPayments,
      jumpFailFired: jumpFailFired,
      jumpSuccess: jumpSuccess,
      jumpFailRate: jumpTotal ? +(jumpFailFired / jumpTotal * 100).toFixed(1) : 0,
      jumpFailRuns: jumpFailRuns,
      unemployedWorkplaceEvents: unemployedWorkplaceEvents,
      unemployedJumpLayoffPromote: unemployedJumpLayoffPromote,
      seekingWhileEmployed: seekingWhileEmployed,
      hireCount: hireCount,
      fireCount: fireCount,
      leaveCount: leaveCount,
      promoteCount: promoteCount,
      retireCount: retireCount,
      employmentRuns: employmentRuns,
      retirementRuns: retirementRuns,
      employedYears: employedYears,
      unemployedYears: unemployedYears,
      coolingYears: coolingYears,
      retiredYears: retiredYears
    };
  }

  global.LIFE_TESTMODE = { run: run };
})(window);
