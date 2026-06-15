import xiyoujiQuestions from './xiyouji.js';

export const questionData = {
  '西游记': xiyoujiQuestions,
};

export const novels = [
  {
    id: '西游记',
    name: '西游记',
    available: true,
    themeColor: '#C84B31',
    description: '唐三藏西天取经的故事',
  },
  {
    id: '三国演义',
    name: '三国演义',
    available: false,
    themeColor: '#4A6FA5',
    description: '即将开放',
  },
  {
    id: '红楼梦',
    name: '红楼梦',
    available: false,
    themeColor: '#8B4513',
    description: '即将开放',
  },
  {
    id: '水浒传',
    name: '水浒传',
    available: false,
    themeColor: '#2D6A6A',
    description: '即将开放',
  },
];

export const difficultyColors = {
  '初级': '#4CAF50',
  '中级': '#FF9800',
  '高级': '#E57373',
};

export const categoryColors = {
  '作品简介': '#78909C',
  '取经团队': '#42A5F5',
  '妖魔鬼怪': '#AB47BC',
  '神佛': '#FFD54F',
  '法宝法术': '#26A69A',
  '经典回目': '#EF5350',
  '八十一难': '#EC407A',
  '作品情节': '#5C6BC0',
  '作品地理': '#66BB6A',
  '家族/势力关系': '#FFA726',
  '绰号/外号': '#7E57C2',
  '文学文化常识': '#26C6DA',
};
