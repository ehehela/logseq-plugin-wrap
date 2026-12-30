# 录制 OG 样式迁移 GIF

在 Windows 上安装 Node.js 22.17.1、PowerShell 7.4 及 Logseq DB。将 `logseq-test-env` 放在本仓库的同级目录，然后在仓库根目录分别安装插件和录制工具的依赖：

```powershell
npm ci
npm ci --prefix scripts/record-migrate
```

录制依赖安装在 `scripts/record-migrate/node_modules`，由该目录的 `package.json` 和锁文件管理。安装完成后，在仓库根目录运行：

```powershell
pwsh -NoProfile -File scripts/record-migrate.ps1
```

脚本构建插件，启动新的隔离会话，导入 `tests/fixtures/WrapOG.zip`，依次选中画面中红色高亮、下划线和文字颜色的完整 OG 标记，点击「迁移 OG 样式」，并退出编辑以展示各自的渲染效果。GIF 默认保存到 `docs/migrate-og.gif`；可用 `-Output '路径.gif'` 指定其他路径，用 `-ShowWindow` 显示隔离窗口。录制区域按目标块和浮动栏的位置裁剪；鼠标指针是录制时叠加的可视提示，因为截图接口不会捕获系统指针。脚本会正常关闭并清理自己的会话；若关闭失败，终端会显示手动清理所需的信息。遇到 DB worker 启动失败时，脚本会使用新会话重试，最多启动三次。
