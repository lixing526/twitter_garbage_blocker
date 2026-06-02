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

// 3. 核心屏蔽函数：模拟人工点击
async function performBlock(tweetElement: HTMLElement) {
  const caretBtn = tweetElement.querySelector('[data-testid="caret"]') as HTMLElement;
  if (!caretBtn) return;

  caretBtn.click();
  await new Promise(resolve => setTimeout(resolve, 200));

  const menuItems = document.querySelectorAll('[data-testid="Dropdown"] [role="menuitem"]');
  let blockBtn: HTMLElement | null = null;

  menuItems.forEach((item) => {
    const text = item.textContent || "";
    if (text.includes("Block @") || text.includes("屏蔽 @")) {
      blockBtn = item as HTMLElement;
    }
  });

  if (blockBtn) {
    (blockBtn as HTMLElement).click();
    await new Promise(resolve => setTimeout(resolve, 200));

    const confirmBtn = document.querySelector('[data-testid="confirmationSheetConfirm"]') as HTMLElement;
    if (confirmBtn) {
      confirmBtn.click();
      console.log("【助手】成功自动屏蔽了一个垃圾账号！");
    }
  } else {
    caretBtn.click();
  }
}

// ==========================================
// 新增：防风控安全排队系统
// ==========================================
const blockQueue: HTMLElement[] = []; // 屏蔽等待队列
let isProcessingQueue = false;         // 锁，确保同一时间只有一个拉黑任务在走流程

// 消费者：严格控制手速，每隔 3.5 秒才真正屏蔽一个
async function processBlockQueue() {
  if (isProcessingQueue || blockQueue.length === 0) return;

  isProcessingQueue = true;

  while (blockQueue.length > 0) {
    const nextTweet = blockQueue.shift(); // 像排队一样取出一个
    if (nextTweet) {
      try {
        // 执行原本的 performBlock（里面包含点击菜单、确认屏蔽的逻辑）
        await performBlock(nextTweet);
        console.log(`【安全卫士】已安全屏蔽 1 个账号。剩余排队任务: ${blockQueue.length} 个`);
      } catch (e) {
        console.error("【安全卫士】屏蔽执行失败:", e);
      }

      // 🚨 核心防封防线：屏蔽完一个后，强制让插件在后台“闭眼休息” 3 到 5 秒
      // 模拟人类看完下一条推特的正常时间差，彻底晃过 X 的自动化风控
      const randomDelay = 500 + Math.random() * 2000;
      await new Promise(resolve => setTimeout(resolve, randomDelay));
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
    const userCombinedInfo = userNameElement ? (userNameElement as HTMLElement).innerText : "";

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
    let hasBadWord = false;
    let matchedRuleName = "";
    const fullAuditText = `${userCombinedInfo} || ${userNameText} || ${tweetText}`;
    for (const rule of BAD_RULES) {
      if (typeof rule === "string") {
        // A. 如果是普通字符串，直接包含判断
        if (fullAuditText.includes(rule)) {
          hasBadWord = true;
          matchedRuleName = rule;
          break;
        }
      } else if (rule instanceof RegExp) {
        // B. 如果是正则表达式【核心换脑处】
        // 1. 先用正则探测文本是否命中特征
        if (rule.test(fullAuditText)) {
          // 2. 结合你的“短句限制”：为了防止误杀正常长文，只有在推文总字数极短（比如 <= 30 字）时才引爆拦截
          // 这里推文长度我们看纯推文内容（tweetText）即可
          const visualLength = Array.from(tweetText).length;

          if (visualLength <= 30) {
            hasBadWord = true;
            matchedRuleName = rule.toString(); // 记录是哪个正则抓到的
            break;
          }
        }
      }
    }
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
  scanTweets();
});

// 启动监听
observer.observe(document.body, { childList: true, subtree: true });
console.log("【助手】Twitter 垃圾清理助手已启动（已支持账号关键字过滤）...");