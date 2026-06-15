/**
 * Fisher-Yates shuffle algorithm
 * @param {any[]} array
 * @returns {any[]}
 */
export function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Select questions based on difficulty ratio
 * @param {import('../types').Question[]} questions
 * @param {number} count
 * @param {{ junior: number, middle: number, senior: number }} ratio
 * @returns {import('../types').Question[]}
 */
export function selectQuestionsByDifficulty(questions, count, ratio = { junior: 4, middle: 3, senior: 3 }) {
  const juniorQuestions = questions.filter(q => q.difficulty === '初级');
  const middleQuestions = questions.filter(q => q.difficulty === '中级');
  const seniorQuestions = questions.filter(q => q.difficulty === '高级');

  const targetCounts = {
    初级: Math.min(ratio.junior, juniorQuestions.length),
    中级: Math.min(ratio.middle, middleQuestions.length),
    高级: Math.min(ratio.senior, seniorQuestions.length),
  };

  // If total is less than count, fill with available questions from other difficulties
  let totalSelected = targetCounts['初级'] + targetCounts['中级'] + targetCounts['高级'];
  if (totalSelected < count) {
    const allAvailable = [...juniorQuestions, ...middleQuestions, ...seniorQuestions];
    const alreadySelected = new Set();
    alreadySelected.add(...juniorQuestions.slice(0, targetCounts['初级']).map(q => q.id));
    alreadySelected.add(...middleQuestions.slice(0, targetCounts['中级']).map(q => q.id));
    alreadySelected.add(...seniorQuestions.slice(0, targetCounts['高级']).map(q => q.id));

    const remaining = allAvailable.filter(q => !alreadySelected.has(q.id));
    const needed = count - totalSelected;
    const shuffledRemaining = shuffleArray(remaining);
    targetCounts['初级'] += Math.min(needed, juniorQuestions.length - targetCounts['初级']);
    totalSelected = targetCounts['初级'] + targetCounts['中级'] + targetCounts['高级'];
    if (totalSelected < count) {
      targetCounts['中级'] += Math.min(needed - (juniorQuestions.length - targetCounts['初级']), middleQuestions.length - targetCounts['中级']);
    }
  }

  const selected = [
    ...shuffleArray(juniorQuestions).slice(0, targetCounts['初级']),
    ...shuffleArray(middleQuestions).slice(0, targetCounts['中级']),
    ...shuffleArray(seniorQuestions).slice(0, targetCounts['高级']),
  ];

  return shuffleArray(selected);
}

/**
 * Exclude recently shown questions
 * @param {import('../types').Question[]} questions
 * @param {number[]} recentIds
 * @returns {import('../types').Question[]}
 */
export function excludeRecentQuestions(questions, recentIds) {
  if (!recentIds || recentIds.length === 0) return questions;
  const recentSet = new Set(recentIds);
  return questions.filter(q => !recentSet.has(q.id));
}

/**
 * Get encouragement text based on correct rate
 * @param {number} correctRate - 0 to 100
 * @returns {string}
 */
export function getEncouragementText(correctRate) {
  if (correctRate === 100) return '太厉害了！全对！';
  if (correctRate >= 80) return '太厉害了！继续保持！';
  if (correctRate >= 60) return '不错哦！继续加油！';
  if (correctRate >= 40) return '还行，再接再厉！';
  return '别灰心，多看看解析吧！';
}

/**
 * Format duration in milliseconds to readable string
 * @param {number} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) {
    return `${seconds}秒`;
  }
  return `${minutes}分${remainingSeconds}秒`;
}
