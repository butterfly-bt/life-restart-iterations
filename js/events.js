/* 100 个年度事件种子汇总表（按阶段分组，玩法引擎统一读取） */
(function (global) {
  'use strict';
  var all = [].concat(
    global.LIFE_EVENTS_CHILD || [],
    global.LIFE_EVENTS_SCHOOL || [],
    global.LIFE_EVENTS_YOUNG || [],
    global.LIFE_EVENTS_MID || [],
    global.LIFE_EVENTS_OLD || []
  );
  global.LIFE_SEED_EVENTS = all;
})(window);
