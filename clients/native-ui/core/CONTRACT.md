# 三七弦原生双端应用 · 冻结接口契约 (CONTRACT v1)

所有 5 位小组长严格在各自独占文件域内并行开发，仅通过下方冻结的 `window.*` 契约交互，禁止跨界写入他人文件。

## 1. 数据内核契约：`window.SQX_NATIVE_DATA`（小组长 1 提供）
文件路径：`native-ui/core/data-adapter.js`

- `getModels()` -> 返回归一化的 154 台模型数组，每项包含：
  - `key`, `name`, `company`, `companyHex`, `date`, `decoder`, `decoderZh`, `attention`, `layerMix`, `total`, `active`, `totalB` (number), `activeB` (number), `context`, `contextTokens` (number), `kv`, `kvKiB` (number), `kvRating`, `summary`, `detail`
  - `blocks`: 5 层标准解剖模块数组 `[ { id: 'embed'|'attn'|'norm'|'ffn'|'head', tag, name, mechanism, tensorHint, formula, vramSharePct, note } ]`
- `getModelByKey(key)` -> 单台模型对象（默认回退 `deepseek-v3`）
- `getFlagshipModels()` -> 6 台精选代表开源架构（`deepseek-v3`, `qwen3-next-80b-a3b`, `llama-4-maverick`, `glm-5-744b`, `qwen3-235b-a22b`, `gpt-oss-120b` 中存在的项，不足补全）
- `estimateVram(modelKey, { weightBits, kvBits, contextTokens, batchSize })` -> 返回实时显存演算对象：
  - `{ totalGiB, weightGiB, kvGiB, actGiB, kvPerTokKiB, weightPct, kvPct, actPct, gpus: [{ name, vramGB, minCards, tokPerSec, headroomGiB }] }`
- `getBenchmarks(limit)` -> 排行榜前 N 项 `{ key, name, org, orgHex, date, openWeight, eci, gpqa, frontierMath }`
- `getOperators()` -> 18 道算子手撕题 `{ slug, no, title, subtitle, difficulty, tier, estMins, problemDesc, formulas, tensorContract, starterCode, hints, kernelDiffs }`
- `getDeckCards(category)` -> `'all' | 'dilemma' | 'interview' | 'operator'`，返回物理交互闪卡数组，每项含：
  - `{ id, category, badge, companyHex, title, prompt, choices?: string[], correctIdx?: number, answerTitle, answerBody, rubricPoints?: string[], formula?: string, sourceLabel }`
- `searchAll(query)` -> 统一快速模糊检索（返回最多 16 条 `{ type: 'model'|'operator'|'interview'|'benchmark'|'action', id, title, subtitle, meta, hex, payload }`）
- `state` & 持久化：
  - `getProgress()` -> `{ masteredIds: string[], reviewIds: string[], streakDays: number, todayDone: number, notes: Record<string,string> }`
  - `markCard(id, status)` -> `'mastered' | 'review' | 'undo'`，返回最新 progress 并触发 `sqx-native-progress` 自定义事件
  - `saveNote(key, text)` -> 本地保存笔记
  - `getCompanyHex(name)` -> 返回七厂标准色

## 2. 物理弹簧引擎契约：`window.SQX_SPRING`（小组长 1 提供）
文件路径：`native-ui/core/spring-engine.js`

- `createSpring({ value, stiffness = 260, damping = 26, mass = 1, onUpdate, onRest })` -> `{ setTarget(v), impulse(vel), jump(v), get(), stop() }`
- `attachSwipeCard(el, { onDrag(dx, dy, progress), onCommit(dir /* 'right'|'left' */), onCancel(), onTap() })` -> 返回 `destroy()` 清理函数；完整支持 Pointer Events（鼠标拖拽与触屏滑动完全一致），含速度阈值与阻尼回弹
- `attachSnapSheet(sheetEl, handleEl, { detents = [0.22, 0.56, 0.88], initial = 0, onChange(detentIdx) })` -> 返回 `{ snapTo(idx), destroy() }`，三档可拖拽底部抽屉
- `attachRulerScrubber(el, { values, index, onChange(idx, val) })` -> 返回 `{ setIndex(idx), destroy() }`，支持横向跟手拖拽与惯性吸附刻度

## 3. 触觉与微音效反馈契约：`window.SQX_HAPTICS`（小组长 1 提供）
文件路径：`native-ui/core/haptics-audio.js`

- `isSoundEnabled()` / `setSoundEnabled(bool)`（默认关闭，用户主动开启后播放极克制丝弦微响，禁止背景音乐）
- `tick()`（滑杆过格轻触反馈）、`pluck()`（丝弦轻拨反馈）、`commitOk()`（右滑吃透）、`commitReview()`（左滑复盘）、`flip()`（翻面）

## 4. 桌面工作台与命令面板契约（小组长 2 提供）
- `window.SQX_DESKTOP_PALETTE.open()` / `.close()` / `.init({ onSelect(item) })`（`native-ui/desktop/command-palette.js`）
- `window.SQX_DESKTOP_APP.mount(containerEl)`（`native-ui/desktop/desktop-app.js`）

## 5. 手机端主壳与手势模块契约（小组长 3 & 小组长 4 协作）
- 小组长 4 暴露两个独立移动端模块供小组长 3 的 Tab 切换直接挂载：
  - `window.SQX_MOBILE_ATLAS.mount(hostEl, { onOpenLab(modelKey) })`（`native-ui/mobile/gesture-atlas.js`）
  - `window.SQX_MOBILE_LAB.mount(hostEl, { initialModelKey })`（`native-ui/mobile/tactile-lab.js`）
- 小组长 3 暴露手机端主入口与闪卡堆：
  - `window.SQX_MOBILE_DECK.mount(hostEl, { onProgressChange })`（`native-ui/mobile/swipe-deck.js`）
  - `window.SQX_MOBILE_APP.mount(containerEl)`（`native-ui/mobile/mobile-shell.js`）

## 6. 宿主页面加载顺序（小组长 5 保证）
- 先加载 `../data.js`, `../kb.js`, `../sqx-benchmarks-data.js`, `../sqx-arena-data.js`, `../sqx-interviews-data.js`, `../learning-data.js`, `../sqx-math.js`, `../sqx-avatar-ring.js`
- 再加载 `core/tokens.css` → `core/haptics-audio.js` → `core/spring-engine.js` → `core/data-adapter.js`
- 桌面页加载 `desktop/desktop-app.css` → `desktop/command-palette.js` → `desktop/desktop-app.js` 并调用 `SQX_DESKTOP_APP.mount(document.getElementById('desktop-root'))`
- 手机页加载 `mobile/mobile-shell.css` → `mobile/mobile-modules.css` → `mobile/swipe-deck.js` → `mobile/gesture-atlas.js` → `mobile/tactile-lab.js` → `mobile/mobile-shell.js` 并调用 `SQX_MOBILE_APP.mount(document.getElementById('mobile-root'))`
