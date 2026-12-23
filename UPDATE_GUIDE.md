# App 更新配置

## v78 当前发布
1. 将该文件夹部署到 App 所使用的固定网站地址。
2. `config.js` 已配置为：`https://lalalalazjy.github.io/liangyueshiguang.github.io/latest.json`。
3. 当前 v78 APK 已放在 `downloads/liangyue-v78.apk`，`latest.json` 已指向该文件。
4. 发布时确认 `latest.json` 位于固定地址，且 APK 下载链接可以打开。

将 `latest.json` 发布在上述固定地址，后续发布新版本时，只修改文件内部内容即可，不要改动这个链接。

## 后续每一次版本发布流程
1. 构建下一版 App。以 79 版为例：将 `config.js` 中的 `appVersion` 设为 `79`，Android 的 `versionCode` 设为 `79`，`versionName` 设为 `79.0`。
2. 将签名后的 APK 上传到新的 GitHub Release。保持 Android 应用 ID 和签名密钥不变，这样用户可以直接覆盖安装。
3. 修改 `latest.json`：版本改为 `79`，更新说明 `notes`，并把 `apkUrl` 替换为新版 APK 的资源链接。
4. 发布新版 App 和更新后的 `latest.json`。已安装 v78 的 App 启动后会请求这个固定清单地址；如果检测到版本号更高，就弹出更新弹窗。

## 重要说明
- v76 是第一个自带更新检测逻辑的版本。更早、没有加入这段检测代码的 APK 无法弹出更新提示。
- 版本迭代期间，不要更换这个清单文件的固定访问地址。
- App 会等首页加载完成后再执行更新检测，不会阻塞页面加载；如果检测请求失败或超时，App 正常继续运行。
- 只有原生 App 会检测 APK 更新；网页本身仍然从原部署地址正常加载。
