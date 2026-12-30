# Text Wrapper Rev 开发与 Logseq DB 验证

## 构建

在仓库根目录使用本机的 Node.js 22.17.1。安装依赖时运行 `npm ci`，构建时运行 `npm run build`。插件入口为 `dist/index.html`。

如果构建时 SWC 报错 `Failed to load native binding`，且执行 `npm ci` 后仍然失败，尝试在沙箱外的用户环境中重新运行 `npm run build`。

## 集成测试

只在 `logseq-test-env` 创建的隔离会话中运行 Logseq DB 集成测试。按`logseq-test-env`的[自动化指南](../logseq-test-env/AUTOMATION.md)调试和清理会话。

1. 从本仓库根目录构建并启动隔离会话。需要观察窗口时，给启动命令加 `-ShowWindow`。

   ```powershell
   npm run build
   if ($LASTEXITCODE -ne 0) { throw 'Plugin build failed' }
   $run = & ../logseq-test-env/logseq-test.ps1 -Name wrap -PluginPath (Get-Location).Path
   ```

2. 导入 [Demo 测试图谱](tests/fixtures/Demo.zip)。

   ```powershell
   node ../logseq-test-env/import-graph.cjs $run.DebugLog tests/fixtures/Demo.zip WrapFixture
   if ($LASTEXITCODE -ne 0) { throw 'Test graph import failed' }
   ```

3. 在刚导入图谱的会话中运行 DB 回归。脚本会修改会话里的样本块和插件设置，重跑时创建新会话并重新导入图谱。验证自定义配置时，通过 Logseq 插件管理器的「重载」按钮重新加载插件，避免整页刷新时 DB worker 偶发启动失败。

   ```powershell
   node tests/verify.cjs $run.DebugLog
   if ($LASTEXITCODE -ne 0) { throw 'DB regression failed' }
   ```

## 提交消息

使用约定式提交。标题采用 `<type>: <description>` 或 `<type>(<scope>): <description>`。

## 功能约定

涉及功能更改和新增时，读取并更新 [DESIGN.md](docs/DESIGN.md) 中的设计约定。
