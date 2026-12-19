# Text Wrapper Plus 开发与 Logseq DB 验证

## 构建

- 本机使用已安装的 Node.js 22.17.1。在仓库根目录运行 `npm ci` 和 `npm run build`，构建入口为 `dist/index.html`。

## Windows 隔离环境

隔离环境位于 `.test-env/logseq`。引导脚本使用本机安装的 Logseq 程序资源，并将运行状态写入隔离的 profile 和 home。测试只使用窗口标题为 **Logseq Wrapper DB Test** 的实例及其测试图谱。

从仓库根目录执行以下命令。重启前先正常关闭本项目的隔离窗口，等对应进程退出。

```powershell
$testRoot = (Resolve-Path -LiteralPath '.test-env/logseq').Path
$runtime = Join-Path $testRoot 'runtime'
$profile = Join-Path $testRoot 'profile'
if (!(Test-Path -LiteralPath "$runtime/resources/app/bootstrap.cjs" -PathType Leaf)) {
  throw '找不到隔离引导脚本。请先准备专用测试环境。'
}
Start-Process -FilePath "$runtime/Logseq.exe" `
  -ArgumentList @('--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', ('--user-data-dir="' + $profile + '"')) `
  -WorkingDirectory $runtime -WindowStyle Hidden `
  -RedirectStandardOutput "$testRoot/isolated-out.log" `
  -RedirectStandardError "$testRoot/isolated-err.log"
```

## 测试与调试

1. 构建插件并启动隔离实例。在插件管理页面加载未打包插件，选择包含 `package.json` 的仓库根目录。也可以在实例关闭后，将仓库绝对路径加入隔离目录中 `home/.logseq/preferences.json` 的 `externals` 数组，再启动实例。
2. 在隔离窗口中打开或新建 DB 测试图谱。图谱存放在 `.test-env/logseq/home/logseq/graphs`，测试样本可放在 `.test-env/logseq/fixtures`。每次修改后重新构建并重载插件，按本次开发内容验证。
3. 从 `.test-env/logseq/isolated-err.log` 获取本次启动的本机 DevTools 端点，通过 CDP 检查页面或控制台。进程输出见同目录的 `isolated-out.log`，主窗口加载事件见 `lifecycle-trace.ndjson`。
