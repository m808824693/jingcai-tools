# 竞彩工具（竞彩计算器 + 竞彩大小球）
静态站，GitHub Pages 部署。Actions 每30分钟抓500彩票网五玩法赔率存 data/matches.json，快照追加 data/snapshots.json（初赔=首次抓取）。
比分直播读 jc 仓库公开 live-scores 快照。保存方案存浏览器 localStorage。
## King 需做（一次性）
1. GitHub 新建公开仓库 jingcai-tools（Muse App 无建仓权限，403）。
2. 在 Muse GitHub App 安装设置里勾选 jingcai-tools，回来告诉 Vcat 推送代码；或把本目录文件上传到仓库。
3. 仓库 Settings → Pages → Deploy from branch: main / (root)。
4. 新建文件 .github/workflows/update.yml，粘贴本仓同名文件内容（Muse 无 workflows 权限），Actions 页手动 Run 一次验证500可达性。
