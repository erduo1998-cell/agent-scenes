# 第四步 · 交付微信链接

收信人只要一个能在微信中直接打开、允许转发的 HTTPS 网址。Agent 负责托管与回验，复用寄信人已授权并通过微信验收的入口。站点主页不列出私人贺信。

## 首次接入

首次接入或更换托管域名时，先发一份无私人素材的公开样片。在手机微信用移动网络打开、拆信，转发到另一段聊天后再次打开。通过后绑定该入口，日常制卡沿用。真实微信出现域名拦截页时，把对应站点配置的 `wechat_status` 设为 `blocked` 并暂停新信发布；改变访问路径或重新出二维码解决不了站点的访问策略。恢复或更换入口后以同一公开样片重新验收。更换服务商时按用户授予的发布范围处理已认可的私人素材。

## 寄信人没有服务器

可以用活页托管验收后的单文件 HTML。照片、动画、声音都已经内嵌，寄信人可关机。Agent 办理上传和回验，收信人只收到一个分享链接。

- **临时样片。** 活页的免账号通道当前保留 7 天、最多 50 台设备。裸 HTTP 直传限制 2 MiB；下方官方 CLI 支持合计 20 MiB 的文件上传，适合含多张照片的贺信。只传验收后的 HTML。在已授权的服务上用 `--no-share` 创建预览，将回执保存在本机私人目录。审核通过后用同一管理链接执行分享。重试或查询时复用管理链接，避免重复新建页面。
- **长期赠送。** 使用寄信人自己已登录的活页工作区发布。没有账号时可在首次发布登录，或在匿名页面到期前通过自己的认领入口保留原网址。需要长期保留的赠礼，等认领或登录发布成功后再交付。普通寄信人无需准备域名、服务器或 GitHub 仓库。服务当前额度及有效期以该次回执为准。

```sh
curl -fsSL https://getlivepage.com/cli/space.mjs -o space.mjs
node space.mjs quick /path/to/approved.html --base https://getlivepage.com --no-share
node space.mjs quick "$XMAS_LETTERS_MANAGE_URL" --base https://getlivepage.com --share
```

把回执里的 `share_url` 发给收件人，同时告知寄信人到期时间。若到期日早于约定送达日，给寄信人自己的认领入口。管理、认领和带预览密钥的地址只给寄信人。用新浏览器会话核对信文、拆信、照片和视频，微信首次转发验收按上文执行。同一入口复用已经通过的公开样片。免登录发布触发 `guest_rate_limited` 时，按平台给的恢复时间续发，保留本地成品。详情见[活页官方接入说明](https://getlivepage.com/start)。

## 寄信人已有托管

普通静态托管可直接使用 scripts/make_web_letter.py 的发布包，指定已授权的 HTTPS origin，沿用该服务提供的发布工具。使用 Sites 时，读取本机 ~/.config/xmas-letters/site.json，记录 project_id、HTTPS origin 和专属源码 checkout。按用户明确的收件范围设置站点受众，允许无账号打开和转发的站点使用 public。此配置只含站点定位信息；临时写入凭据由 Sites 工具提供。

本机配置格式如下，值采用平台实际返回的值。

```json
{"project_id":"站点 ID","origin":"https://自己的独立站点域名","checkout":"/本机的独立站点检出目录"}
```

### Sites 站点发布

1. **确认成品与授权。** 使用用户认可的那一份 HTML。用户要求保留本地、还在审稿或没有授权所选公开范围时停在预览。用户已认可并授权按既定流程在线赠送时，直接交付，沿用同一站点。
2. **同步并加入新信。** 用 Sites 的 get_site 核对相同站点、所有者和 public 权限。通过 create_source_repository_write_credential 和 Sites 的源仓库工作流打开最新远端版本。运行下面的 stage 命令。它从成品中取出配套封面，在 dist/christmas/ 下按成品指纹写入独立路径，保留既有信件。相同文件重试会回到同一地址。
3. **发布。** 沿用 Sites 提供的 site-workflow 工具对打开的版本打包，再依次调用 save_site_version、deploy_site_version。构建中查询 get_deployment_status，成功后才进入回验。并发更新遇到源冲突时先同步远端，再将当前成品重新 stage 到最新树上。不要强制推送，也不要清空 dist 或删除其他信件。该源仓库供站点托管，不需要向 GitHub 推送。失败时沿用原站点和相同路径重试。
4. **匿名回验和交付。** 运行 verify，分别检查默认网络和无代理直连，核对公网 HTML 和封面与本地成品一致。遇到 403 或访问校验页，只报告已上线和实测结果，保留待验状态。再用移动浏览器无登录会话，测试网址带微信转发参数时仍能拆信和开照片。向用户交付完整 HTTPS 页面地址，说明在微信中点右上角「··· → 发送给朋友」。明确区分浏览器实测、微信客户端实测和不同地区的网络可达性。真实访问被拦时，保留错误和未通过的验收项。

```sh
python3 scripts/site_letter.py stage /path/to/approved.html
python3 scripts/site_letter.py verify /path/to/approved.html
```

两个命令默认读取本机配置，支持 --config 指定另一个已授权的站点。stage 只准备发布文件，verify 成功输出的是实际检查过的 URL。运行这两个命令之间需要完成第三步的真实部署。页面带有标题、简介和绝对封面网址，微信是否展示缩略图依客户端而定。

