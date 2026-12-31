/* 追加事件标准对象构造助手：仅生成与原有事件完全一致的声明式数据表 */
(function (global) {
  'use strict';
  var A = global.LIFE_ADDON_LIB = {};
  A.e = function (seed, stage, title, minAge, maxAge, tags, text, require, options) {
    return {
      seed: 100 + seed, origSeed: seed, stage: stage,
      id: 'a' + String(seed).padStart(3, '0'), title: title,
      minAge: minAge, maxAge: maxAge, weight: 3, tags: tags || [],
      require: require || null, text: text,
      options: options.map(function (o, i) { o.id = 'abc'[i]; return o; })
    };
  };
  A.o = function (label, seedTag, tags, check, success, fail) {
    // 有检定但未显式写失败分支时，补一条通用的轻度受挫结算，保证检定失败必有结果
    if (check && !fail) {
      fail = {
        text: '这一步没按预想走顺，你没能一次拿稳，只好放缓节奏，把余下的事慢慢理顺。',
        mood: -2, tags: (tags || []).slice(0, 1)
      };
    }
    var o = { label: label, seedTag: seedTag, tags: tags || [], check: check || null, success: success };
    if (fail) o.fail = fail;
    return o;
  };
})(window);
