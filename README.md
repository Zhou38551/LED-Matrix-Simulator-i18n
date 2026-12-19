# LED-Matrix-Simulator-i18n

地区语言包、地铁模板与预设资源仓库，用于 [LED Matrix Simulator](https://github.com/Zhou38551/LED-Matrix-Simulator)。

## 包含地区

| 地区 ID | 名称 | 语言 | 内置地铁预设 |
|---|---|---|---|
| `china-mainland` | 中国大陆 | 简体中文 | 广州、杭州 |
| `china-hmt` | 中国港澳台 | 繁体中文 | - |
| `uk` | United Kingdom | English | - |
| `usa` | United States | English | - |

## 镜像仓库

- GitHub（主仓库）：https://github.com/Zhou38551/LED-Matrix-Simulator-i18n
- Codeberg：https://codeberg.org/zhou38551/LED-Matrix-Simulator-i18n
- Gitee：https://gitee.com/jr93-1/led-matrix-simulator-i18n

## 格式说明

每个地区包包含：
- `region.json`：地区基础信息、默认尺寸、版本号
- `templates.json`：常用显示文案模板
- `i18n/<lang>.json`：界面翻译文件
- `metro/*.json`：该地区的地铁线路专属预设

## 版本规则

- 地区包独立版本号，格式：`主程序版本.修订号`
- 示例：`v1.2.0-beta.1`
- 最低兼容主程序版本由 `minAppVersion` 声明

## 下载优先级

主程序默认按以下顺序尝试下载，30秒超时自动切换下一个：
1. GitHub
2. Codeberg
3. Gitee

## 许可证

与主项目保持一致。
