/*
 * 网站内容数据源（示例内容，可在 /admin.html 可视化编辑后保存，也可直接改本文件）。
 * 注意：window.SITE_CONTENT = { ... }; 的格式由后台读写，请保留这一层包装。
 */
window.SITE_CONTENT = {
  "meta": {
    "title": "包奕飞 · 后端开发工程师｜个人简历",
    "description": "林一舟的个人简历主页——后端开发工程师，多项目Web 开发经验，专注企业级 Web 应用、数据可视化与性能优化。支持终端式互动浏览。",
    "author": "包奕飞",
    "siteUrl": "https://thebestone10.github.io/",
    "footerText": "用 html/ js/css  手写，托管于 GitHub Pages。",
    "demoNotice": ""
  },
  "profile": {
    "brand": "bao_yifei",
    "host": "bao_yifei",
    "name": "包奕飞",
    "alias": "Bao YiFei",
    "greeting": "你好，我是",
    "role": "后端开发工程师",
    "roleEn": "Back-End Developer",
    "statusEn": "OPEN TO WORK",
    "availability": "随时到岗",
    "jobStatus": "开放全职机会，1 个月内到岗",
    "experienceShort": "1年经验",
    "locationShort": "成都 / 远程",
    "taglinePrefix": "把复杂的问题，写成",
    "taglineHighlight": "智能",
    "taglineSuffix": "的界面。",
    "heroDesc1": "多项目Web 开发经验，专注企业级 Web 应用、数据可视化与性能优化。",
    "heroDesc2": "喜欢打磨功能细节，带来极致体验",
    "stats": [
      {
        "value": "1",
        "suffix": "+",
        "label": "年开发经验"
      },
      {
        "value": "2",
        "suffix": "+",
        "label": "个上线项目"
      },
      {
        "value": "",
        "suffix": "",
        "label": ""
      }
    ],
    "terminalCommand": "./say-hello",
    "terminalSticker": "{ \"open_to_work\": true }",
    "terminalPlaceholder": "输入 help",
    "terminalWelcome": [
      {
        "type": "ok",
        "text": "Resume compiled successfully — 0 errors, 0 warnings."
      },
      {
        "type": "arrow",
        "text": "你好！我是包奕飞，一名后端开发工程师。"
      },
      {
        "type": "arrow",
        "text": "1 年经验，专注 Web 应用、数据可视化与性能优化。"
      },
      {
        "type": "highlight",
        "text": "当前状态：开放全职机会 · 成都 / 远程"
      },
      {
        "type": "comment",
        "text": "输入 help 查看可用命令，或点击下方快捷指令 ↓"
      }
    ]
  },
  "about": {
    "leadGreeting": "你好，我是",
    "leadLine": "一名把用户需求放在第一位的后端开发工程师。",
    "paragraphs": [
      "我有 1年+ 的 Web 开发经验，主要做企业级 Web 应用与数据可视化产品。从需求评审、技术选型到上线监控，我习惯把问题想清楚再动手，也乐于为最后 10% 的体验投入额外精力。",
      "写代码之外，我喜欢研究设计系统、折腾效率工具，也正在学习ai。我相信好的工程师不仅要让代码跑起来，更要让团队协作更顺畅、让产品走得更远。"
    ],
    "principles": [
      {
        "title": "用户需求优先",
        "text": "好的代码，最终要服务于真实使用的人。每个交互细节都值得被认真对待。"
      },
      {
        "title": "性能是功能",
        "text": "每一次减少等待，都是在尊重用户。让快成为默认，而不是事后优化。"
      },
      {
        "title": "持续复盘",
        "text": "把踩过的坑，沉淀成团队可以复用的规范、组件与文档。"
      }
    ],
    "facts": [
      {
        "key": "name",
        "type": "string",
        "value": "包奕飞"
      },
      {
        "key": "alias",
        "type": "string",
        "value": "BaoYiFei"
      },
      {
        "key": "role",
        "type": "string",
        "value": "Back-End Developer"
      },
      {
        "key": "experience",
        "type": "string",
        "value": "1+ years"
      },
      {
        "key": "location",
        "type": "string",
        "value": "成都 · 支持远程"
      },
      {
        "key": "focus",
        "type": "list",
        "value": [
          "Web 应用",
          "数据可视化",
          "性能优化"
        ]
      },
      {
        "key": "status",
        "type": "string",
        "value": "开放全职机会"
      },
      {
        "key": "notice",
        "type": "string",
        "value": "1 个月内到岗"
      }
    ]
  },
  "skills": {
    "categories": [
      {
        "key": "backend",
        "kicker": "BACKEND & DATA",
        "title": "服务与数据",
        "desc": "不只画页面，也理解数据怎样流动。",
        "items": [
          {
            "name": "Node.js / NestJS",
            "level": 84
          },
          {
            "name": "REST / GraphQL",
            "level": 82
          },
          {
            "name": "PostgreSQL",
            "level": 78
          },
          {
            "name": "Docker / CI-CD",
            "level": 76
          },
          {
            "name": "Redis",
            "level": 74
          }
        ]
      },
      {
        "key": "frontend",
        "kicker": "FRONTEND",
        "title": "界面与交互",
        "desc": "让设计落地，让每一次点击都顺滑自然。",
        "items": [
          {
            "name": "maven",
            "level": 80
          },
          {
            "name": "java",
            "level": 87
          },
          {
            "name": "springboot",
            "level": 80
          },
          {
            "name": "swagger",
            "level": 80
          },
          {
            "name": "TypeScript",
            "level": 92
          },
          {
            "name": "React / Next.js",
            "level": 90
          },
          {
            "name": "Tailwind CSS",
            "level": 88
          },
          {
            "name": "Vue 3",
            "level": 84
          },
          {
            "name": "可视化 · ECharts / D3",
            "level": 82
          }
        ]
      },
      {
        "key": "craft",
        "kicker": "ENGINEERING",
        "title": "工程与体验",
        "desc": "让项目跑得快、改得动、也活得久。",
        "items": [
          {
            "name": "性能优化",
            "level": 90
          },
          {
            "name": "前端工程化",
            "level": 86
          },
          {
            "name": "组件库设计",
            "level": 84
          },
          {
            "name": "UI / UX 意识",
            "level": 82
          },
          {
            "name": "自动化测试",
            "level": 80
          }
        ]
      }
    ],
    "tools": [
      "Git",
      "Vite",
      "Webpack",
      "Vitest",
      "Playwright",
      "Storybook",
      "Figma",
      "Linux",
      "Nginx"
    ]
  },
  "projects": [
    {
      "id": "pulseboard",
      "layout": "featured",
      "visual": "dash",
      "flag": "FEATURED",
      "title": "PulseBoard",
      "subtitle": "企业级实时数据监控平台",
      "year": "2025",
      "role": "前端负责人",
      "desc": "面向运维团队的一站式实时监控平台。聚合 30+ 核心指标与多源告警，让值班工程师在几秒内定位问题，而不是在十几个标签页之间来回切换。",
      "results": [
        {
          "value": "-46%",
          "label": "首屏加载耗时"
        },
        {
          "value": "30+",
          "label": "实时指标接入"
        }
      ],
      "tags": [
        "React",
        "TypeScript",
        "ECharts",
        "WebSocket",
        "Vite"
      ],
      "case": {
        "lead": "面向运维团队的一站式实时监控平台，聚合 30+ 核心指标与多源告警，帮助工程师从发现异常到定位根因不超过 3 分钟。",
        "facts": [
          {
            "label": "角色",
            "value": "前端负责人"
          },
          {
            "label": "周期",
            "value": "2025.03 — 2025.09"
          },
          {
            "label": "团队",
            "value": "3 前端 · 2 后端 · 1 设计"
          }
        ],
        "challenge": "平台接入的指标每秒刷新数次。旧看板用 WebSocket 全量更新 DOM，CPU 经常飙高、曲线掉帧；与此同时，各业务线重复造轮子，图表风格和交互都不统一，新看板交付缓慢。",
        "contributions": [
          {
            "title": "渲染管线重构",
            "text": "用 Web Worker 接管数据聚合与降采样，把高频推送按帧合并，主线程不再被渲染阻塞，30+ 图表并发时依然顺滑。"
          },
          {
            "title": "组件化沉淀",
            "text": "基于 ECharts 封装 12 种可配置图表，以及告警列表、时间选择器等业务组件，统一主题与交互规范，新看板交付从 3 天缩短到 1 天。"
          },
          {
            "title": "性能治理",
            "text": "路由级代码分割、长列表虚拟滚动、骨架屏与资源预加载，多管齐下把核心页面首屏从 2.3s 压到 1.2s。"
          },
          {
            "title": "协作与规范",
            "text": "制定前端代码规范与 Code Review 清单，组织双周技术分享，帮助 1 位新同学快速独立负责模块。"
          }
        ],
        "results": [
          {
            "value": "-46%",
            "label": "首屏加载耗时",
            "note": "2.3s → 1.2s"
          },
          {
            "value": "30+",
            "label": "实时指标接入",
            "note": "同屏流畅渲染"
          },
          {
            "value": "200+",
            "label": "内部用户",
            "note": "日常使用"
          },
          {
            "value": "-67%",
            "label": "新看板交付周期",
            "note": "3 天 → 1 天"
          }
        ],
        "tags": [
          "React",
          "TypeScript",
          "ECharts",
          "WebSocket",
          "Vite"
        ]
      }
    },
    {
      "id": "inkflow",
      "layout": "compact",
      "visual": "editor",
      "flag": "OPEN SOURCE",
      "title": "InkFlow",
      "subtitle": "开源 Markdown 协作编辑器",
      "year": "2024 — NOW",
      "role": "独立开发者",
      "desc": "一款本地优先的 Markdown 编辑器，支持实时协作、插件扩展与多格式导出。从「现有工具太重」的小抱怨开始，长成了一个有社区参与的开源项目。",
      "results": [
        {
          "value": "<16ms",
          "label": "输入响应延迟"
        },
        {
          "value": "1.2k+",
          "label": "GitHub Stars"
        }
      ],
      "tags": [
        "Vue 3",
        "TypeScript",
        "CodeMirror 6",
        "Yjs"
      ],
      "case": {
        "lead": "一款本地优先、支持实时协作与插件扩展的 Markdown 编辑器。项目从个人效率工具出发，逐渐发展为有社区参与的开源项目。",
        "facts": [
          {
            "label": "角色",
            "value": "独立开发者 · 维护者"
          },
          {
            "label": "周期",
            "value": "2024.06 — 至今"
          },
          {
            "label": "类型",
            "value": "开源侧项目"
          }
        ],
        "challenge": "长文档输入卡顿、多人同时编辑容易冲突、导出格式与预览不一致——这是我希望一次性解决的三件事。同时，编辑器还要保持可扩展，让社区能够参与共建。",
        "contributions": [
          {
            "title": "编辑器内核",
            "text": "基于 CodeMirror 6 与自定义增量渲染管线，只更新可视区域；十万字文档连续输入延迟稳定在 16ms 以内。"
          },
          {
            "title": "实时协作",
            "text": "使用 Yjs 的 CRDT 数据结构实现多人协作、光标同步与断线重连，本地优先的存储模型让离线编辑也能无缝合并。"
          },
          {
            "title": "插件体系",
            "text": "设计清晰的生命周期钩子与插件 API，开放主题、语法扩展与导出器接口，社区已贡献 20+ 插件。"
          },
          {
            "title": "体验细节",
            "text": "提供所见即所得的双栏预览、跟随系统的明暗主题，以及排版一致的 PDF / HTML 一键导出。"
          }
        ],
        "results": [
          {
            "value": "1.2k+",
            "label": "GitHub Stars",
            "note": "社区认可"
          },
          {
            "value": "<16ms",
            "label": "输入响应延迟",
            "note": "十万字长文档"
          },
          {
            "value": "20+",
            "label": "社区贡献插件",
            "note": "持续增长中"
          },
          {
            "value": "100%",
            "label": "离线可用",
            "note": "本地优先存储"
          }
        ],
        "tags": [
          "Vue 3",
          "TypeScript",
          "CodeMirror 6",
          "Yjs",
          "Vite"
        ]
      }
    },
    {
      "id": "triploom",
      "layout": "wide",
      "visual": "trip",
      "flag": "FULL-STACK",
      "title": "TripLoom",
      "subtitle": "多人行程规划 PWA",
      "year": "2024",
      "role": "全栈开发 · 独立完成",
      "desc": "帮旅行小团体一起规划行程的协作工具。把排期、地图与讨论放进同一个空间，从拖拽式看板、实时同步到离线编辑，一个人走完从产品设计到部署上线的全栈链路。",
      "results": [
        {
          "value": "-60%",
          "label": "排期沟通成本"
        },
        {
          "value": "500+",
          "label": "内测种子用户"
        }
      ],
      "tags": [
        "Next.js",
        "TypeScript",
        "Node.js",
        "PostgreSQL",
        "Yjs",
        "Mapbox GL"
      ],
      "case": {
        "lead": "帮旅行小团体一起规划行程的协作 PWA。把排期、地图、预算和讨论放进同一个空间，一个人完成从产品设计到全栈上线的完整闭环。",
        "facts": [
          {
            "label": "角色",
            "value": "独立全栈开发者"
          },
          {
            "label": "周期",
            "value": "2024.01 — 2024.08"
          },
          {
            "label": "类型",
            "value": "自驱产品 · PWA"
          }
        ],
        "challenge": "多人一起旅行时，行程散落在聊天记录和不同文档里；弱网环境下页面不可用，地图与排期来回切换，沟通成本极高，常常讨论很久也定不下来。",
        "contributions": [
          {
            "title": "排期与地图联动",
            "text": "实现拖拽式行程看板，基于 dnd-kit 处理拖拽与排序；选中或移动景点时，地图路线实时重算并同步高亮。"
          },
          {
            "title": "离线优先协作",
            "text": "用 Yjs 管理共享文档，IndexedDB 做本地持久化与离线队列，网络恢复后自动合并冲突，弱网下核心编辑能力不中断。"
          },
          {
            "title": "全栈与部署",
            "text": "使用 Next.js + Node.js 设计 REST API，PostgreSQL 建模行程与权限；Docker 化部署，配置 GitHub Actions 自动测试与发布。"
          },
          {
            "title": "产品打磨",
            "text": "通过 8 次用户访谈迭代出「投票选景点」「一键生成每日路线」等高频功能，并完成移动端 PWA 适配。"
          }
        ],
        "results": [
          {
            "value": "-60%",
            "label": "排期沟通成本",
            "note": "访谈与自测反馈"
          },
          {
            "value": "500+",
            "label": "内测种子用户",
            "note": "来自旅行爱好者社群"
          },
          {
            "value": "8",
            "label": "轮用户访谈",
            "note": "驱动产品迭代"
          },
          {
            "value": "99.9%",
            "label": "线上服务可用性",
            "note": "容器化部署"
          }
        ],
        "tags": [
          "Next.js",
          "TypeScript",
          "Node.js",
          "PostgreSQL",
          "Yjs",
          "Mapbox GL"
        ]
      }
    }
  ],
  "experience": {
    "summary": "3 段经历 · 3.5+ 年 · 持续 commit 中",
    "commits": [
      {
        "hash": "a3f9c2e",
        "ref": "HEAD -> main",
        "head": true,
        "date": "2023.07 — 至今",
        "tag": "feat:",
        "title": "前端开发工程师",
        "org": "@ 星云科技",
        "bullets": [
          "负责企业级数据产品的前端架构与迭代，主导 3 个核心模块，服务内部 200+ 用户。",
          "推动性能专项：通过代码分割、资源预加载与渲染优化，将核心页面首屏耗时从 2.3s 降至 1.2s（-46%）。",
          "沉淀团队组件库与工程规范，覆盖 80% 业务页面，新需求平均交付周期缩短约 30%。",
          "参与 Code Review 与技术分享，带教 1 名初级工程师，推动团队建立可复用的项目模板。"
        ]
      },
      {
        "hash": "8b2e4a1",
        "ref": "intern/2022",
        "head": false,
        "date": "2022.07 — 2022.12",
        "tag": "intern:",
        "title": "前端开发实习生",
        "org": "@ 蓝鲸工作室",
        "bullets": [
          "参与电商运营后台开发，独立交付 6 个中后台页面与 2 个可复用的业务组件。",
          "使用 React + Ant Design 重构旧版活动配置表单，将平均填写耗时降低 25%。",
          "为公共组件补充单元测试，核心模块测试覆盖率从 42% 提升至 78%。"
        ]
      },
      {
        "hash": "9d0c5e2",
        "ref": "edu/2019",
        "head": false,
        "date": "2019.09 — 2023.06",
        "tag": "edu:",
        "title": "计算机科学与技术 · 工学学士",
        "org": "@ 云栖理工大学",
        "bullets": [
          "GPA 3.7 / 4.0，专业排名前 15%；主修数据结构、操作系统、计算机网络与数据库原理。",
          "校程序设计竞赛集训队成员，获省级大学生程序设计竞赛银奖；担任技术社团负责人，组织 8 场前端工作坊。"
        ]
      }
    ]
  },
  "contact": {
    "kickerEn": "OPEN TO WORK",
    "kickerSub": "随时可以聊聊",
    "headingLine1": "有好机会，或好想法？",
    "headingHighlight": "我们聊聊。",
    "desc": "正在寻找前端开发工程师的全职机会，也欢迎远程协作与开源交流。通常会在 24 小时内回复，期待你的消息。",
    "email": "hello@example.com",
    "emailSubject": "来自个人主页的联系",
    "nextBefore": "下一步：",
    "nextLinkText": "发一封邮件",
    "nextAfter": "，聊聊我们能一起做什么。",
    "matchRows": [
      {
        "label": "岗位匹配度",
        "value": "98%"
      },
      {
        "label": "相关经验",
        "value": "3.5+ 年"
      },
      {
        "label": "期望地点",
        "value": "上海 / 远程"
      },
      {
        "label": "到岗时间",
        "value": "1 个月内"
      },
      {
        "label": "邮件回复",
        "value": "< 24 小时"
      }
    ],
    "channels": [
      {
        "key": "github",
        "value": "github.com/yourname",
        "href": "https://github.com/yourname",
        "external": true,
        "copy": false,
        "copyLabel": ""
      },
      {
        "key": "wechat",
        "value": "lin-yizhou-dev",
        "href": "",
        "external": false,
        "copy": true,
        "copyLabel": "微信号"
      }
    ]
  }
};
