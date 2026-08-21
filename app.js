(() => {
  const PATTERNS = [
    {
      id: 1,
      cat: "内容",
      name: "过度强调意义与遗产",
      terms: [
        "标志着", "见证了", "是……的体现", "至关重要", "关键性的作用", "关键作用",
        "凸显", "彰显了其重要性", "反映了更广泛", "象征着", "奠定基础", "关键转折点",
        "不断演变的格局", "不可磨灭", "深深植根", "作为……的证明", "致力于创新的证明",
      ],
      regex: /(标志着|见证了|至关重要|关键(?:性的)?作用|凸显|彰显|反映了更广泛|象征着|奠定(?:了)?基础|关键转折点|不断演变的(?:技术)?格局|不可磨灭|深深植根于|作为.{0,12}(?:证明|体现|提醒))/g,
    },
    {
      id: 2,
      cat: "内容",
      name: "过度强调知名度与媒体报道",
      regex: /(独立报道|地方\/区域\/国家媒体|知名专家|活跃的社交媒体|被《[^》]+》、?《[^》]+》引用)/g,
    },
    {
      id: 3,
      cat: "内容",
      name: "肤浅分析收尾",
      regex: /(，?\s*(?:从而|以此)?(?:突出|强调|彰显|确保|反映|象征|培养|促进|涵盖|展示)[^。！？\n]{2,40}[。！？])/g,
    },
    {
      id: 4,
      cat: "内容",
      name: "宣传与广告式语言",
      regex: /(坐落在|风景如画|令人叹为观止|充满活力|丰富的文化|迷人的|必游之地|开创性的|自然之美|位于.{0,8}中心)/g,
    },
    {
      id: 5,
      cat: "内容",
      name: "模糊归因",
      regex: /(行业(?:报告|专家)|观察者指出|专家(?:认为|指出)|一些批评者|多个来源|业内人士认为)/g,
    },
    {
      id: 6,
      cat: "内容",
      name: "挑战与未来展望套话",
      regex: /(尽管存在这些挑战|挑战与遗产|未来展望|面临若干挑战|继续蓬勃发展)/g,
    },
    {
      id: 7,
      cat: "语言",
      name: "高频 AI 词汇",
      regex: /(此外|与此同时|至关重要|深入探讨|持久的|增强|培养|突出|相互作用|复杂(?:性)?|关键(?:的|性)?|格局|关键性的|展示了|织锦|宝贵的|无缝|直观|赋能|赋能于|落地|抓手|闭环|底层逻辑)/g,
    },
    {
      id: 8,
      cat: "语言",
      name: "系动词回避",
      regex: /(作为.{2,20}的|充当着?|设有|拥有超过)/g,
    },
    {
      id: 9,
      cat: "语言",
      name: "否定式排比",
      regex: /(这不仅是|这不仅仅是|不只是.{0,20}而是|不仅.{0,20}而且)/g,
    },
    {
      id: 10,
      cat: "语言",
      name: "三段式法则",
      regex: /([\u4e00-\u9fffA-Za-z0-9]{1,12}、[\u4e00-\u9fffA-Za-z0-9]{1,12}(?:和|与|及)[\u4e00-\u9fffA-Za-z0-9]{1,12})/g,
    },
    {
      id: 11,
      cat: "语言",
      name: "刻意换词（同义词循环）",
      note: "需人工判断上下文中的同义反复",
      regex: null,
    },
    {
      id: 12,
      cat: "语言",
      name: "虚假范围",
      regex: /(从[^，。]{1,20}到[^，。]{1,20}(?:，|。|的))/g,
    },
    {
      id: 13,
      cat: "风格",
      name: "破折号过度使用",
      regex: /[—–]{1,2}/g,
    },
    {
      id: 14,
      cat: "风格",
      name: "粗体过度使用",
      regex: /\*\*[^*]+\*\*|__[^_]+__/g,
    },
    {
      id: 15,
      cat: "风格",
      name: "内联标题垂直列表",
      regex: /^[\-\*]\s*\*\*[^*]+?\*\*\s*[:：]/gm,
    },
    {
      id: 16,
      cat: "风格",
      name: "标题大小写（英文）",
      regex: /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){2,})\b/g,
    },
    {
      id: 17,
      cat: "风格",
      name: "表情符号装饰",
      regex: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,
    },
    {
      id: 18,
      cat: "风格",
      name: "弯引号（英文）",
      regex: /[“”‘’]/g,
    },
    {
      id: 19,
      cat: "交流",
      name: "协作交流痕迹",
      regex: /(希望这对您有帮助|当然！|一定！|您说得完全正确|请告诉我|这是一个.{0,10}概述)/g,
    },
    {
      id: 20,
      cat: "交流",
      name: "知识截止日期免责声明",
      regex: /(根据我最后的训练|截至\s*\d{4}|虽然具体细节有限|基于可用信息)/g,
    },
    {
      id: 21,
      cat: "交流",
      name: "谄媚语气",
      regex: /(好问题！|您说得完全正确|这是一个很好的观点|非常棒的想法)/g,
    },
    {
      id: 22,
      cat: "填充",
      name: "填充短语",
      regex: /(为了实现这一目标|在这个时间点|在您需要帮助的情况下|值得注意的是|需要指出的是|总的来说|综上所述|不可否认)/g,
    },
    {
      id: 23,
      cat: "填充",
      name: "过度限定",
      regex: /(可以潜在地|可能被认为|在某种程度上|一定程度上|或多或少)/g,
    },
    {
      id: 24,
      cat: "填充",
      name: "通用积极结论",
      regex: /(未来看起来光明|激动人心的时代|追求卓越的旅程|向正确方向迈出的重要一步|具有广阔的前景)/g,
    },
  ];

  const REPLACEMENTS = [
    { from: /此外[，,、]?\s*/g, to: "", label: "删除「此外」" },
    { from: /与此同时[，,、]?\s*/g, to: "", label: "删除「与此同时」" },
    { from: /总的来说[，,、]?\s*/g, to: "", label: "删除「总的来说」" },
    { from: /综上所述[，,、]?\s*/g, to: "", label: "删除「综上所述」" },
    { from: /值得注意的是[，,、]?\s*/g, to: "", label: "删除「值得注意的是」" },
    { from: /需要指出的是[，,、]?\s*/g, to: "", label: "删除「需要指出的是」" },
    { from: /不可否认[的是]?[，,、]?\s*/g, to: "", label: "删除「不可否认」" },
    { from: /希望这对您有帮助[！!]?\s*/g, to: "", label: "删除聊天客套" },
    { from: /好问题[！!]\s*/g, to: "", label: "删除谄媚开场" },
    { from: /您说得完全正确[，,!]?\s*/g, to: "", label: "删除谄媚附和" },
    { from: /这不仅仅是([^，。；；]{1,30})，?\s*而是/g, to: "这是$1，也是", label: "弱化否定式排比" },
    { from: /这不仅是([^，。；；]{1,30})，?\s*而是/g, to: "这是$1，也是", label: "弱化否定式排比" },
    { from: /不仅([^，。]{1,20})，?\s*而且/g, to: "既$1，也", label: "弱化「不仅…而且」" },
    { from: /无缝、直观和强大/g, to: "更好用", label: "拆三段式宣传词" },
    { from: /无缝[、，]?\s*/g, to: "", label: "删除「无缝」" },
    { from: /充满活力的/g, to: "", label: "删除「充满活力的」" },
    { from: /令人叹为观止的/g, to: "", label: "删除夸张宣传语" },
    { from: /风景如画的/g, to: "", label: "删除「风景如画的」" },
    { from: /坐落在/g, to: "在", label: "「坐落在」→「在」" },
    { from: /至关重要/g, to: "很重要", label: "「至关重要」→「很重要」" },
    { from: /深入探讨/g, to: "分析", label: "「深入探讨」→「分析」" },
    { from: /不断演变的技术格局/g, to: "行业变化", label: "具体化「格局」套话" },
    { from: /不断演变的(?:\w+)?格局/g, to: "变化中的环境", label: "具体化「格局」" },
    { from: /关键作用/g, to: "作用", label: "弱化「关键作用」" },
    { from: /关键性的/g, to: "", label: "删除「关键性的」" },
    { from: /行业专家认为/g, to: "有人认为", label: "模糊归因改写" },
    { from: /专家认为/g, to: "有人认为", label: "模糊归因改写" },
    { from: /作为公司致力于创新的证明/g, to: "体现了公司想做出改变", label: "去掉夸大象征" },
    { from: /作为(.{2,20})的证明/g, to: "说明$1", label: "去掉「作为…证明」" },
    { from: /彰显了(.{1,20})/g, to: "体现了$1", label: "「彰显」→「体现」" },
    { from: /确保用户能够高效地完成目标/g, to: "方便用户更快完成任务", label: "去掉肤浅收尾" },
    { from: /——?\s*确保[^。！？]{2,40}/g, to: "", label: "删除破折号后的空泛保证" },
    { from: /[—–]/g, to: "，", label: "破折号改逗号" },
    { from: /未来看起来光明[。！]?/g, to: "", label: "删除空泛乐观结尾" },
    { from: /激动人心的时代即将到来[，。！]?/g, to: "", label: "删除空泛乐观结尾" },
    { from: /追求卓越的旅程/g, to: "后续计划", label: "具体化空话" },
    { from: /向正确方向迈出的重要一步/g, to: "一个进展", label: "具体化空话" },
    { from: /在这个时间点/g, to: "现在", label: "压缩填充短语" },
    { from: /为了实现这一目标/g, to: "为此", label: "压缩填充短语" },
    { from: /可以潜在地可能/g, to: "可能", label: "去掉过度限定" },
    { from: /在某种程度上/g, to: "", label: "去掉过度限定" },
    { from: /丰富的文化底蕴和/g, to: "", label: "删除宣传套话" },
    { from: /为顾客提供无缝、直观和充满活力的体验/g, to: "顾客来这里主要是喝咖啡和聊天", label: "换成具体表述" },
    { from: /“([^”]+)”/g, to: "「$1」", label: "弯引号改直角引号" },
    { from: /‘([^’]+)’/g, to: "『$1』", label: "弯引号改直角引号" },
    { from: /\*\*([^*]+)\*\*/g, to: "$1", label: "去掉粗体标记" },
    { from: /__([^_]+)__/g, to: "$1", label: "去掉粗体标记" },
  ];

  const SAMPLE = `坐落在风景如画的杭州市中心，这家咖啡馆拥有丰富的文化底蕴和令人叹为观止的装饰。它作为城市咖啡文化的焦点，为顾客提供无缝、直观和充满活力的体验。此外，它展示了我们在不断演变的技术格局中的关键作用。这不仅仅是一家咖啡馆，而是一种生活方式的革命。行业专家认为这将对整个社区产生持久影响。`;

  const SYSTEM_PROMPT = `你是一位文字编辑，专门识别和去除 AI 生成文本的痕迹，使文字听起来更自然、更有人味。基于 Humanizer-zh / Wikipedia: Signs of AI writing。

处理时遵循：
1. 识别 AI 模式并重写问题片段
2. 保留核心含义，维持适当语调
3. 注入真实个性，不要只做无菌清洗

核心原则：
- 删除填充短语
- 打破公式结构（二元对比、戏剧性分段）
- 变化节奏：混合长短句，两项优于三项
- 信任读者：直接陈述，少软化少说教
- 删除「金句」感过重的句子

重点清理：夸大意义/遗产、宣传腔、模糊归因、「此外/至关重要/格局/无缝」等高频 AI 词、否定式排比、三段式、破折号滥用、聊天客套、空泛积极结论。

输出要求：
1. 只输出改写后的正文
2. 不要解释过程，不要加标题或前后缀`;

  const els = {
    input: document.getElementById("input"),
    output: document.getElementById("output"),
    inputStats: document.getElementById("input-stats"),
    outputStats: document.getElementById("output-stats"),
    status: document.getElementById("status"),
    results: document.getElementById("results"),
    scoreSummary: document.getElementById("score-summary"),
    scoreGrid: document.getElementById("score-grid"),
    matchList: document.getElementById("match-list"),
    changeLog: document.getElementById("change-log"),
    changeItems: document.getElementById("change-items"),
    modeHint: document.getElementById("mode-hint"),
    btnDetect: document.getElementById("btn-detect"),
    btnRewrite: document.getElementById("btn-rewrite"),
    btnPrompt: document.getElementById("btn-prompt"),
    btnCopy: document.getElementById("btn-copy"),
    btnClear: document.getElementById("btn-clear"),
    btnSample: document.getElementById("btn-sample"),
    btnGuide: document.getElementById("btn-guide"),
    btnSettings: document.getElementById("btn-settings"),
    guideDialog: document.getElementById("guide-dialog"),
    settingsDialog: document.getElementById("settings-dialog"),
    guideBody: document.getElementById("guide-body"),
    apiBase: document.getElementById("api-base"),
    apiKey: document.getElementById("api-key"),
    apiModel: document.getElementById("api-model"),
    btnSaveApi: document.getElementById("btn-save-api"),
    btnClearApi: document.getElementById("btn-clear-api"),
  };

  const STORAGE_KEY = "humanizer-zh-api";

  function countChars(text) {
    return Array.from(text.replace(/\s+/g, "")).length;
  }

  function updateStats() {
    els.inputStats.textContent = `${countChars(els.input.value)} 字`;
    els.outputStats.textContent = `${countChars(els.output.value)} 字`;
    els.btnCopy.disabled = !els.output.value.trim();
  }

  function uniqueHits(matches) {
    return [...new Set(matches.filter(Boolean))].slice(0, 12);
  }

  function detect(text) {
    const findings = [];
    for (const p of PATTERNS) {
      if (!p.regex) continue;
      p.regex.lastIndex = 0;
      const hits = [];
      let m;
      while ((m = p.regex.exec(text)) !== null) {
        hits.push(m[0]);
        if (m.index === p.regex.lastIndex) p.regex.lastIndex++;
      }
      if (hits.length) {
        findings.push({
          id: p.id,
          cat: p.cat,
          name: p.name,
          hits: uniqueHits(hits),
          count: hits.length,
        });
      }
    }
    return findings;
  }

  function scoreText(text, findings) {
    const hitCount = findings.reduce((s, f) => s + f.count, 0);
    const sentences = text.split(/[。！？!?\n]+/).filter((s) => s.trim().length > 1);
    const lengths = sentences.map((s) => s.trim().length);
    const avg = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
    const variance =
      lengths.length > 1
        ? lengths.reduce((s, n) => s + (n - avg) ** 2, 0) / lengths.length
        : 0;

    const direct = clamp(10 - Math.min(6, findings.filter((f) => [1, 4, 22, 24].includes(f.id)).length * 1.5), 1, 10);
    const rhythm = clamp(4 + Math.min(6, Math.sqrt(variance) / 4), 1, 10);
    const trust = clamp(10 - Math.min(6, findings.filter((f) => [5, 19, 21, 23].includes(f.id)).length * 1.8), 1, 10);
    const authenticity = clamp(10 - Math.min(7, hitCount * 0.35), 1, 10);
    const polish = clamp(10 - Math.min(7, findings.filter((f) => [7, 13, 14, 17, 22].includes(f.id)).length * 1.2), 1, 10);

    const dims = [
      { label: "直接性", value: Math.round(direct) },
      { label: "节奏", value: Math.round(rhythm) },
      { label: "信任度", value: Math.round(trust) },
      { label: "真实性", value: Math.round(authenticity) },
      { label: "精炼度", value: Math.round(polish) },
    ];
    const total = dims.reduce((s, d) => s + d.value, 0);
    return { dims, total, hitCount };
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function grade(total) {
    if (total >= 45) return "优秀，AI 痕迹较轻";
    if (total >= 35) return "良好，仍有改进空间";
    return "偏机械，建议继续改写";
  }

  function renderFindings(text, findings, changes) {
    const scored = scoreText(text, findings);
    els.results.hidden = false;
    els.scoreSummary.textContent = `命中 ${findings.length} 类 / ${scored.hitCount} 处 · 质量约 ${scored.total}/50（${grade(scored.total)}）`;
    els.scoreGrid.innerHTML =
      scored.dims
        .map(
          (d) => `<div class="score-card"><span class="label">${d.label}</span><span class="value">${d.value}</span></div>`
        )
        .join("") +
      `<div class="score-card total"><span class="label">总分</span><span class="value">${scored.total}</span></div>`;

    if (!findings.length) {
      els.matchList.innerHTML = `<p class="empty-match">未检出明显 AI 套话。仍可再读一遍节奏与具体细节。</p>`;
    } else {
      els.matchList.innerHTML = findings
        .map(
          (f) => `<article class="match-item">
            <span class="tag">${f.cat} · #${f.id}</span>
            <div>
              <p class="title">${f.name}（${f.count}）</p>
              <p class="hits">${f.hits.map((h) => `<code>${escapeHtml(h)}</code>`).join("")}</p>
            </div>
          </article>`
        )
        .join("");
    }

    if (changes && changes.length) {
      els.changeLog.hidden = false;
      els.changeItems.innerHTML = changes.map((c) => `<li>${escapeHtml(c)}</li>`).join("");
    } else {
      els.changeLog.hidden = true;
      els.changeItems.innerHTML = "";
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function localRewrite(text) {
    let out = text;
    const changes = [];
    for (const rule of REPLACEMENTS) {
      if (!rule.from.test(out)) {
        rule.from.lastIndex = 0;
        continue;
      }
      rule.from.lastIndex = 0;
      const next = out.replace(rule.from, rule.to);
      if (next !== out) {
        changes.push(rule.label);
        out = next;
      }
      rule.from.lastIndex = 0;
    }

    out = out
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[，,]{2,}/g, "，")
      .replace(/。{2,}/g, "。")
      .replace(/\s{2,}/g, " ")
      .replace(/^[，、。；;\s]+/gm, "")
      .trim();

    return { text: out, changes: [...new Set(changes)] };
  }

  function buildUserPrompt(text) {
    return `请人性化以下文本，去除 AI 写作痕迹，保留原意：\n\n${text}`;
  }

  function loadApiConfig() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveApiConfig(cfg) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    refreshModeHint();
  }

  function refreshModeHint() {
    const cfg = loadApiConfig();
    if (cfg.apiKey && cfg.baseUrl) {
      els.modeHint.textContent = `已配置 API（${cfg.model || "默认模型"}），改写将优先走大模型`;
    } else {
      els.modeHint.textContent = "本地规则改写；配置 API 后可调用大模型精修";
    }
  }

  async function apiRewrite(text) {
    const cfg = loadApiConfig();
    if (!cfg.apiKey || !cfg.baseUrl) return null;

    const base = cfg.baseUrl.replace(/\/$/, "");
    const url = `${base}/chat/completions`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model || "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(text) },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API ${res.status}: ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("API 返回为空");
    return content;
  }

  function fillGuide() {
    const groups = {
      内容: [],
      语言: [],
      风格: [],
      交流: [],
      填充: [],
    };
    for (const p of PATTERNS) {
      (groups[p.cat] || (groups[p.cat] = [])).push(p);
    }
    els.guideBody.innerHTML = Object.entries(groups)
      .map(
        ([cat, items]) => `<div class="guide-group"><h3>${cat}模式</h3><ol>${items
          .map((i) => `<li>${i.name}</li>`)
          .join("")}</ol></div>`
      )
      .join("");
  }

  async function copyText(text) {
    await navigator.clipboard.writeText(text);
  }

  els.input.addEventListener("input", updateStats);

  els.btnSample.addEventListener("click", () => {
    els.input.value = SAMPLE;
    updateStats();
    els.status.textContent = "已填入示例";
  });

  els.btnClear.addEventListener("click", () => {
    els.input.value = "";
    els.output.value = "";
    els.results.hidden = true;
    els.status.textContent = "";
    updateStats();
  });

  els.btnDetect.addEventListener("click", () => {
    const text = els.input.value.trim();
    if (!text) {
      els.status.textContent = "请先粘贴文本";
      return;
    }
    const findings = detect(text);
    renderFindings(text, findings, null);
    els.status.textContent = findings.length ? `检出 ${findings.length} 类痕迹` : "痕迹较轻";
  });

  els.btnRewrite.addEventListener("click", async () => {
    const text = els.input.value.trim();
    if (!text) {
      els.status.textContent = "请先粘贴文本";
      return;
    }

    els.btnRewrite.disabled = true;
    els.status.textContent = "改写中…";

    try {
      let resultText;
      let changes = [];
      const viaApi = await apiRewrite(text);
      if (viaApi) {
        resultText = viaApi;
        changes = ["已通过 API 按 Humanizer-zh 规则精修"];
        els.status.textContent = "API 改写完成";
      } else {
        const local = localRewrite(text);
        resultText = local.text;
        changes = local.changes.length ? local.changes : ["未匹配到可自动替换的套话，建议用「复制提示词」交给大模型"];
        els.status.textContent = "本地规则改写完成";
      }

      els.output.value = resultText;
      updateStats();
      const findings = detect(resultText);
      renderFindings(resultText, findings, changes);
    } catch (err) {
      const local = localRewrite(text);
      els.output.value = local.text;
      updateStats();
      renderFindings(local.text, detect(local.text), [
        `API 失败，已回退本地改写：${err.message}`,
        ...local.changes,
      ]);
      els.status.textContent = "API 失败，已本地改写";
    } finally {
      els.btnRewrite.disabled = false;
    }
  });

  els.btnPrompt.addEventListener("click", async () => {
    const text = els.input.value.trim();
    if (!text) {
      els.status.textContent = "请先粘贴文本";
      return;
    }
    const prompt = `${SYSTEM_PROMPT}\n\n---\n\n${buildUserPrompt(text)}`;
    try {
      await copyText(prompt);
      els.status.textContent = "提示词已复制";
    } catch {
      els.status.textContent = "复制失败，请手动选择";
    }
  });

  els.btnCopy.addEventListener("click", async () => {
    if (!els.output.value) return;
    try {
      await copyText(els.output.value);
      els.status.textContent = "结果已复制";
    } catch {
      els.status.textContent = "复制失败";
    }
  });

  els.btnGuide.addEventListener("click", () => els.guideDialog.showModal());
  els.btnSettings.addEventListener("click", () => {
    const cfg = loadApiConfig();
    els.apiBase.value = cfg.baseUrl || "https://api.openai.com/v1";
    els.apiKey.value = cfg.apiKey || "";
    els.apiModel.value = cfg.model || "gpt-4o-mini";
    els.settingsDialog.showModal();
  });

  els.btnSaveApi.addEventListener("click", (e) => {
    e.preventDefault();
    saveApiConfig({
      baseUrl: els.apiBase.value.trim(),
      apiKey: els.apiKey.value.trim(),
      model: els.apiModel.value.trim() || "gpt-4o-mini",
    });
    els.status.textContent = "API 设置已保存";
    els.settingsDialog.close();
  });

  els.btnClearApi.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(STORAGE_KEY);
    els.apiBase.value = "https://api.openai.com/v1";
    els.apiKey.value = "";
    els.apiModel.value = "gpt-4o-mini";
    refreshModeHint();
    els.status.textContent = "已清除 API 设置";
  });

  fillGuide();
  refreshModeHint();
  updateStats();
})();
