# 07｜数据模型

## 1. 建模原则

拾语的数据结构必须保留一条完整、可核验的变化链：

```text
场景
→ 未经帮助的初稿
→ AI 问题与用户回答
→ 来自用户内容的表达线索
→ 用户二稿
→ 有文本证据的五维反馈
→ 成长日记快照
```

设计遵守：

1. **本地优先**：初稿、回答、二稿先写 HarmonyOS 本地关系型数据库；
2. **初稿不可变**：提交后的初稿不能被二稿或 AI 结果覆盖；
3. **来源可追溯**：问题、线索、反馈都记录来源、请求 ID 和生成模式；
4. **不伪造证据**：线索必须引用用户文字，反馈必须引用初稿或二稿；
5. **状态可恢复**：网络错误与领域状态分离，应用重启可恢复练习；
6. **版权可核验**：图片文件与权利记录分离，每个发布素材都有授权证据；
7. **MVP 简单**：使用关系型模型，不引入文档库、向量库或事件流平台。

## 2. 数据存储分工

| 数据 | HarmonyOS 本地 | 单体后端 | MVP 事实来源 |
| --- | --- | --- | --- |
| 场景与素材元数据 | 内置 + 缓存 | 发布目录 | 已发布版本以后端/内置清单为准 |
| 素材版权记录 | 随场景缓存 | 完整记录 | 后端内容目录 |
| 练习状态 | 完整保存 | 在线路径镜像 | 本地 |
| 初稿、回答、二稿 | 完整保存 | 在线调用所需镜像 | 本地 |
| 问题、线索、反馈 | 完整保存 | 生成结果与审计 | 本地展示记录 |
| 成长日记 | 完整保存 | 只保存完成标记 | 本地 |
| Prompt 和模型配置 | 只记录版本 | 完整配置 | 后端 |
| 幂等记录 | 待请求状态 | 最终幂等结果 | 两端各自职责 |

MVP 没有账号云同步，因此服务端镜像不能静默覆盖本地编辑。赛后接入账号后再设计跨设备冲突解决。

## 3. 标识、时间与枚举约定

- 主键：UUID 文本，优先由客户端生成；
- 外键：与主键同类型；
- 时间：数据库存 UTC，接口使用 ISO 8601；
- 布尔值：`true/false`，数据库按所选引擎映射；
- 正文：Unicode 文本；
- 枚举：数据库存稳定的大写字符串，不能依赖整数序号；
- 删除：用户数据 MVP 可物理删除；发布内容建议使用状态字段；
- 版本：`version` 从 1 开始，每次合法状态变更递增；
- 内容哈希：`sha256:{hex}`，用于诊断和防止误覆盖，不代替正文；
- JSON 字段只用于低频、结构可能扩展的附加元数据，核心关系仍使用表和外键。

## 4. 关系总览

```mermaid
erDiagram
    SCENE ||--o{ SCENE_ASSET : contains
    MEDIA_ASSET ||--o{ SCENE_ASSET : used_by
    MEDIA_ASSET ||--|| ASSET_RIGHTS : governed_by
    SCENE ||--o{ EXERCISE : practiced_with
    EXERCISE ||--|{ DRAFT : has
    EXERCISE ||--o{ GUIDANCE_ROUND : asks
    GUIDANCE_ROUND ||--o| GUIDANCE_ANSWER : receives
    EXERCISE ||--o{ CLUE : organizes
    EXERCISE ||--o| FEEDBACK_REPORT : produces
    FEEDBACK_REPORT ||--|{ FEEDBACK_DIMENSION : contains
    FEEDBACK_DIMENSION ||--o{ FEEDBACK_EVIDENCE : cites
    EXERCISE ||--o| JOURNAL_ENTRY : snapshots
    EXERCISE ||--o{ PENDING_REQUEST : queues
```

## 5. 场景与素材

### 5.1 `scene`

一次练习面对的观察对象。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `scene_id` | UUID | 是 | 主键 |
| `slug` | TEXT | 是 | 唯一，例如 `rainy-bus-stop` |
| `scene_type` | ENUM | 是 | `LIFE`、`ARTWORK`、`EXPERIMENTAL` |
| `display_name` | TEXT | 是 | 观察阶段可见名称；名画可用“名画一刻 · 01” |
| `observation_prompt` | TEXT | 是 | 不诱导标准情绪 |
| `estimated_minutes` | INTEGER | 是 | MVP 默认 3 |
| `reveal_policy` | ENUM | 是 | `ALWAYS`、`AFTER_REVISION_SUBMITTED` |
| `fixture_key` | TEXT | 否 | 黄金演示固定数据键 |
| `status` | ENUM | 是 | `DRAFT`、`REVIEW`、`PUBLISHED`、`ARCHIVED` |
| `copyright_status` | ENUM | 是 | `PENDING`、`VERIFIED`、`REJECTED`、`EXPIRED` |
| `sort_order` | INTEGER | 是 | 首页排序 |
| `published_at` | TIMESTAMP | 否 | 发布时填写 |
| `created_at` | TIMESTAMP | 是 |  |
| `updated_at` | TIMESTAMP | 是 |  |

发布约束：

- `status=PUBLISHED` 时必须至少关联一个主图；
- 主图必须存在 `VERIFIED` 且未过期的版权记录；
- `ARTWORK` 必须使用 `AFTER_REVISION_SUBMITTED`；
- 名画的真实标题和作者不放在 `display_name`。

### 5.2 `scene_reveal`

二稿后才展示的作品信息。生活场景可以没有该记录。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `scene_id` | UUID | 是 | 主键、外键到 `scene` |
| `artwork_title` | TEXT | 是 | 真实作品名 |
| `creator_name` | TEXT | 是 | 作者 |
| `year_text` | TEXT | 否 | 允许“约 1888 年” |
| `context_text` | TEXT | 否 | 事实性背景，不作为标准解读，MVP 不超过 120 字 |
| `source_note` | TEXT | 否 | 编辑说明 |
| `updated_at` | TIMESTAMP | 是 |  |

### 5.3 `media_asset`

只存文件元数据，不把图片二进制塞进关系型数据库。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `asset_id` | UUID | 是 | 主键 |
| `asset_key` | TEXT | 是 | 唯一稳定键 |
| `media_type` | ENUM | 是 | MVP 只有 `IMAGE` |
| `storage_type` | ENUM | 是 | `BUNDLED`、`REMOTE_URL`、`OBJECT_STORAGE` |
| `uri` | TEXT | 是 | 内置资源键或 HTTPS 地址 |
| `sha256` | TEXT | 是 | 文件完整性和版本识别 |
| `mime_type` | TEXT | 是 | 如 `image/webp` |
| `width` | INTEGER | 否 | 像素 |
| `height` | INTEGER | 否 | 像素 |
| `alt_text` | TEXT | 是 | 无障碍描述，避免提前给出情绪结论 |
| `created_at` | TIMESTAMP | 是 |  |

### 5.4 `scene_asset`

场景与素材的关联表。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `scene_id` | UUID | 是 | 联合主键、外键 |
| `asset_id` | UUID | 是 | 联合主键、外键 |
| `role` | ENUM | 是 | `PRIMARY`、`THUMBNAIL`、`SHARE_CARD_BG` |
| `sort_order` | INTEGER | 是 |  |

### 5.5 `asset_rights`

素材版权与授权记录，和画作本身的作品信息分开。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `rights_id` | UUID | 是 | 主键 |
| `asset_id` | UUID | 是 | 唯一外键到 `media_asset` |
| `work_title` | TEXT | 否 | 作品名称 |
| `creator_name` | TEXT | 否 | 原作作者或图片创作者 |
| `creation_year_text` | TEXT | 否 |  |
| `source_name` | TEXT | 是 | 博物馆、素材站或团队 |
| `source_url` | TEXT | 是 | 具体作品/素材页，不只写站点首页 |
| `license_type` | TEXT | 是 | 如 `CC0-1.0`、`TEAM_OWNED`、`AI_GENERATED_TERMS_REVIEWED` |
| `license_url` | TEXT | 否 | 对应许可页 |
| `attribution_text` | TEXT | 否 | 产品实际应显示的署名 |
| `commercial_use_allowed` | BOOLEAN | 是 | 已核验结果 |
| `modification_allowed` | BOOLEAN | 是 | 已核验结果 |
| `territory_note` | TEXT | 否 | 地区限制 |
| `expiry_at` | TIMESTAMP | 否 | 授权有期限时填写 |
| `evidence_path` | TEXT | 否 | 授权截图、合同或页面快照路径 |
| `verified_by` | TEXT | 是 | 核验人 |
| `verified_at` | TIMESTAMP | 是 | 核验时间 |
| `verification_note` | TEXT | 否 | 风险说明 |

不得仅凭“画家去世很久”把 `commercial_use_allowed` 设为 `true`；数字图像来源和馆方条款必须单独核验。

## 6. 练习聚合

### 6.1 `exercise`

一次从看图到日记的完整练习，是状态机聚合根。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `exercise_id` | UUID | 是 | 客户端预生成主键 |
| `scene_id` | UUID | 是 | 外键到 `scene` |
| `device_subject` | TEXT | 是 | 随机安装主体，不是硬件 ID |
| `state` | ENUM | 是 | 见状态枚举 |
| `version` | INTEGER | 是 | 乐观锁版本，从 1 开始 |
| `ai_mode` | ENUM | 否 | 尚未调用 AI 时为空；之后为 `ONLINE` 或 `FALLBACK_DEMO` |
| `used_fallback` | BOOLEAN | 是 | 任一步骤使用固定数据后为 `true` |
| `fixture_version` | TEXT | 否 | 使用固定数据时记录 |
| `resume_state` | ENUM | 否 | `PAUSED`、`FAILED` 时指向恢复目标 |
| `started_at` | TIMESTAMP | 是 | 用户打开该次练习时 |
| `completed_at` | TIMESTAMP | 否 | 形成日记时 |
| `duration_seconds` | INTEGER | 否 | 完成时计算，排除明显后台时长 |
| `created_at` | TIMESTAMP | 是 |  |
| `updated_at` | TIMESTAMP | 是 |  |

一次练习只要有任一步骤使用固定数据，聚合字段 `ai_mode` 记为 `FALLBACK_DEMO`、`used_fallback=true`；每一条 AI 生成记录仍保留自己的精确来源。

状态枚举：

- `DRAFTING`
- `GUIDING`
- `CLUES_READY`
- `REVISING`
- `FEEDBACK_PENDING`
- `COMPLETED`
- `PAUSED`
- `FAILED`

`PAUSED` 和 `FAILED` 是可恢复包装状态，必须同时有 `resume_state`。普通网络异常只改变请求状态，不必改变练习 `state`。

### 6.2 `draft`

保存用户原文，初稿和二稿分行存储，不能复用同一字段。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `draft_id` | UUID | 是 | 主键 |
| `exercise_id` | UUID | 是 | 外键 |
| `draft_kind` | ENUM | 是 | `INITIAL`、`REVISION` |
| `text` | TEXT | 是 | 用户原文 |
| `character_count` | INTEGER | 是 |  |
| `content_hash` | TEXT | 是 | 保存时计算 |
| `is_submitted` | BOOLEAN | 是 | 提交后正文不可变 |
| `client_saved_at` | TIMESTAMP | 是 | 最近一次本地保存 |
| `submitted_at` | TIMESTAMP | 否 |  |
| `created_at` | TIMESTAMP | 是 |  |
| `updated_at` | TIMESTAMP | 是 |  |

唯一约束：`(exercise_id, draft_kind)`。如未来允许多次改写，新增 `revision_no`，不要覆盖历史二稿。

本地自动保存只更新 `is_submitted=false` 的记录。初稿一旦提交，任何更新正文的 SQL 都应被 Repository 拒绝。

## 7. AI 引导

### 7.1 `guidance_round`

记录系统提出的每一个问题。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `round_id` | UUID | 是 | 主键 |
| `exercise_id` | UUID | 是 | 外键 |
| `round` | INTEGER | 是 | 从 1 连续递增，只能为 1、2、3 |
| `acknowledgement` | TEXT | 否 | 对用户文字的简短承接 |
| `question` | TEXT | 是 | 一轮一个主问题 |
| `dimension` | ENUM | 是 | 见下方维度 |
| `evidence_quote` | TEXT | 是 | 必须来自初稿或已有回答 |
| `ready_for_rewrite` | BOOLEAN | 是 | 是否允许结束追问 |
| `is_final_round` | BOOLEAN | 是 | 仅第 3 轮为 `true` |
| `ai_mode` | ENUM | 是 | `ONLINE`、`FALLBACK_DEMO` |
| `prompt_version` | TEXT | 是 | 固定为 `question-guide-v1` |
| `request_id` | TEXT | 是 | 端到端追踪 |
| `latency_ms` | INTEGER | 否 |  |
| `created_at` | TIMESTAMP | 是 |  |

唯一约束：

- `(exercise_id, round)`；
- 同一练习最多一条没有回答的轮次，可由事务或部分唯一索引保证；
- MVP `round` 不超过 3。

`dimension`：

- `visual`
- `auditory`
- `temperature_touch`
- `action`
- `emotion`
- `association_story`

### 7.2 `guidance_answer`

问题与回答一对一。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `answer_id` | UUID | 是 | 主键 |
| `round_id` | UUID | 是 | 唯一外键 |
| `exercise_id` | UUID | 是 | 冗余外键，便于事务校验 |
| `text` | TEXT | 是 | 用户原文 |
| `character_count` | INTEGER | 是 |  |
| `content_hash` | TEXT | 是 |  |
| `client_saved_at` | TIMESTAMP | 是 | 本地先保存时间 |
| `submitted_at` | TIMESTAMP | 是 | 提交时间 |
| `created_at` | TIMESTAMP | 是 |  |

回答提交后默认不可覆盖。用户若想修正，应在尚未提交时编辑；已提交后的修订属于赛后能力。

## 8. 表达线索

### 8.1 `clue`

AI 只能整理用户已经发现的内容。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `clue_id` | UUID | 是 | 主键 |
| `exercise_id` | UUID | 是 | 外键 |
| `dimension` | ENUM | 是 | `visual`、`auditory`、`temperature_touch`、`action`、`emotion`、`association_story` |
| `content` | TEXT | 是 | 短语，不是完整范文 |
| `source_type` | ENUM | 是 | `initial_draft`、`guide_answer` |
| `source_id` | UUID | 是 | 对应 `draft_id` 或 `answer_id` |
| `evidence_quote` | TEXT | 是 | `source_id` 对应用户原文中的连续子串 |
| `sort_order` | INTEGER | 是 |  |
| `selected_by_user` | BOOLEAN | 是 | 默认可为 `true`，用户可取消 |
| `ai_mode` | ENUM | 是 | `ONLINE`、`FALLBACK_DEMO` |
| `prompt_version` | TEXT | 是 | 固定为 `clue-extraction-v1` |
| `request_id` | TEXT | 是 |  |
| `created_at` | TIMESTAMP | 是 |  |

接口序列化为 `clues.items[id,dimension,content,sourceType,sourceId,evidenceQuote]`，并从 `selected_by_user=true` 的记录组装 `selectedClueIds`。保存前应校验 `evidence_quote` 确实存在于对应来源。无法定位的 AI 线索应丢弃或进入固定降级，不能带着伪造证据展示。

模型输出中的 `omittedDimensions` 与 `summary` 只用于 Orchestrator 校验和诊断，不进入公开 DTO，也不写入练习数据。固定 fixture 中的语义线索 ID 由 `FixedFixtureAdapter` 映射为 UUID 后再持久化。

## 9. 五维反馈

### 9.1 `feedback_report`

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `feedback_id` | UUID | 是 | 主键 |
| `exercise_id` | UUID | 是 | 唯一外键 |
| `headline` | TEXT | 是 | 简短概括，例如“等待从结论变成了过程” |
| `overall_observation` | TEXT | 是 | 温和、具体，说明总体变化 |
| `next_practice_suggestion` | TEXT | 是 | 下一次练习的一个轻量方向，不得包含可直接提交的完整范文 |
| `ai_mode` | ENUM | 是 | `ONLINE`、`FALLBACK_DEMO` |
| `prompt_version` | TEXT | 是 | 固定为 `final-feedback-v1` |
| `request_id` | TEXT | 是 |  |
| `created_at` | TIMESTAMP | 是 |  |

MVP 反馈结构不存 AI 范文。赛后若增加参考表达，应独立建模并保持二稿后的状态门禁；公版文学内容只能关联经过人工核验的内容记录，模型不能临时生成作者和出处。

### 9.2 `feedback_dimension`

固定五条，不记录机械总分。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `dimension_id` | UUID | 是 | 主键 |
| `feedback_id` | UUID | 是 | 外键 |
| `dimension` | ENUM | 是 | 固定五维 |
| `change` | ENUM | 是 | `clear_growth`、`emerging`、`maintained`、`not_observed` |
| `feedback` | TEXT | 是 | 解释变化，不评价人格或天赋 |
| `next_step` | TEXT | 是 | 一条可行动建议 |
| `sort_order` | INTEGER | 是 |  |

固定五维：

- `observation_detail`：观察细节；
- `sensory_use`：感官使用；
- `emotion_precision`：情绪准确度；
- `language_variety`：语言丰富度；
- `scene_narrative`：画面与叙事感。

唯一约束：`(feedback_id, dimension)`。必须恰好五条。

### 9.3 `feedback_evidence`

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `evidence_id` | UUID | 是 | 主键 |
| `dimension_id` | UUID | 是 | 外键 |
| `evidence_side` | ENUM | 是 | `before`、`after` |
| `quote_text` | TEXT | 是 | `before` 来自初稿，`after` 来自二稿 |
| `start_offset` | INTEGER | 否 |  |
| `end_offset` | INTEGER | 否 |  |
| `sort_order` | INTEGER | 是 |  |

接口按 `evidence_side` 分别组装 `beforeEvidence[]` 与 `afterEvidence[]`。引用必须经过子串校验；校验失败时不展示该证据。`change=not_observed` 时允许没有证据，其他变化至少保留一条可靠证据。

## 10. 成长日记

### 10.1 `journal_entry`

成长日记是一次完成练习的不可变快照，确保以后修改场景文案、Prompt 或固定数据时，历史记录仍保持原样。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `journal_entry_id` | UUID | 是 | 主键 |
| `exercise_id` | UUID | 是 | 唯一外键 |
| `scene_id` | UUID | 是 | 便于查询 |
| `scene_snapshot_json` | JSON/TEXT | 是 | 当时的场景名、缩略图键和署名摘要 |
| `initial_text_snapshot` | TEXT | 是 | 初稿快照 |
| `revision_text_snapshot` | TEXT | 是 | 二稿快照 |
| `feedback_snapshot_json` | JSON/TEXT | 是 | 五维反馈与证据快照 |
| `ai_mode` | ENUM | 否 | `ONLINE`、`FALLBACK_DEMO`；未使用 AI 时可空 |
| `practice_date_local` | DATE | 是 | 按设备时区计算打卡 |
| `duration_seconds` | INTEGER | 是 |  |
| `self_authorship_rating` | INTEGER | 否 | 1～5 |
| `would_practice_again` | BOOLEAN | 否 | 赛前验证字段 |
| `created_at` | TIMESTAMP | 是 |  |

虽然日记保存快照，规范化的 `draft`、`guidance_round`、`clue` 和 `feedback` 记录仍保留，用于完整查看和验证。

连续打卡由不同 `practice_date_local` 的完成日记计算，不把“连续天数”作为唯一事实存进 Preferences。

### 10.2 可选的 `saved_expression`

词语卡片和收藏句子属于 P1。如实现，使用：

| 字段 | 类型 | 必需 | 说明 |
| --- | --- | --- | --- |
| `saved_expression_id` | UUID | 是 | 主键 |
| `journal_entry_id` | UUID | 否 | 来源日记 |
| `text` | TEXT | 是 | 用户主动收藏的词或句 |
| `source_type` | ENUM | 是 | `USER_TEXT`、`WORD_CARD`、`REFERENCE` |
| `source_note` | TEXT | 否 | 来源说明 |
| `created_at` | TIMESTAMP | 是 |  |

不要自动把 AI 参考表达当成用户收藏。

## 11. 请求可靠性数据

### 11.1 `pending_request`（客户端）

保证网络失败不影响本地练习，并支持使用原幂等键重试。

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `pending_request_id` | UUID | 是 | 主键 |
| `exercise_id` | UUID | 是 | 外键 |
| `operation_type` | ENUM | 是 | 如 `SUBMIT_INITIAL`、`NEXT_GUIDANCE`、`GENERATE_FEEDBACK` |
| `idempotency_key` | TEXT | 是 | 唯一 |
| `expected_version` | INTEGER | 是 | 发起时服务端期望版本 |
| `request_body_json` | JSON/TEXT | 是 | 不含密钥 |
| `request_status` | ENUM | 是 | `PENDING`、`IN_FLIGHT`、`RETRYABLE`、`SUCCEEDED`、`CANCELLED` |
| `attempt_count` | INTEGER | 是 | 默认 0 |
| `last_error_code` | TEXT | 否 |  |
| `last_request_id` | TEXT | 否 |  |
| `next_retry_at` | TIMESTAMP | 否 |  |
| `created_at` | TIMESTAMP | 是 |  |
| `updated_at` | TIMESTAMP | 是 |  |

应用异常退出后，将遗留的 `IN_FLIGHT` 改为 `RETRYABLE`。用户答案提交不应在后台无限自动重放；恢复后由用户确认重试或切换固定模式。

### 11.2 `idempotency_record`（后端）

| 字段 | 类型 | 必需 | 约束 / 说明 |
| --- | --- | --- | --- |
| `idempotency_id` | UUID | 是 | 主键 |
| `device_subject` | TEXT | 是 | 作用域 |
| `endpoint_key` | TEXT | 是 | 规范化端点 |
| `idempotency_key` | TEXT | 是 | 客户端请求头 |
| `request_hash` | TEXT | 是 | 规范化请求体哈希 |
| `response_status` | INTEGER | 否 | 完成后填写 |
| `response_body_json` | JSON/TEXT | 否 | 首次响应 |
| `record_status` | ENUM | 是 | `PROCESSING`、`COMPLETED`、`FAILED_RETRYABLE` |
| `created_at` | TIMESTAMP | 是 |  |
| `expires_at` | TIMESTAMP | 是 |  |

唯一约束：`(device_subject, endpoint_key, idempotency_key)`。

## 12. 数据不变量

数据库事务和领域服务必须共同保证：

1. 每次练习恰好一个已提交初稿；
2. 只有初稿提交后才能存在引导轮次；
3. 同一练习同时最多一个未回答问题；
4. 引导轮次按 1 连续递增，MVP 最多 3 轮；
5. 每条线索至少引用一段用户原文；
6. 二稿必须由用户输入，不能从参考表达复制为系统生成字段；
7. 二稿提交前不能存在反馈报告或参考表达；
8. 一个反馈报告恰好有五个不同维度；
9. 除 `change=not_observed` 外，每个反馈维度至少一条经过校验的文本证据；
10. 完成练习必须同时存在已提交初稿、已提交二稿和反馈；
11. 一个练习最多生成一条正式成长日记；
12. 发布场景的主图必须有有效版权记录；
13. `ARTWORK` 的揭晓策略必须为二稿后；
14. AI 或固定数据来源必须保存在每条问题、线索和反馈上；
15. 状态版本只增不减。

## 13. 关键事务

### 13.1 提交初稿

同一事务：

1. 更新 `draft(INITIAL)` 为已提交；
2. 将 `exercise.state` 从 `DRAFTING` 改为 `GUIDING`；
3. `exercise.version + 1`；
4. 新增 `pending_request(SUBMIT_INITIAL)`。

事务提交后才发网络请求。

### 13.2 保存问题

同一事务：

1. 校验没有未回答问题；
2. 插入 `guidance_round`；
3. 更新 `exercise.ai_mode` 和 `used_fallback`；
4. 更新服务端版本或本地已确认版本；
5. 标记对应 `pending_request` 成功。

### 13.3 提交二稿

同一事务：

1. 保存并冻结 `draft(REVISION)`；
2. 保存用户选择的线索；
3. 将状态改为 `FEEDBACK_PENDING`；
4. 递增版本；
5. 新增 `pending_request(SUBMIT_REVISION)`。

### 13.4 完成并生成日记

同一事务：

1. 校验初稿、二稿和反馈齐全；
2. 生成 `journal_entry` 快照；
3. 更新 `exercise.state=COMPLETED` 和 `completed_at`；
4. 清除 Preferences 中的当前练习指针；
5. 新增服务端完成标记请求。

服务端完成标记失败不能回滚本地日记。

## 14. 索引建议

MVP 至少建立：

- `scene(status, sort_order)`；
- `exercise(device_subject, updated_at DESC)`；
- `exercise(state, updated_at DESC)`；
- `draft(exercise_id, draft_kind)` 唯一；
- `guidance_round(exercise_id, round)` 唯一；
- `guidance_answer(round_id)` 唯一；
- `clue(exercise_id, sort_order)`；
- `feedback_report(exercise_id)` 唯一；
- `feedback_dimension(feedback_id, dimension)` 唯一；
- `journal_entry(exercise_id)` 唯一；
- `journal_entry(practice_date_local DESC)`；
- `pending_request(request_status, next_retry_at)`；
- `idempotency_record(device_subject, endpoint_key, idempotency_key)` 唯一；
- `asset_rights(asset_id)` 唯一。

## 15. 本地恢复校验

应用启动读取未完成练习后，按以下顺序检查：

| 当前状态 | 必须存在 | 缺失时的安全恢复 |
| --- | --- | --- |
| `DRAFTING` | 场景、本地初稿记录可选 | 回初稿页 |
| `GUIDING` | 已提交初稿 | 缺初稿则阻止联网并提示恢复备份 |
| `CLUES_READY` | 初稿、已回答轮次、至少一条线索 | 缺线索则重新整理或固定降级 |
| `REVISING` | 初稿、线索、二稿草稿可选 | 回二稿页 |
| `FEEDBACK_PENDING` | 已提交初稿和二稿 | 重新请求反馈或固定降级 |
| `COMPLETED` | 日记快照 | 缺日记时重新生成本地快照 |
| `PAUSED` | `resume_state` 及其必需数据 | 回到 `resume_state` |
| `FAILED` | `resume_state`、正文和最近错误 | 重试当前步骤或固定降级后回到 `resume_state` |

任何修复都保留已有用户正文，并记录诊断事件；不得静默删除练习。

## 16. 隐私与保留

MVP 建议：

- `device_subject` 使用应用首次启动时生成的随机值；
- 不采集真实姓名、手机号、通讯录和精确位置；
- 后端日志不记录完整用户正文；
- 后端练习镜像设定明确保留期限，并在隐私说明中披露；
- 删除本地练习时同时删除其草稿、轮次、答案、线索、反馈、日记和待请求；
- 版权记录、Prompt 版本和不含正文的聚合诊断可按项目需要长期保留；
- 赛前研究数据单独去标识化，不与正式练习表混用。

## 17. MVP 与赛后扩展

| 领域 | MVP | 赛后 |
| --- | --- | --- |
| 用户 | 随机安装主体 | 账号、注销、导出 |
| 草稿 | 一个初稿、一个二稿 | 多次改写历史、版本分支 |
| 日记 | 本地不可变快照 | 加密云同步、跨设备合并 |
| 能力变化 | 单次五维证据 | 长期趋势与个性化目标 |
| 素材 | P0 人工登记黄金场景；P1 内容包扩展至 5 张 | 内容后台、授权到期提醒 |
| 媒体 | 图片元数据 | 视频、音频、转写片段 |
| AI 审计 | Prompt 版本、模式、请求 ID | A/B 实验、评测数据集 |
| 收藏 | 可选词句 | 复习计划、主动运用任务 |

赛后扩展不能破坏历史日记：所有历史展示应优先读取快照，而不是用新 Prompt 重新计算旧反馈。

## 18. 数据验收清单

- [ ] 杀进程后初稿、当前回答和二稿草稿均可恢复；
- [ ] 初稿提交后无法被二稿写入覆盖；
- [ ] 同一问题重复提交只产生一个回答；
- [ ] 线索证据可以在原始用户文字中定位；
- [ ] 反馈固定五维、无总分、每维有证据；
- [ ] 固定 JSON 模式不会覆盖用户真实正文；
- [ ] 日记保留当时场景、前后文本、反馈和模式快照；
- [ ] 连续打卡能从日记日期重算；
- [ ] 名画标题只存在揭晓数据，不进入观察阶段 DTO；
- [ ] 所有发布素材都有来源、许可、核验人与核验时间；
- [ ] 网络请求失败只改变请求状态，不破坏练习状态；
- [ ] 所有 ID、版本和时间字段与 [API 契约](06-api-contract.md) 一致。
