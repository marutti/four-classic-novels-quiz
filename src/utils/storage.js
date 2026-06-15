const STORAGE_KEYS = {
  RECENT_QUESTIONS: 'quiz_recent_questions',
  STATS: 'quiz_stats',
};

const MAX_RECENT_ROUNDS = 3;

export const storage = {
  getRecentQuestions() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECENT_QUESTIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addRecentQuestions(questionIds) {
    try {
      const recent = this.getRecentQuestions();
      recent.push(questionIds);
      if (recent.length > MAX_RECENT_ROUNDS) {
        recent.shift();
      }
      localStorage.setItem(STORAGE_KEYS.RECENT_QUESTIONS, JSON.stringify(recent));
    } catch {
      // localStorage not available
    }
  },

  getStats() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STATS);
      return data ? JSON.parse(data) : {
        totalRounds: 0,
        completedRounds: 0,
        totalQuestionsAnswered: 0,
        totalCorrect: 0,
        questionStats: {},
        replayCount: 0,
        shareCount: 0,
      };
    } catch {
      return {
        totalRounds: 0,
        completedRounds: 0,
        totalQuestionsAnswered: 0,
        totalCorrect: 0,
        questionStats: {},
        replayCount: 0,
        shareCount: 0,
      };
    }
  },

  recordQuestionAnswer(questionId, isCorrect, timeSpent) {
    try {
      const stats = this.getStats();
      if (!stats.questionStats[questionId]) {
        stats.questionStats[questionId] = { times: 0, correct: 0, totalTime: 0 };
      }
      stats.questionStats[questionId].times++;
      stats.questionStats[questionId].totalTime += timeSpent;
      if (isCorrect) {
        stats.questionStats[questionId].correct++;
      }
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch {
      // localStorage not available
    }
  },

  recordRoundStart() {
    try {
      const stats = this.getStats();
      stats.totalRounds++;
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch {
      // localStorage not available
    }
  },

  recordRoundComplete(correctCount, totalQuestions) {
    try {
      const stats = this.getStats();
      stats.completedRounds++;
      stats.totalQuestionsAnswered += totalQuestions;
      stats.totalCorrect += correctCount;
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch {
      // localStorage not available
    }
  },

  recordReplay() {
    try {
      const stats = this.getStats();
      stats.replayCount++;
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch {
      // localStorage not available
    }
  },

  recordShare() {
    try {
      const stats = this.getStats();
      stats.shareCount++;
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch {
      // localStorage not available
    }
  },
};
