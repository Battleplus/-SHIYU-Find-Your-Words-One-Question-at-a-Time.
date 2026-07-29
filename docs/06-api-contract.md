# 06｜API 契约

## 1. 适用范围

本文定义 HarmonyOS 客户端与拾语单体后端在黑客松 MVP 中使用的 JSON API。目标是让客户端、后端、固定演示数据可以并行开发，并共同遵守：

> 用户提交二稿之前，接口不得返回完整范文或可直接拼成完整范文的长段落。

客户端本地数据库是用户输入的第一落点。API 成功与否不能决定初稿、回答和二稿是否保存。

## 2. 通用约定

### 2.1 基础地址与传输

- 基础路径：`https://{host}/api/v1`
- 编码：UTF-8
- 请求与响应：`application/json`
- 时间：ISO 8601 UTC，例如 `2026-08-01T09:30:00Z`
- ID：客户端生成的 UUID 字符串
- 文本换行：保留 `\n`
- 客户端不得携带大模型 API Key；模型凭据只由后端读取

### 2.2 通用请求头

| 请求头 | 必需 | 说明 |
| --- | --- | --- |
| `Content-Type: application/json` | 有请求体时 | 固定值 |
| `X-Request-Id` | 建议 | 客户端生成，用于端到端排障；缺失时由服务端生成 |
| `Idempotency-Key` | 所有变更接口必需 | 同一次用户动作重试时保持不变 |
| `X-Client-Version` | 必需 | 例如 `0.1.0-hackathon` |
| `X-Device-Subject` | MVP 必需 | 随机安装标识，不使用硬件序列号 |

MVP 没有正式账号登录。`X-Device-Subject` 只用于把后端练习镜像与当前安装关联，不能作为长期身份体系。赛后接入账号后改用标准认证令牌。

### 2.3 成功响应信封

```json
{
  "data": {},
  "meta": {
    "requestId": "req_01J4...",
    "serverTime": "2026-08-01T09:30:00Z",
    "aiMode": "ONLINE",
    "promptVersion": "question-guide-v1",
    "durationMs": 842
  }
}
```

`aiMode` 取值：

- `null`：非 AI 接口；
- `ONLINE`：通过在线模型生成且校验通过；
- `FALLBACK_DEMO`：使用明确标识的固定演示数据。

`aiMode=FALLBACK_DEMO` 时，额外返回 `fallbackOrigin=SERVER|CLIENT`；在线接口只会返回 `SERVER`，客户端本地 fixture 组装的响应使用 `CLIENT`。非 AI 接口不返回 `aiMode` 或 `fallbackOrigin`，其 `promptVersion` 为 `null`。

### 2.4 错误响应信封

```json
{
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "练习已在其他请求中更新，请刷新当前状态后重试。",
    "retryable": false,
    "requestId": "req_01J4...",
    "details": {
      "expectedVersion": 4,
      "currentVersion": 5,
      "currentState": "GUIDING"
    }
  },
  "meta": {
    "serverTime": "2026-08-01T09:30:00Z"
  }
}
```

客户端向用户展示友好文案，诊断页和日志保留 `code` 与 `requestId`；不得把模型供应商的原始异常直接展示给用户。

### 2.5 文本限制

| 字段 | MVP 限制 |
| --- | --- |
| 初稿 | 1～500 个 Unicode 字符 |
| 每轮回答 | 1～500 个 Unicode 字符 |
| 二稿 | 1～1500 个 Unicode 字符 |
| 单个问题 | 1～80 个 Unicode 字符，只允许一个主问题 |
| 承接语 | 0～40 个 Unicode 字符 |
| 单条线索 | 1～80 个 Unicode 字符 |
| 单条反馈证据 | 1～200 个 Unicode 字符 |

字符数按用户可见字符近似计算。客户端可提前提示，服务端仍必须重新校验。

## 3. 练习状态与版本

### 3.1 状态枚举

```text
DRAFTING
→ GUIDING
→ CLUES_READY
→ REVISING
→ FEEDBACK_PENDING
→ COMPLETED
```

`PAUSED` 与 `FAILED` 是可恢复包装状态，响应必须同时给出 `resumeState`。普通网络错误不必改变练习状态；后端失败后，客户端通常保留当前领域状态，并单独记录请求为 `RETRYABLE`。只有当前步骤不能继续且需要明确恢复入口时才进入 `FAILED`。

### 3.2 乐观锁

除创建练习外，每个变更请求体都包含：

```json
{
  "expectedVersion": 3
}
```

服务端只在当前 `version` 等于 `expectedVersion` 时执行操作，成功后递增版本。冲突返回 `409 VERSION_CONFLICT`。

### 3.3 幂等

- 所有变更接口必须携带 `Idempotency-Key`；
- 同一设备主体、端点和幂等键组成唯一范围；
- 同一键、同一规范化请求体重复请求：返回第一次的状态码和响应；
- 同一键、不同请求体：返回 `409 IDEMPOTENCY_CONFLICT`；
- 幂等记录至少覆盖黑客松演示周期；
- 客户端只有在用户明确发起新动作时才生成新键，超时重试沿用旧键。

## 4. 健康检查

### `GET /health`

用于演示前检查后端与模型能力，不创建练习。

响应：

```json
{
  "data": {
    "status": "UP",
    "database": "UP",
    "ai": "UP",
    "fixedDemoAvailable": true,
    "fixtureVersion": "rainy-bus-stop/v1"
  },
  "meta": {
    "requestId": "req_health_01",
    "serverTime": "2026-08-01T09:20:00Z",
    "promptVersion": null,
    "durationMs": 35
  }
}
```

`ai` 可为 `UP`、`DEGRADED`、`DOWN`、`UNKNOWN`。模型不可用时，只要固定演示数据可用，整体 `status` 可以是 `DEGRADED`。

## 5. 场景接口

### 5.1 获取场景列表

`GET /scenes?status=PUBLISHED&limit=20`

响应：

```json
{
  "data": {
    "items": [
      {
        "sceneId": "2d68df70-5ed7-4d8f-8742-e3cb83da11ac",
        "slug": "rainy-bus-stop",
        "sceneType": "LIFE",
        "displayName": "雨夜公交站",
        "thumbnail": {
          "assetKey": "scene/rainy-bus-stop/thumb",
          "url": "https://cdn.example.com/scenes/rainy-bus-stop-thumb.webp",
          "width": 720,
          "height": 480
        },
        "observationPrompt": "请用一两句话描述你看到了什么，不要急着写得漂亮。",
        "estimatedMinutes": 3,
        "fixtureAvailable": true,
        "copyrightStatus": "VERIFIED"
      }
    ],
    "nextCursor": null
  },
  "meta": {
    "requestId": "req_scene_list_01",
    "serverTime": "2026-08-01T09:21:00Z",
    "promptVersion": null,
    "durationMs": 23
  }
}
```

未通过版权校验或状态不是 `PUBLISHED` 的场景不能返回给普通客户端。

### 5.2 获取观察阶段场景

`GET /scenes/{sceneId}`

响应：

```json
{
  "data": {
    "sceneId": "2d68df70-5ed7-4d8f-8742-e3cb83da11ac",
    "sceneType": "ARTWORK",
    "displayName": "名画一刻 · 01",
    "image": {
      "assetKey": "scene/artwork-01/full",
      "url": "https://cdn.example.com/scenes/artwork-01.webp",
      "width": 1600,
      "height": 1200,
      "altText": "一幅室内人物场景画"
    },
    "observationPrompt": "先不看标题和作者，说说你最先注意到什么。",
    "revealPolicy": "AFTER_REVISION_SUBMITTED",
    "copyrightBadge": "开放授权素材"
  },
  "meta": {
    "requestId": "req_scene_01",
    "serverTime": "2026-08-01T09:22:00Z",
    "promptVersion": null,
    "durationMs": 18
  }
}
```

对于 `ARTWORK`，此接口在二稿前不得返回真实作品标题、作者、艺术史解读或预设情绪标签。

### 5.3 揭晓名画信息

`GET /scenes/{sceneId}/reveal?exerciseId={exerciseId}`

服务端校验该设备主体下练习已经提交二稿，即状态至少为 `FEEDBACK_PENDING`。

响应：

```json
{
  "data": {
    "sceneId": "e86e6d9d-7b3f-4cc5-a91d-d1fdca818d80",
    "artwork": {
      "title": "作品标题",
      "creator": "作者姓名",
      "yearText": "约 1888 年",
      "context": "不超过 120 字的事实性背景，不把某一种情绪解释成标准答案。"
    },
    "rights": {
      "sourceName": "馆藏机构",
      "sourceUrl": "https://example.org/object/123",
      "licenseType": "CC0-1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attributionText": "作品、作者、馆藏与图像来源",
      "commercialUseAllowed": true,
      "modificationAllowed": true,
      "verifiedAt": "2026-07-30T08:00:00Z"
    }
  },
  "meta": {
    "requestId": "req_reveal_01",
    "serverTime": "2026-08-01T09:32:00Z",
    "promptVersion": null,
    "durationMs": 20
  }
}
```

状态不满足时返回 `409 REVEAL_NOT_ALLOWED`。

## 6. 练习接口

### 6.1 创建练习

`POST /exercises`

请求：

```json
{
  "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
  "sceneId": "2d68df70-5ed7-4d8f-8742-e3cb83da11ac",
  "startedAt": "2026-08-01T09:25:00Z",
  "modePreference": "AUTO",
  "fixtureVersion": "rainy-bus-stop/v1"
}
```

`modePreference`：

- `AUTO`：在线可用时用 AI，否则允许降级；
- `ONLINE_ONLY`：失败时返回错误，由客户端决定是否切换；
- `FALLBACK_DEMO`：仅在后端显式启用演示模式时可用。

响应 `201`：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "sceneId": "2d68df70-5ed7-4d8f-8742-e3cb83da11ac",
    "state": "DRAFTING",
    "version": 1,
    "startedAt": "2026-08-01T09:25:00Z"
  },
  "meta": {
    "requestId": "req_create_01",
    "serverTime": "2026-08-01T09:25:00Z",
    "promptVersion": null,
    "durationMs": 31
  }
}
```

客户端必须先用同一 `exerciseId` 创建本地记录。断网时无需等待此接口即可进入初稿页；切换固定模式后可只保存在本地。

### 6.2 查询练习镜像

`GET /exercises/{exerciseId}`

用于版本冲突排障和在线路径恢复。默认不用于覆盖本地尚未确认的编辑内容。

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "sceneId": "2d68df70-5ed7-4d8f-8742-e3cb83da11ac",
    "state": "GUIDING",
    "version": 4,
    "initialDraftSubmitted": true,
    "revisionSubmitted": false,
    "answeredRoundCount": 1,
    "openRound": 2,
    "updatedAt": "2026-08-01T09:28:00Z"
  },
  "meta": {
    "requestId": "req_get_exercise_01",
    "serverTime": "2026-08-01T09:28:01Z",
    "promptVersion": null,
    "durationMs": 16
  }
}
```

接口只返回恢复所需摘要。正文仍以客户端本地数据库为首选，完整服务端恢复属于赛后账号同步能力。

### 6.3 提交初稿

`POST /exercises/{exerciseId}/initial-draft:submit`

请求：

```json
{
  "expectedVersion": 1,
  "draftId": "0f49a27c-1133-4586-b69a-c62f3622ee27",
  "text": "一个人在雨里等公交。",
  "characterCount": 11,
  "clientSavedAt": "2026-08-01T09:26:10Z",
  "contentHash": "sha256:8b1d..."
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "draftId": "0f49a27c-1133-4586-b69a-c62f3622ee27",
    "state": "GUIDING",
    "version": 2,
    "submittedAt": "2026-08-01T09:26:11Z"
  },
  "meta": {
    "requestId": "req_initial_01",
    "serverTime": "2026-08-01T09:26:11Z",
    "promptVersion": null,
    "durationMs": 42
  }
}
```

初稿提交后不可通过此接口覆盖。重复请求依靠幂等键返回第一次结果。

## 7. 启发式追问接口

### 7.1 获取下一问

`POST /exercises/{exerciseId}/guidance:next`

请求：

```json
{
  "expectedVersion": 2,
  "round": 1,
  "modePreference": "AUTO",
  "clientContextHash": "sha256:12df..."
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "round": {
      "round": 1,
      "acknowledgement": "你写到他在“等”。",
      "question": "画面里的哪个动作，让你觉得他已经等了一段时间？",
      "dimension": "action",
      "evidenceQuote": "等公交",
      "readyForRewrite": false,
      "isFinalRound": false
    },
    "state": "GUIDING",
    "version": 3
  },
  "meta": {
    "requestId": "req_question_01",
    "serverTime": "2026-08-01T09:26:13Z",
    "aiMode": "ONLINE",
    "promptVersion": "question-guide-v1",
    "durationMs": 842
  }
}
```

约束：

- 同一时刻已有未回答问题时，不能再创建下一问；
- `question` 只包含一个主要问题，不能附带写作教程或完整示例；
- `evidenceQuote` 必须能在初稿或已有回答中找到；
- `round` 从 1 开始且连续，只能为 1、2、3；
- `dimension` 只能为 `visual`、`auditory`、`temperature_touch`、`action`、`emotion`、`association_story`；
- 第 2 轮起已有足够内容时可返回 `readyForRewrite=true`；第 3 轮必须同时返回 `readyForRewrite=true` 和 `isFinalRound=true`；
- 若后端选择固定数据，响应结构完全相同，仅 `aiMode=FALLBACK_DEMO`、`fallbackOrigin` 和 `promptVersion` 不同。

### 7.2 提交本轮回答

`POST /exercises/{exerciseId}/guidance/{round}:answer`

请求：

```json
{
  "expectedVersion": 3,
  "answerId": "28c07be3-917f-49a3-a2f1-3f443247dc09",
  "text": "他一直看向道路尽头，伞边还在滴水。",
  "characterCount": 18,
  "clientSavedAt": "2026-08-01T09:27:20Z",
  "contentHash": "sha256:9ca0..."
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "round": 1,
    "answeredAt": "2026-08-01T09:27:21Z",
    "answeredRoundCount": 1,
    "canRequestNext": true,
    "mustOrganizeClues": false,
    "state": "GUIDING",
    "version": 4
  },
  "meta": {
    "requestId": "req_answer_01",
    "serverTime": "2026-08-01T09:27:21Z",
    "promptVersion": null,
    "durationMs": 38
  }
}
```

问题不存在、已回答或不属于该练习时返回状态错误，不得自动把答案挂到其他轮次。

## 8. 表达线索接口

### `POST /exercises/{exerciseId}/clues:organize`

仅当没有未回答问题，且已达到允许重写条件时调用。

请求：

```json
{
  "expectedVersion": 8,
  "modePreference": "AUTO"
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "clues": {
      "items": [
        {
          "id": "6acfe942-3611-4da8-ac98-01e83dc3dfc1",
          "dimension": "visual",
          "content": "伞边还在滴水",
          "sourceType": "guide_answer",
          "sourceId": "28c07be3-917f-49a3-a2f1-3f443247dc09",
          "evidenceQuote": "伞边还在滴水"
        },
        {
          "id": "d07003fe-b9b1-4fc5-8634-d0069592e765",
          "dimension": "auditory",
          "content": "声音过去以后四周又安静下来",
          "sourceType": "guide_answer",
          "sourceId": "35c869cc-9a04-49c7-9a7a-5455b173a8f3",
          "evidenceQuote": "声音过去以后四周又安静下来"
        }
      ],
      "selectedClueIds": [
        "6acfe942-3611-4da8-ac98-01e83dc3dfc1",
        "d07003fe-b9b1-4fc5-8634-d0069592e765"
      ]
    },
    "state": "CLUES_READY",
    "version": 9
  },
  "meta": {
    "requestId": "req_clues_01",
    "serverTime": "2026-08-01T09:29:00Z",
    "aiMode": "ONLINE",
    "promptVersion": "clue-extraction-v1",
    "durationMs": 690
  }
}
```

约束：

- 每条线索的 `evidenceQuote` 必须能定位到 `sourceId` 对应的用户初稿或回答；
- 不得引入用户没有表达过的新事实；
- `content` 是短语，不得输出完整段落；
- `dimension` 取值：`visual`、`auditory`、`temperature_touch`、`action`、`emotion`、`association_story`；
- `sourceType` 取值：`initial_draft`、`guide_answer`；
- 客户端本地更新 `selectedClueIds`，不必为每次勾选调用后端。

模型输出中的 `omittedDimensions` 与 `summary` 只供 AI Orchestrator 做完整性校验和诊断，不属于客户端公开 DTO，也不持久化用户练习。`FixedFixtureAdapter` 读取聚合 fixture 时同样丢弃这两个字段；客户端只消费可追溯的 `items` 与 `selectedClueIds`。

客户端选择线索后，通过“开始重写”接口把练习推进至 `REVISING`，同时保存 `selectedClueIds`。

## 9. 二稿与反馈接口

### 9.1 开始重写

`POST /exercises/{exerciseId}/revision:start`

用户确认线索后调用；客户端必须先在本地保存选择结果和空白二稿记录。

请求：

```json
{
  "expectedVersion": 9,
  "selectedClueIds": [
    "6acfe942-3611-4da8-ac98-01e83dc3dfc1",
    "d07003fe-b9b1-4fc5-8634-d0069592e765"
  ]
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "state": "REVISING",
    "version": 10
  },
  "meta": {
    "requestId": "req_revision_start_01",
    "serverTime": "2026-08-01T09:29:20Z",
    "promptVersion": null,
    "durationMs": 24
  }
}
```

至少选择一条线索。线索必须属于当前练习；客户端可以随时修改二稿，但不为每次键入调用后端。

### 9.2 提交二稿

`POST /exercises/{exerciseId}/revision:submit`

请求：

```json
{
  "expectedVersion": 10,
  "draftId": "a36a66a4-2afb-41a2-a521-1f8a3d53547c",
  "text": "他站在雨里的站牌旁，隔一会儿就望向道路尽头。车轮压过积水的声音由远而近，又很快消失，却始终不是他等的那一辆。水从伞边一滴滴落下来，像把这段等待拉得更长。",
  "characterCount": 76,
  "selectedClueIds": [
    "6acfe942-3611-4da8-ac98-01e83dc3dfc1",
    "d07003fe-b9b1-4fc5-8634-d0069592e765"
  ],
  "clientSavedAt": "2026-08-01T09:31:00Z",
  "contentHash": "sha256:a5c8..."
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "draftId": "a36a66a4-2afb-41a2-a521-1f8a3d53547c",
    "state": "FEEDBACK_PENDING",
    "version": 11,
    "submittedAt": "2026-08-01T09:31:01Z"
  },
  "meta": {
    "requestId": "req_revision_01",
    "serverTime": "2026-08-01T09:31:01Z",
    "promptVersion": null,
    "durationMs": 45
  }
}
```

只有二稿持久化并进入 `FEEDBACK_PENDING` 后，服务端才接受反馈请求。

### 9.3 生成五维反馈

`POST /exercises/{exerciseId}/feedback:generate`

请求：

```json
{
  "expectedVersion": 11,
  "feedbackId": "f949f6be-6de0-451c-ac74-aa0b8f78c0bb",
  "modePreference": "AUTO"
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "feedback": {
      "feedbackId": "f949f6be-6de0-451c-ac74-aa0b8f78c0bb",
      "headline": "等待从结论变成了过程",
      "overallObservation": "初稿只说“等公交”，二稿用望向道路尽头、车声消失和伞边滴水，让等待变得可见、可听。",
      "dimensions": [
        {
          "dimension": "observation_detail",
          "change": "clear_growth",
          "beforeEvidence": [
            "一个人在雨里等公交"
          ],
          "afterEvidence": [
            "隔一会儿就望向道路尽头",
            "水从伞边一滴滴落下来"
          ],
          "feedback": "初稿是整体概括，二稿加入动作与可定位的雨水细节。",
          "nextStep": "下次可以再留意人物手部或脚步的细小动作。"
        },
        {
          "dimension": "sensory_use",
          "change": "clear_growth",
          "beforeEvidence": [
            "雨里"
          ],
          "afterEvidence": [
            "车轮压过积水的声音由远而近"
          ],
          "feedback": "二稿加入听觉，场景不再只有视觉信息。",
          "nextStep": "可以尝试补充雨夜的温度或衣物触感。"
        },
        {
          "dimension": "emotion_precision",
          "change": "emerging",
          "beforeEvidence": [
            "等公交"
          ],
          "afterEvidence": [
            "始终不是他等的那一辆"
          ],
          "feedback": "没有直接写情绪，而是用一次次落空表现等待。",
          "nextStep": "保持这种用动作呈现感受的方式。"
        },
        {
          "dimension": "language_variety",
          "change": "clear_growth",
          "beforeEvidence": [
            "一个人在雨里等公交"
          ],
          "afterEvidence": [
            "声音由远而近，又很快消失"
          ],
          "feedback": "二稿用声音的远近与消失展开过程，动词和句式更具体。",
          "nextStep": "优先选择准确动词，不必刻意堆叠形容词。"
        },
        {
          "dimension": "scene_narrative",
          "change": "clear_growth",
          "beforeEvidence": [
            "等公交"
          ],
          "afterEvidence": [
            "声音由远而近，又很快消失",
            "始终不是他等的那一辆"
          ],
          "feedback": "车辆靠近、落空、声音消失形成前后变化。",
          "nextStep": "可以想一想这段等待之前发生了什么。"
        }
      ],
      "nextPracticeSuggestion": "下次练习只挑一个声音，写清它出现前后场景怎样变化。"
    },
    "state": "FEEDBACK_PENDING",
    "feedbackReady": true,
    "version": 12
  },
  "meta": {
    "requestId": "req_feedback_01",
    "serverTime": "2026-08-01T09:31:04Z",
    "aiMode": "ONLINE",
    "promptVersion": "final-feedback-v1",
    "durationMs": 1120
  }
}
```

反馈约束：

- 固定五个维度，不返回总分；
- 五维固定为 `observation_detail`、`sensory_use`、`emotion_precision`、`language_variety`、`scene_narrative`；
- `change` 只能为 `clear_growth`、`emerging`、`maintained`、`not_observed`；
- `beforeEvidence` 和 `afterEvidence` 中的每一项必须是初稿或二稿中的连续原文；
- `not_observed` 允许两个证据数组为空，其他等级至少有一条可靠证据；
- 不评价用户天赋，不使用羞辱性或诊断性语言；
- `headline` 和 `overallObservation` 只概括变化，不返回总分；
- `nextPracticeSuggestion` 只给下一次练习一个轻量方向，不得替用户写好可提交的完整句子；
- AI 参考表达和公版文学短引不属于本接口；如赛后增加，必须使用二稿后的独立接口，并且公版内容只来自人工审核库。

## 10. 完成练习

### `POST /exercises/{exerciseId}:complete`

客户端先在本地事务中创建成长日记，再调用此接口标记服务端镜像完成。

请求：

```json
{
  "expectedVersion": 12,
  "journalEntryId": "d9ffed31-b967-473c-af50-416c6724ba58",
  "completedAt": "2026-08-01T09:32:00Z",
  "durationSeconds": 405,
  "selfAuthorshipRating": 5,
  "wouldPracticeAgain": true
}
```

响应：

```json
{
  "data": {
    "exerciseId": "75f8503c-79a9-45da-bc55-20ec45073509",
    "journalEntryId": "d9ffed31-b967-473c-af50-416c6724ba58",
    "state": "COMPLETED",
    "version": 13,
    "completedAt": "2026-08-01T09:32:00Z"
  },
  "meta": {
    "requestId": "req_complete_01",
    "serverTime": "2026-08-01T09:32:01Z",
    "promptVersion": null,
    "durationMs": 27
  }
}
```

即使此接口失败，本地日记仍保留，并明确显示“仅保存在本机”。MVP 不承诺云端日记同步。

## 11. 错误码

| HTTP | 错误码 | `retryable` | 处理 |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | false | 标出非法字段，保留本地内容 |
| 400 | `TEXT_TOO_LONG` | false | 引导用户缩短，不截断后静默提交 |
| 400 | `UNSUPPORTED_CLIENT_VERSION` | false | 提示更新应用 |
| 403 | `DEVICE_SUBJECT_MISMATCH` | false | 不返回其他安装的练习 |
| 404 | `SCENE_NOT_FOUND` | false | 回到场景列表 |
| 404 | `EXERCISE_NOT_FOUND` | false | 保留本地练习，可切换固定模式 |
| 404 | `GUIDANCE_ROUND_NOT_FOUND` | false | 刷新练习镜像，不重挂答案 |
| 409 | `INVALID_STATE_TRANSITION` | false | 读取当前状态，恢复到合法页面 |
| 409 | `VERSION_CONFLICT` | false | 比较本地与服务端版本，不盲目覆盖 |
| 409 | `IDEMPOTENCY_CONFLICT` | false | 生成诊断信息，禁止自动换键重放 |
| 409 | `OPEN_GUIDANCE_ROUND_EXISTS` | false | 展示已存在的未回答问题 |
| 409 | `GUIDANCE_ROUND_ALREADY_ANSWERED` | false | 读取第一次结果 |
| 409 | `REVEAL_NOT_ALLOWED` | false | 二稿提交后再揭晓 |
| 422 | `AI_OUTPUT_INVALID` | true | 后端重试一次，随后建议固定模式 |
| 422 | `ANTI_GHOSTWRITING_RULE_VIOLATION` | true | 丢弃模型内容并降级，绝不透传 |
| 422 | `CONTENT_REJECTED` | false | 给出温和、安全的替代练习说明 |
| 429 | `RATE_LIMITED` | true | 按 `retryAfterSeconds` 等待或降级 |
| 500 | `INTERNAL_ERROR` | true | 保留本地状态，允许重试 |
| 502 | `AI_PROVIDER_ERROR` | true | 切换固定数据 |
| 503 | `AI_UNAVAILABLE` | true | 切换固定数据 |
| 503 | `FALLBACK_DEMO_UNAVAILABLE` | false | 使用客户端内置黄金 fixture |
| 504 | `AI_TIMEOUT` | true | 切换固定数据，不清空页面 |

错误 `details` 不得包含模型 API Key、完整 Prompt、供应商原始响应或其他用户正文。

## 12. 固定 JSON 契约

[`samples/rainy-bus-stop-demo.json`](../samples/rainy-bus-stop-demo.json) 是黄金场景的**聚合数据源**，不是可被页面直接消费的某一个接口响应。`FixedFixtureAdapter` 根据当前端点和状态从聚合数据中抽取相应片段，注入当前用户的 ID、正文、版本和时间，再组装为与在线成功响应相同的逐接口 DTO。fixture 中 `clue_action_01` 等语义 ID 只是聚合文件内的稳定引用键；适配器必须为每条线索生成 UUID，并在同一次组装中同步重写 `selectedClueIds` 和所有线索引用。

客户端 fixture 不模拟真实 HTTP，但其适配结果必须符合相同接口 Schema：

```json
{
  "data": {
    "exerciseId": "由当前本地练习注入",
    "round": {
      "round": 1,
      "acknowledgement": "你写到他在“等”。",
      "question": "画面里的哪个动作，让你觉得他已经等了一段时间？",
      "dimension": "action",
      "evidenceQuote": "等公交",
      "readyForRewrite": false,
      "isFinalRound": false
    },
    "state": "GUIDING",
    "version": 3
  },
  "meta": {
    "requestId": "offline:01J4...",
    "serverTime": "2026-08-01T09:26:13Z",
    "aiMode": "FALLBACK_DEMO",
    "fallbackOrigin": "CLIENT",
    "promptVersion": "question-guide-v1",
    "fixtureVersion": "rainy-bus-stop/v1",
    "durationMs": 0
  }
}
```

固定数据中的问题和反馈可以预置，但以下字段必须使用当前用户数据实时填充：

- `exerciseId`；
- 初稿和二稿原文；
- 回答原文；
- 线索证据引用；
- 完成时间和练习时长。

如果无法安全生成与用户文本一致的证据，固定反馈应使用保守描述并明确“演示模式”，不能伪造用户原文。

## 13. 调用顺序

```text
GET  /scenes
POST /exercises
POST /exercises/{id}/initial-draft:submit

循环 1～3 次（第 2 轮可提前结束，第 3 轮强制结束）：
POST /exercises/{id}/guidance:next
POST /exercises/{id}/guidance/{round}:answer

POST /exercises/{id}/clues:organize
POST /exercises/{id}/revision:start
POST /exercises/{id}/revision:submit
POST /exercises/{id}/feedback:generate
GET  /scenes/{sceneId}/reveal              # 仅名画
POST /exercises/{id}:complete
```

客户端每一步均遵守：

```text
本地事务保存
→ 创建 PendingRequest
→ 调用接口或固定适配器
→ 校验响应版本与结构
→ 本地事务保存响应
→ 页面更新
```

## 14. 契约测试清单

- [ ] 同一变更请求重复发送两次，只创建一条领域记录；
- [ ] 同一幂等键换请求体后返回 `IDEMPOTENCY_CONFLICT`；
- [ ] 错误 `expectedVersion` 返回当前服务端版本；
- [ ] 未提交初稿不能获取下一问；
- [ ] 未回答当前问题不能获取下一问或整理线索；
- [ ] 未提交二稿不能生成反馈、参考表达或揭晓名画；
- [ ] 下一问只包含一个问题且引用用户已有文字；
- [ ] 线索全部能追溯到初稿或回答；
- [ ] 五维反馈没有总分，且每一维有文本证据；
- [ ] 模型非法 JSON 不会原样进入客户端；
- [ ] 在线与固定 JSON 响应通过同一 Schema；
- [ ] 完成接口失败后，本地日记仍存在；
- [ ] 所有错误响应都包含 `requestId` 且不泄露敏感配置。

## 15. 赛后扩展

MVP 契约暂不包含：

- 用户注册、登录、令牌刷新；
- 云端日记列表和多设备合并；
- 用户上传图片或视频；
- 内容管理后台写接口；
- 语音文件上传与转写；
- 社区、点赞、排行榜和付费；
- Prompt A/B 分流和长期能力画像。

赛后新增这些能力时，应保持 `/api/v1` 的现有字段语义；破坏性变更使用新版本，不依赖客户端猜测服务端行为。
