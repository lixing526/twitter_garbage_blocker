// 1. 扩充后的敏感词库：无论是账号昵称还是推文内容包含这些，都会被屏蔽
const BAD_WORDS = [
  "同城", "找主人", "找个搭子", "速约", "小狗想", "小狗求", "昼夜不拒", "真实资源", "真实可靠约", "固炮", "找炮友", "全天可约", "点主页", "点击主页", "点我主页", "看我主页", "主页看", "主页进", "约炮", "看主页", "sao货", "太涩", "她骚", "sao的很", "好寂寞", "想被满足", "想被爱", "找人疼", "好想要", "来陪陪我", "大弟弟", "有弟弟", "蹲一个", "来领我", "破处", "疼人的哥哥", "附近的哥哥", "附近的DD", "处男免费", "单男", "chu男", "免费曰p", "就她主页", "就她的主页", "体制内护士", "体制内老师", "体制内老湿", "附近的来", "线下", "寻男大", "玩车震", "我不行了", "想被操", "爱野站", "大兄妹", "已探路", "就是返差"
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
      const randomDelay = 3000 + Math.random() * 2000; 
      await new Promise(resolve => setTimeout(resolve, randomDelay));
    }
  }
  
  isProcessingQueue = false;
}


// ==========================================
// 4. 完美融合防封机制的扫描函数
// ==========================================
function scanTweets() {
  const tweets = document.querySelectorAll('[data-testid="tweet"]');
  
  tweets.forEach((tweet) => {
    const tweetElement = tweet as HTMLElement;
    
    if (tweetElement.dataset.processed === "true") return;

    // A. 抓取文本区域（代码保持不变）
    const userNameElement = tweetElement.querySelector('[data-testid="User-Name"]');
    const userNameText = userNameElement ? userNameElement.textContent || "" : "";
    const tweetTextElement = tweetElement.querySelector('[data-testid="tweetText"]');
    const tweetText = tweetTextElement ? tweetTextElement.textContent || "" : "";

    const isReplyContext = 
      tweetElement.querySelector('[data-testid="tweetText"]')?.previousElementSibling?.textContent?.includes("Replying to") ||
      tweetElement.querySelector('[data-testid="tweetText"]')?.previousElementSibling?.textContent?.includes("回复") ||
      !!tweetElement.querySelector('[data-testid="reply"]'); 

    const combinedText = `${userNameText} || ${tweetText}`;
    const matchedWord = BAD_WORDS.find(word => combinedText.includes(word)); 
    const hasBadWord = !!matchedWord;
    const hasVisualPollution = isReplyContext && isVisualPollution(tweetText);

    if (hasBadWord || hasVisualPollution) {
      // 🚨 【安全策略 1】先在视觉上立刻把推文藏起来（display = "none"）
      // 让你和朋友在刷推时瞬间清净，体验丝滑
      tweetElement.dataset.processed = "true";
      tweetElement.style.display = "none";
      
      const reason = hasBadWord ? `敏感词【${matchedWord}】` : "评论区霸屏污染";
      console.log(`【助手】检测到${reason}，已在视觉上拦截！已送入后台排队拉黑...`);
      
      // 🚨 【安全策略 2】不立刻调用接口，而是扔进小黑屋队列里排队
      blockQueue.push(tweetElement);
      
      // 唤醒消费者开始慢速消化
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