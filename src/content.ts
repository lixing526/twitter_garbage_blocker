// 1. 扩充后的敏感词库：无论是账号昵称还是推文内容包含这些，都会被屏蔽
const BAD_WORDS = [
  "同城", "找主人", "速约", "小狗想", "小狗求", "昼夜不拒", "真实资源", "真实可靠约", "固炮", "点主页", "点击主页", "点我主页", "主页看", "主页进", "约炮", "看主页", "sao货", "太涩", "打✈️", "她骚", "sao的很", "好寂寞", "想被满足", "想被爱", "找人疼", "好想要", "来陪陪我", "大弟弟", "有弟弟", "破处", "疼人的哥哥", "附近的哥哥", "处男免费", "单男", "chu男", "免费曰p", "就她主页", "就她的主页", "体制内护士", "体制内老师", "附近的来", "线下", "寻男大", "玩车震", "我不行了", "想被操"
];

// 2. 核心屏蔽函数：模拟人工点击（保持不变）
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

// 3. 升级后的扫描函数：同时检查推文内容和账号昵称
function scanTweets() {
  const tweets = document.querySelectorAll('[data-testid="tweet"]');
  
  tweets.forEach((tweet) => {
    const tweetElement = tweet as HTMLElement;
    
    if (tweetElement.dataset.processed === "true") return;

    // A. 抓取发帖人的账号昵称区域 (包含 Display Name)
    // Twitter 的昵称通常在 data-testid="User-Name" 这个容器里
    const userNameElement = tweetElement.querySelector('[data-testid="User-Name"]');
    const userNameText = userNameElement ? userNameElement.textContent || "" : "";

    // B. 抓取推文纯文本内容
    // Twitter 的推文内容通常在 data-testid="tweetText" 里
    const tweetTextElement = tweetElement.querySelector('[data-testid="tweetText"]');
    const tweetText = tweetTextElement ? tweetTextElement.textContent || "" : "";

    // C. 将昵称和内容合并成一个大文本进行审查
    const combinedText = `${userNameText} || ${tweetText}`;

    // D. 检查是否包含敏感词
    const isBad = BAD_WORDS.some(word => combinedText.includes(word));

    if (isBad) {
      // 标记为已处理，防止并发导致的重复点击
      tweetElement.dataset.processed = "true";
      
      console.log(`【助手】匹配到敏感词！目标文本: "${combinedText.substring(0, 30)}..."，正在执行屏蔽...`);
      
      // 执行自动屏蔽
      performBlock(tweetElement);
      // 在前端立刻隐藏该推文
      tweetElement.style.display = "none";
    }
  });
}

// 4. 监听 Twitter 页面滚动
const observer = new MutationObserver(() => {
  scanTweets();
});

// 启动监听
observer.observe(document.body, { childList: true, subtree: true });
console.log("【助手】Twitter 垃圾清理助手已启动（已支持账号关键字过滤）...");