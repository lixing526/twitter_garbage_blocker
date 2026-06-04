// tests/content.test.ts
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

// 引入真正的核心业务代码！
// import { isVisualPollution, matchBadRules } from '../src/content';
// 💡 核心魔法：不直接 import，而是用 fs 把编译后的 js 文件读成文本字符串
const jsPath = path.resolve(__dirname, '../dist/content.js'); // 👈 这里换成你 tsc 编译出来的 js 实际路径
const jsCode = fs.readFileSync(jsPath, 'utf8');
// 通过在文本后面拼接一句真正的执行，强行暴露出我们需要测试的函数
const getMatchBadRules = (): Function => {
  // 利用 new Function 构造一个沙箱环境，执行这段代码并返回该函数
  // 这样就能在完全不污染生产环境代码的前提下，精准测到里面的私有函数
  const sandbox = new Function(`${jsCode}; return window.matchBadRules;`);
  return sandbox();
};
const getIsVisualPollution = (): Function => {
  // 利用 new Function 构造一个沙箱环境，执行这段代码并返回该函数
  // 这样就能在完全不污染生产环境代码的前提下，精准测到里面的私有函数
  const sandbox = new Function(`${jsCode}; return isVisualPollution;`);
  return sandbox();
};

describe('垃圾排版过滤算法测试', () => {
    // 动态拿到函数大脑
    const matchBadRules = getMatchBadRules();
    const isVisualPollution = getIsVisualPollution();

    it('空白+稀疏字符+Emoji霸屏（应该被拦截）', () => {
        const badText = `w     
                        
                               95
                                                         i`;

        expect(isVisualPollution(badText)).toBe(true);
    });
    it('纯 Emoji 竖排刷屏（应该被拦截）', () => {
        const badText = `💎
💎🍕💓
💎🍕
💎
💓`;

        expect(isVisualPollution(badText)).toBe(true);
    });
    it('带隐形不换行空格的变态排版（刚才的漏网之鱼，应该被拦截）', () => {
        const badText = `🙂V     
                🧹        
                               18🧸
                😂                                         
😁e`;

        expect(isVisualPollution(badText)).toBe(true);
    });
    it('无空格的纯植物符号竖排流（最新漏网之鱼）', () => {
        const badText = `🎄🌹
🍁
🪴⭐️
🌴`;

        expect(isVisualPollution(badText)).toBe(true);
    });
    it('应当精准拦截空白霸屏的黄推格式', () => {
        const badText = "有空吗\n\n\n📍同城";

        expect(isVisualPollution(badText)).toBe(true);
    });
    it('应当通过正则拦截有空难受流，且受30字限制', () => {
        // 场景 A：短句，必须拦截
        const shortTweet = "有没有人有空啊，心里好难受";
        expect(matchBadRules(shortTweet, shortTweet)).toContain("有空.*难受");

        // 场景 B：长文里刚好撞了这两个词，放行（返回 null）
        const longTweet = "今天好不容易有空，看了一部关于心理健康的纪录片，里面的主人公过得很悲伤，看着让人心里挺难受的，希望大家都能被世界温柔以待。";
        expect(matchBadRules(longTweet, longTweet)).toBeNull();
    });

    it('应当放行正常人类的长句日常', () => {
        const goodText = "今天写代码遇到了一个特别奇怪的Bug\n折腾了两个小时才搞定\n前端的组件生命周期真是让人头大\n准备下班回家陪老婆孩子了";
        expect(isVisualPollution(goodText)).toBe(false);
    });
});