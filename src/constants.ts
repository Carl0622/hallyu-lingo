import type { FlashcardData, Scenario } from "./types";

export const DRAMA_SCENARIOS: Scenario[] = [
  {
    id: 'coffee_shop',
    title: '咖啡店奇遇',
    description: '点一杯冰美式，并与帅气的咖啡师互动。',
    icon: '☕',
    difficulty: 'Easy',
    initialPrompt: 'Start a roleplay where I am a customer at a trendy Seoul cafe. You are the barista. Ask me what I want to order. Keep sentences simple. Respond in Korean.'
  },
  {
    id: 'chaebol_confrontation',
    title: '财阀对峙',
    description: '与傲慢的继承人正面对峙，据理力争。',
    icon: '👔',
    difficulty: 'Medium',
    initialPrompt: 'Start a roleplay where you are an arrogant Chaebol heir. You just spilled water on me but you are blaming me. Start the conversation dramatically. Respond in Korean.'
  },
  {
    id: 'confession',
    title: '浪漫告白',
    description: '在初雪降临时，向心仪的人表白心意。',
    icon: '❄️',
    difficulty: 'Hard',
    initialPrompt: 'Start a roleplay. We are standing outside, it is the first snow of the year. You are my long-time friend. Ask me why I called you out here. Respond in Korean.'
  },
  {
    id: 'convenience_store',
    title: '深夜便利店',
    description: '在汉江边的便利店煮拉面，偶遇陌生人。',
    icon: '🍜',
    difficulty: 'Easy',
    initialPrompt: 'Start a roleplay. I am at a convenience store by the Han River late at night, trying to figure out how to use the ramyeon machine. You are a friendly stranger helping me. Respond in Korean.'
  },
  {
    id: 'fan_sign',
    title: '偶像签售会',
    description: '终于见到了本命，只有一分钟时间说话！',
    icon: '✨',
    difficulty: 'Medium',
    initialPrompt: 'Start a roleplay. You are a famous K-Pop idol at a fan sign event. I am your fan. Greet me warmly and ask for my name. Respond in Korean.'
  },
  {
    id: 'taxi_driver',
    title: '出租车惊魂',
    description: '司机大叔开得太快了，你需要让他慢一点。',
    icon: '🚕',
    difficulty: 'Easy',
    initialPrompt: 'Start a roleplay. You are a chatty taxi driver in Seoul driving very fast. I am the passenger. Ask me where I am from or why I am in a hurry. Respond in Korean.'
  },
  {
    id: 'historical_drama',
    title: '史剧穿越',
    description: '穿越回朝鲜时代，遇见世子殿下。',
    icon: '🏯',
    difficulty: 'Hard',
    initialPrompt: 'Start a roleplay. Use historical Korean tone (Sageuk tone). You are the Crown Prince and you caught me sneaking into the palace. Demand to know who I am. Respond in Korean.'
  },
  {
    id: 'hospital_scene',
    title: '医院探病',
    description: '主角因为过劳晕倒了，你作为朋友在旁照顾。',
    icon: '🏥',
    difficulty: 'Medium',
    initialPrompt: 'Start a roleplay. I just woke up in a hospital bed after fainting. You are my worried friend sitting next to me. Scold me gently for working too hard. Respond in Korean.'
  }
];

export const BASIC_HANGUL: FlashcardData[] = [
  // Greeting & Basics
  { hangul: '안녕하세요', romaji: 'Annyeonghaseyo', english: '你好', example: '正式问候语', category: '基础' },
  { hangul: '감사합니다', romaji: 'Gamsahamnida', english: '谢谢', example: '正式感谢', category: '基础' },
  { hangul: '죄송합니다', romaji: 'Joesonghamnida', english: '对不起', example: '正式道歉', category: '基础' },
  { hangul: '잠시만요', romaji: 'Jamsimanyo', english: '请稍等/借过', example: '在拥挤的地方使用', category: '基础' },
  { hangul: '네 / 아니요', romaji: 'Ne / Aniyo', english: '是 / 不是', example: '基本回答', category: '基础' },
  { hangul: '몰라요', romaji: 'Mollayo', english: '不知道', example: '回答问题', category: '基础' },
  
  // Drama Emotions
  { hangul: '사랑해요', romaji: 'Saranghaeyo', english: '我爱你', example: '韩剧中常见', category: '情感' },
  { hangul: '보고싶어', romaji: 'Bogosipeo', english: '我想你', example: '表达思念', category: '情感' },
  { hangul: '미안해', romaji: 'Mianhae', english: '对不起 (非敬语)', example: '朋友间使用', category: '情感' },
  { hangul: '가지마', romaji: 'Gajima', english: '不要走', example: '戏剧性的离别场景', category: '情感' },
  { hangul: '제발', romaji: 'Jebal', english: '拜托/求你了', example: '请求或祈祷', category: '情感' },
  { hangul: '행복해', romaji: 'Haengbokhae', english: '我很幸福', example: '开心的时候', category: '情感' },
  { hangul: '슬퍼요', romaji: 'Seulpeoyo', english: '我很伤心', example: '悲伤的时候', category: '情感' },
  
  // Common Slang & Exclamations
  { hangul: '대박', romaji: 'Daebak', english: '大发 (厉害/震惊)', example: '感叹某事很棒', category: '口语' },
  { hangul: '진짜?', romaji: 'Jinjja?', english: '真的吗？', example: '表示惊讶', category: '口语' },
  { hangul: '화이팅', romaji: 'Hwaiting', english: '加油', example: '鼓励对方', category: '口语' },
  { hangul: '헐', romaji: 'Heol', english: '晕/天哪', example: '无语或惊讶', category: '口语' },
  { hangul: '콜', romaji: 'Call', english: '成交/好', example: '答应提议', category: '口语' },
  { hangul: '죽을래?', romaji: 'Jugeullae?', english: '想死吗？', example: '开玩笑或生气', category: '口语' },
  { hangul: '아이구', romaji: 'Aigoo', english: '哎哟', example: '叹气或感叹', category: '口语' },

  // Daily Life
  { hangul: '배고파', romaji: 'Baegopa', english: '我饿了', example: '吃饭前', category: '生活' },
  { hangul: '주세요', romaji: 'Juseyo', english: '请给我...', example: '点餐时使用', category: '生活' },
  { hangul: '얼마예요?', romaji: 'Eolmayeyo?', english: '多少钱？', example: '购物时', category: '生活' },
  { hangul: '어디야?', romaji: 'Eodiya?', english: '在哪儿？', example: '打电话时常用', category: '生活' },
  { hangul: '집에 가고 싶어', romaji: 'Jibe gago sipeo', english: '我想回家', example: '累的时候', category: '生活' },
  { hangul: '빨리빨리', romaji: 'Ppalli ppalli', english: '快点快点', example: '催促', category: '生活' },

  // Relationships
  { hangul: '오빠', romaji: 'Oppa', english: '哥哥', example: '女生对年长男性', category: '称呼' },
  { hangul: '언니', romaji: 'Eonni', english: '姐姐', example: '女生对年长女性', category: '称呼' },
  { hangul: '형', romaji: 'Hyeong', english: '哥', example: '男生对年长男性', category: '称呼' },
  { hangul: '누나', romaji: 'Nuna', english: '姐', example: '男生对年长女性', category: '称呼' },
  { hangul: '친구', romaji: 'Chingu', english: '朋友', example: '同龄人', category: '称呼' },
  { hangul: '선배님', romaji: 'Sunbaenim', english: '前辈', example: '学校或职场', category: '称呼' },

  // Drama Tropes
  { hangul: '어떡해', romaji: 'Eotteokhae', english: '怎么办', example: '遇到麻烦时', category: '韩剧梗' },
  { hangul: '약속', romaji: 'Yaksok', english: '约定/承诺', example: '拉钩钩', category: '韩剧梗' },
  { hangul: '왜?', romaji: 'Wae?', english: '为什么？', example: '询问原因', category: '韩剧梗' },
  { hangul: '괜찮아', romaji: 'Gwaenchana', english: '没关系/还好吗', example: '安慰', category: '韩剧梗' },
  { hangul: '안돼', romaji: 'Andwae', english: '不行/不可以', example: '强烈拒绝', category: '韩剧梗' },
  { hangul: '잠깐만', romaji: 'Jamkkanman', english: '等一下', example: '让人稍等', category: '韩剧梗' },
  { hangul: '너 미쳤어?', romaji: 'Neo michyeosseo?', english: '你疯了吗？', example: '吵架时', category: '韩剧梗' },
  { hangul: '첫눈', romaji: 'Cheotnun', english: '初雪', example: '浪漫的象征', category: '韩剧梗' },
  { hangul: '운명', romaji: 'Unmyeong', english: '命运', example: '命中注定', category: '韩剧梗' }
];