// 1. 把你最新的算法复制过来（保持与 content.ts 一致）
function isVisualPollution(text: string): boolean {
  // 1. 统计原始文本中的总换行数
  const breakLinesCount = (text.match(/\n/g) || []).length;
  
  // 如果换行少于 3 次（总共不到 4 行），直接放行
  if (breakLinesCount < 3) return false;

  // 2. 极限清洗掉全文本里所有的可见、不可见空格
  const cleanedText = text
    .replace(/[\s\u2000-\u200F\u3000\u00A0\u2028\u2029\uFEFF]/g, '')
    .replace(/[\u200B-\u200D\u2060]/g, '');

  // 3. 【核心修正】用 Array.from 规避 JS 的 Emoji 长度陷阱
  // 这样无论它是汉字、英文字母，还是 💎 🍕 💓，在代码眼里都精准地只算作“1 个字”
  const totalVisualChars = Array.from(cleanedText).length;

  // 4. 全杀判定：
  // 换行次数 >= 3（即至少 4 行），且全文本洗干净后，肉眼可见的字符总数不超过 12 个
  // 正常人发 4 行字，哪怕每行只打两个字（比如“救命\n怎么\n这么\n热啊”），总字数也轻易超过 8-10 个
  // 只有恶意刷屏引流的，才会用两三个字符（或纯符号）就疯狂换行
  if (totalVisualChars <= 12) {
    return true; 
  }

  return false;
}

// ==========================================
// 2. 自动化单元测试运行器
// ==========================================
const testCases = [
  {
    name: "第一种：空白+稀疏字符+Emoji霸屏（应该被拦截）",
    input: `w     
                        
                               95
                                                         i`,
    expected: true
  },
  {
    name: "第二种：纯 Emoji 竖排刷屏（应该被拦截）",
    input: `💎
💎🍕💓
💎🍕
💎
💓`,
    expected: true
  },
  {
    name: "第三种：带隐形不换行空格的变态排版（刚才的漏网之鱼，应该被拦截）",
    input: `🙂V     
                🧹        
                               18🧸
                😂                                         
😁e`,
    expected: true
  },
  {
    name: "第四种：无空格的纯植物符号竖排流（最新漏网之鱼）",
    input: `🎄🌹
🍁
🪴⭐️
🌴`,
    expected: true
  },
  {
    name: "正常安全用例：普通人的吐槽和排版（应该放行，返回 false）",
    input: "今天天气真好！\n准备去吃个火锅\n有人一起吗？\n😋😋😋",
    expected: false
  }
];

function runTests() {
  console.log("🧪 开始运行 isVisualPollution 算法测试...\n");
  let passedCount = 0;

  testCases.forEach((tc, index) => {
    const result = isVisualPollution(tc.input);
    const isPassed = result === tc.expected;

    if (isPassed) {
      console.log(`✅ [用例 ${index + 1}] 通过: ${tc.name}`);
      passedCount++;
    } else {
      console.error(`❌ [用例 ${index + 1}] 失败: ${tc.name}`);
      console.error(`   预期结果: ${tc.expected}, 实际得到: ${result}\n`);
    }
  });

  console.log(`\n📊 测试结束：${passedCount}/${testCases.length} 通过。`);
}

// 执行测试
runTests();