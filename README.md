# Twitter 垃圾清理助手

这是一款专门用于净化 Twitter/X  replying 区域的纯净版自动化工具。

核心功能：
1. 动态特征识别：不仅检查回帖内容，还会自动扫描发帖人的账号昵称。
2. 自动化全拦截：一旦检测到包含“固炮”、“点击主页”、“看我主页”等垃圾黄推特征词，插件将自动在后台调用 Twitter 官方的 Block（屏蔽）功能。
3. 纯净无感：在后台静默运行，无需人工肉眼识别与手动点击，一秒净化你的信息流。

使用说明：
本插件为私人定制版本，完全在本地浏览器运行。安装后刷新 Twitter/X 页面即可自动生效。

# 手工安装方式
1. 下载最新的 release 文件，是一个 zip 文件
2. 解压到任何目录，例如，c:\my\twitter_garbage_blocker，确保 manifest.json 在该目录下
3. 打开 Chrome 的插件管理页面 chrome://extensions/。  
   打开右上角开发者模式，点击加载已解压的扩展程序，选择你的这个主文件夹。  
   打开 Twitter，随便点开一条推文。你的插件就会开始在后台默默工作了！
4. 如果想确认该插件是否工作，可以打开 Chrome 的 Developer Tool, 切换到 Console 标签页，就可以看到它的屏蔽记录了！
   <img width="492" height="567" alt="twitter_garbage_blocker_console" src="https://github.com/user-attachments/assets/5b5b4276-87a8-4199-beb7-dce4deeb9e81" />

6. 如果想更新的话，点击插件管理页面中 “Twitter 垃圾清理助手” 右下的小圆圈更新即可。
   <img width="409" height="258" alt="update_extension" src="https://github.com/user-attachments/assets/96c98921-21f1-4d03-8ca7-ba0adbdec235" />

