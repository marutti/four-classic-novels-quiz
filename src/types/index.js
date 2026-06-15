/**
 * @typedef {'西游记' | '三国演义' | '红楼梦' | '水浒传'} Novel
 * @typedef {'作品简介' | '人物' | '作品情节' | '绰号/外号' | '家族/势力关系' | '作品地理' | '文学文化常识' | '取经团队' | '妖魔鬼怪' | '神佛' | '法宝法术' | '经典回目' | '八十一难' | '战役' | '谋略' | '礼仪称谓' | '衣食住行娱乐' | '诗词判词' | '官职' | '武器兵刃'} Category
 * @typedef {'初级' | '中级' | '高级'} Difficulty
 */

/**
 * @typedef {Object} Question
 * @property {number} id
 * @property {Novel} novel
 * @property {Category} category
 * @property {Difficulty} difficulty
 * @property {string} question
 * @property {string[]} options
 * @property {string} answer
 * @property {string} brief
 * @property {string} detail
 */

/**
 * @typedef {Object} QuizConfig
 * @property {Novel[]} selectedNovels
 * @property {number} questionCount
 */

/**
 * @typedef {Object} QuizState
 * @property {Question[]} questions
 * @property {number} currentIndex
 * @property {string[]} userAnswers
 * @property {boolean} showFeedback
 * @property {number} startTime
 */

/**
 * @typedef {Object} QuizResult
 * @property {number} totalQuestions
 * @property {number} correctCount
 * @property {Question[]} questions
 * @property {string[]} userAnswers
 * @property {number} duration
 */

/**
 * @typedef {Object} NovelOption
 * @property {Novel} id
 * @property {string} name
 * @property {boolean} available
 * @property {string} themeColor
 */
