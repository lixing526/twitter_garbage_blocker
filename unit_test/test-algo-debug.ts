function isVisualPollutionDebug(text: string): boolean {
  const lines = text.split('\n');
  console.log(`\n=== 🕵️‍♂️ 文本拆解探针启动 (总行数: ${lines.length}) ===`);
  
  if (lines.length < 4) {
    console.log("❌ 失败原因: 总行数竟然少于 4 行！");
    return false;
  }

  let suspectLinesCount = 0;

  lines.forEach((line, index) => {
    // 极限清洗
    const cleanedLine = line
      .replace(/[\s\u2000-\u200F\u3000\u00A0\u2028\u2029\uFEFF]/g, '')
      .replace(/[\u200B-\u200D\u2060]/g, '');

    // 打印这一行的原始状态和清洗后的状态
    console.log(`第 ${index + 1} 行:`);
    console.log(`  [-原内容-]: "${line}"`);
    console.log(`  [-清洗后-]: "${cleanedLine}" (长度: ${cleanedLine.length})`);

    if (cleanedLine.length === 0) {
      console.log(`  [-> 结果]: 纯空行，跳过`);
      return;
    }

    if (cleanedLine.length <= 5) {
      suspectLinesCount++;
      console.log(`  [-> 结果]: ✅ 命中嫌疑！当前累计嫌疑行数: ${suspectLinesCount}`);
    } else {
      console.log(`  [-> 结果]: ❌ 放行（字数超标）`);
    }
  });

  console.log(`=== 🕵️‍♂️ 探针结束 (最终嫌疑行数: ${suspectLinesCount}) ===\n`);
  return suspectLinesCount >= 4;
}

// 你的用例 1 原始文本
const input1 = `w     
                        
                               95
                                                         i`;

console.log("运行结果:", isVisualPollutionDebug(input1));