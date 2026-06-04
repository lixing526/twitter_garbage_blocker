// 混合型黑名单阵列（支持纯字符串，也支持高阶正则表达式）
const BAD_RULES: (string | RegExp)[] = [
  "同城", "找主人", "找个搭子", "速约", "小狗想", "小狗求", "昼夜不拒", "真实资源", "真实可靠约", "固炮", "找炮友", "全天可约", "主页看", "主页进", "约炮", "看主页", "sao货", "太涩", "太澀", "她骚", "sao的很", "好寂寞", "想被满足", "想被爱", "找人疼", "好想要", "来陪陪我", "大弟弟", "有弟弟", "蹲一个", "来领我", "破处", "疼人的哥哥", "附近的哥哥", "附近的DD", "处男免费", "单男", "chu男", "免费曰p", "就她主页", "就她的主页", "体制内护士", "体制内老师", "体制内老湿", "附近的来", "线下", "寻男大", "玩车震", "我不行了", "想被操", "爱野站", "大兄妹", "已探路", "就是返差", "曰炮平台",

  // 动态跨度正则（全面绞杀高仿搭讪流）
  /有空.*难受/,
  /[点看](?:击|我|进|去|看)?主页/,
  /陪我.*在线/,

  // 3. 特征符号流
  /[🗺️📍同城].*空降/
];

// 2. 视觉污染（空白+Emoji霸屏）检测算法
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

/**
 * 💡 新增封装：立体敏感词雷达核心算法
 * @param fullAuditText 拼接后的待审查全文本 (用户昵称 + 账号 + 推文)
 * @param tweetText 纯推文内容（用来做正则的字数限制判定）
 * @returns 如果命中，返回匹配到的规则名称或正则字符串；没命中则返回 null
 */
function matchBadRules(fullAuditText: string, tweetText: string): string | null {
  for (const rule of BAD_RULES) {
    if (typeof rule === "string") {
      // 1. 普通字符串直接包含判断
      if (fullAuditText.includes(rule)) {
        return rule;
      }
    } else if (rule instanceof RegExp) {
      // 2. 正则表达式判断
      if (rule.test(fullAuditText)) {
        // 结合短句限制：推文内容字数 <= 30 时引爆
        const visualLength = Array.from(tweetText).length;
        if (visualLength <= 30) {
          return rule.toString();
        }
      }
    }
  }
  return null; // 干净安全，未命中
}

// ==========================================
// 3. 核心屏蔽函数：稳健服务器级拉黑版
// ==========================================
async function performBlock(tweetElement: HTMLElement) {
  const caretBtn = tweetElement.querySelector('[data-testid="caret"]') as HTMLElement;
  if (!caretBtn) return;

  // 1. 点开下拉菜单
  caretBtn.click();
  // 给 X 的 React 前端 150ms 时间把菜单渲染出来，不能再快了
  await new Promise(resolve => setTimeout(resolve, 150)); 

  const menuItems = document.querySelectorAll('[data-testid="Dropdown"] [role="menuitem"]');
  let blockBtn: HTMLElement | null = null;

  menuItems.forEach((item) => {
    const text = item.textContent || "";
    if (text.includes("Block @") || text.includes("屏蔽 @")) {
      blockBtn = item as HTMLElement;
    }
  });

  if (blockBtn) {
    // 2. 点击菜单里的“屏蔽 @xxx”
    (blockBtn as HTMLElement).click();
    
    // 3. 强力轮询：给弹窗 150ms 渲染时间，然后死等那个红色的确认按钮
    await new Promise(resolve => setTimeout(resolve, 150));

    // 全网页暴力搜索，管它在哪个阴暗的 Portal 层，只要字是对的就揪出来
    let confirmBtn: HTMLElement | null = null;
    const allButtons = document.querySelectorAll('button, [role="button"]');
    allButtons.forEach((btn) => {
      const text = btn.textContent || "";
      if (text.trim() === "屏蔽" || text.trim() === "Block") {
        confirmBtn = btn as HTMLElement;
      }
    });

    if (confirmBtn) {
      // 4. 真正给服务器发送 Block 请求的关键一脚！
      (confirmBtn as HTMLElement).click();
      console.log("【助手】服务器端拉黑成功，垃圾已彻底清除！");
    } else {
      // 如果因为卡顿错过了，尝试点一下键盘 Esc 键或者再次点箭头，把卡住的弹窗关掉，防止死锁
      caretBtn.click();
    }
  } else {
    caretBtn.click(); // 没找到菜单就关掉
  }
}

// ==========================================
// 防风控安全排队系统（速度微调平衡版）
// ==========================================
const blockQueue: HTMLElement[] = []; 
let isProcessingQueue = false;         

async function processBlockQueue() {
  if (isProcessingQueue || blockQueue.length === 0) return;

  isProcessingQueue = true;

  while (blockQueue.length > 0) {
    const nextTweet = blockQueue.shift(); 
    if (nextTweet) {
      try {
        await performBlock(nextTweet);
      } catch (e) {
        console.error("【安全卫士】执行异常:", e);
      }

      // 🚨 黄金平衡参数：屏蔽完一个后，稳稳地等待 400 毫秒
      // 既能让弹窗像幻影一样啪啪啪快速闪过自动关闭，又能确保异步网络请求安全发给 Twitter 服务器
      await new Promise(resolve => setTimeout(resolve, 400));
    }
  }

  isProcessingQueue = false;
}

// ==========================================
// 4. 立体防御版扫描函数（融合用户属性与文本内容）
// ==========================================
function scanTweets() {
  const tweets = document.querySelectorAll('[data-testid="tweet"]');

  tweets.forEach((tweet) => {
    const tweetElement = tweet as HTMLElement;

    if (tweetElement.dataset.processed === "true") return;

    // A. 抓取发帖人的账号昵称区域（这里往往包含了用户的各种隐藏描述和链接文本）
    const userNameElement = tweetElement.querySelector('[data-testid="User-Name"]');
    const userNameText = userNameElement ? userNameElement.textContent || "" : "";

    // 额外安全网：把用户名周围所有能抓到的文本（比如有些人在名字后面加的狗头后缀）都揉进来
    const userCombinedInfo = userNameElement ? ((userNameElement as HTMLElement).innerText || "") : "";

    // B. 抓取推文内容
    const tweetTextElement = tweetElement.querySelector('[data-testid="tweetText"]');
    const tweetText = tweetTextElement ? tweetTextElement.textContent || "" : "";

    // C. 上下文判定（防止主贴误杀视觉污染）
    const isReplyContext =
      tweetElement.querySelector('[data-testid="tweetText"]')?.previousElementSibling?.textContent?.includes("Replying to") ||
      tweetElement.querySelector('[data-testid="tweetText"]')?.previousElementSibling?.textContent?.includes("回复") ||
      !!tweetElement.querySelector('[data-testid="reply"]');

    // D. 【核心升级】立体敏感词审查
    // 拼接用户全称、账号和推文内容，交由雷达扫描
    const fullAuditText = `${userCombinedInfo} || ${userNameText} || ${tweetText}`;
    const matchedRuleName = matchBadRules(fullAuditText, tweetText);
    const hasBadWord = matchedRuleName !== null;

    // E. 视觉排版污染审查
    const hasVisualPollution = isReplyContext && isVisualPollution(tweetText);

    if (hasBadWord || hasVisualPollution) {
      // 视觉上立刻蒸发
      tweetElement.dataset.processed = "true";
      tweetElement.style.display = "none";

      const reason = hasBadWord ? `个人资料/推文中匹配到敏感词【${matchedRuleName}】` : "评论区霸屏污染";
      console.log(`【助手】检测到${reason}，已在视觉上拦截！送入后台排队拉黑...`);

      // 送入防封排队系统
      blockQueue.push(tweetElement);
      processBlockQueue();
    }
  });
}

// 5. 监听 Twitter 页面滚动
const observer = new MutationObserver(() => {
  // 只在进入推文主页后扫描
  if (window.location.href.includes('/status/')) {
    scanTweets();
  }
});

// 启动监听
observer.observe(document.body, { childList: true, subtree: true });
console.log("【助手】Twitter 垃圾清理助手已启动（已支持账号关键字过滤）...");

(window as any).matchBadRules = matchBadRules;