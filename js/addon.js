/* 追加 200 个年度事件种子汇总（全局种子 #101-#300，原种子编号保留在 origSeed） */
(function (global) {
  'use strict';
  var added = [].concat(
    global.LIFE_ADDON_CHILD || [],
    global.LIFE_ADDON_PRIMARY || [],
    global.LIFE_ADDON_MIDDLE || [],
    global.LIFE_ADDON_YOUNG || [],
    global.LIFE_ADDON_MID || [],
    global.LIFE_ADDON_LATE || [],
    global.LIFE_ADDON_OLD || [],
    global.LIFE_ADDON_JOB || []
  );
  global.LIFE_ADDON_EVENTS = added;
  global.LIFE_SEED_EVENTS = (global.LIFE_SEED_EVENTS || []).concat(added);
})(window);
