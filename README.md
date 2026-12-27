# Codex Game Studio

**用中文描述一个游戏，在自己的项目里做出第一版，再按需请策划、程序、美术和测试一起改进。**

这是一套为 Codex 改编的游戏开发工具，包含 **49 个专业角色、79 个技能入口和 9 条团队工作流**。安装到当前用户的 Codex 后，在不同游戏项目里都可以用。角色和技能原文主要为英文，中文手册覆盖全部入口和角色。

[下载 v1.0.0 安装包](https://github.com/baokamaka/Codex-Game-Studio/releases/download/v1.0.0/Codex-Game-Studio-v1.0.0.zip) · [中文详细手册](docs/详细介绍.md) · [更新记录](CHANGELOG.md) · [MIT 许可](LICENSE)

## 第一次使用

1. 准备能使用技能和自定义角色的 Codex、[Node.js](https://nodejs.org/) 22.12 或更高版本、[Git for Windows](https://git-scm.com/downloads/win)（含 Git Bash）及可识别的 Python 3。需要自动测试网页时请准备 Chrome 或 Edge。
2. 将 ZIP 完整解压到普通文件夹，双击 **install.cmd**。安装器会先检查依赖和同名冲突。无需管理员权限，无需 npm 安装。
3. 退出并重新打开 Codex，打开你准备存放游戏的项目。在新对话中粘贴下面的第一句话。

```text
$game-studio 请用中文，在当前项目做一个能直接打开的网页游戏《星港救援》。
用方向键驾驶救援艇，在 60 秒内救出 5 名宇航员，撞上陨石就损失 5 秒。
先用几何图形，加入开始、暂停、胜负和重玩。请实际运行，再告诉我怎么打开。
```

能用自然语言提出需求。想明确调用工作室时输入 `$game-studio`，已经知道工作流时可直接用 `$prototype` 或 `$team-qa`。`$` 指令写在 Codex 对话框里。打开游戏文件夹是为了确定游戏保存位置，安装包用完即可移走。

| 本次目标 | 可以直接发给 Codex 的话 |
|---|---|
| 先选一个方向 | `$brainstorm 给我三个适合一个周末做完的双人小游戏，列出最难验证的假设。` |
| 接手现有游戏 | `$adopt 先只读检查项目，列出缺失的测试和迁移顺序。` |
| 团队改进战斗 | `$team-combat 请使用多智能体团队设计弹反，先确认判定时机，再实现和测试。` |
| 验收可玩版 | `$team-qa 请使用多智能体团队验证暂停、超时和重开，附上复现步骤和实测结果。` |

全局团队规模预设为 `studio`。每个团队有自己的分工。实际委派取决于客户端功能、当前权限和任务要求。需要独立审查时，请明确要求多智能体协作。详细手册说明了如何核实执行情况。

## 安装、更新和卸载

在解压目录打开终端，按需选择一条命令。Windows 也提供 `install.ps1`、`update.ps1`、`uninstall.ps1`。主要验证平台为 Windows，其他系统可尝试 Node 命令，需 Bash 及配套命令行工具。

| 操作 | 命令 |
|---|---|
| 全新安装 | `node scripts/manage.mjs install` |
| 从新解压的安装包更新 | `node scripts/manage.mjs update` |
| 移出活动目录并备份 | `node scripts/manage.mjs uninstall` |
| 在临时目录测试安装流程 | `node scripts/test.mjs` |

默认写入 `~/.codex`，可通过绝对路径 `CODEX_HOME` 指定目标。只管理清单里的技能、角色和共享目录。更新保留 `game-studio/defaults.yaml`，更新和卸载前将旧版本移入 `game-studio-backups`。已有未受管同名内容会阻止安装。原有项目和 `config.toml` 保持不变。旧手工安装用户请先看[手册](docs/详细介绍.md)的迁移说明。

## 仓库结构

| 目录 | 内容 |
|---|---|
| `skills/` | 总入口、专业技能及其参考资料 |
| `agents/` | Codex 角色定义，每个角色一份 TOML |
| `workflows/` | 阶段清单、引擎参考、规则、模板和 Bash 脚本 |
| `runtime/` | 命令桥接、项目初始文件、角色目录、默认设置和历史测试用例 |
| `scripts/` | 本地安装管理和隔离回归测试 |
| `docs/` | 中文操作手册、完整角色和技能索引 |

## 来源与许可

根据 Donchitos 的 [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios/tree/abc0de79d6ceb0b5d7aa693945849b3937afbe6a) 改编。保留原作者 MIT 许可与版权声明。此社区移植版独立维护，版本号按本项目计算。使用自备引擎、模型、素材及外部服务时，请分别核对各自的使用条件。

