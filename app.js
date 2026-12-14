/**
 * 油管姐公开静态规则体验版（纯前端本地运行）
 * - 仅包含新手 5 步起步清单与本地规则多轮文字问答；
 * - 不联网、不调用模型、不含登录/账号/密钥/数据库/隐私数据；
 * - 频道自动诊断与会员体系在无独立公开后端前明确提示「暂未开放」。
 */

(function () {
  const STARTER_STEPS = [
    {
      num: '1',
      title: '开号与频道主页（30 分钟搞定）',
      items: [
        '用常用 Google 账号创建频道，设好清晰名称与 @handle，避免买二手号或多人共用号。',
        '在 YouTube Studio 完成手机号中级功能验证，解锁自定义封面与 15 分钟以上视频。',
        '坚持本人实拍、录屏或原创解说，不做无增值搬运切片。',
      ],
    },
    {
      num: '2',
      title: '定主题并拍出第一支视频',
      items: [
        '先写下你能连续拍 10 期的同一个细分主题，别一上来天天换方向。',
        '用现有手机或录屏就能开工，先保证声音清楚、画面稳，不必先买贵设备。',
        '前 5 秒直接亮出成品画面、过程特写或观众最关心的问题，省掉冗长片头。',
      ],
    },
    {
      num: '3',
      title: '上传、标题封面与合规自查',
      items: [
        '标题控制在 14–26 个中文字说清具体看点；封面大字不超过 4 个字，手机小图一眼看清。',
        '背景音乐优先用 YouTube Studio 免费音频库，避免版权主张。',
        '若含逼真 AI 合成人物或现实场景，上传时在 Studio 如实勾选披露。',
      ],
    },
    {
      num: '4',
      title: '发布后去 YouTube Studio 看数据复盘',
      items: [
        '重点看 4 个真实数据：展示点击率（CTR）、平均观看时长、前 30 秒留存曲线、回访观众占比。',
        '第三方教程常提的回访率 20% 或 CTR 区间属于「第三方作者基准，非官方标准」，最靠谱的是和自己 28 天均值对比。',
        '长视频、Shorts、直播分轨复盘，不要拿 Shorts 播放量硬比长视频。',
      ],
    },
    {
      num: '5',
      title: '变现与 YPP 准备（以官方实时页面为准）',
      items: [
        '各地区 YPP 门槛以 YouTube 官方帮助中心及你个人 Studio「创收（Earn）」页实时显示为准，不轻信包过或收益承诺。',
        '保留原始拍摄素材与工程文件留痕；若收到平台警告切勿盲目删视频，以免销毁申诉证据。',
      ],
      officialUrl: 'https://support.google.com/youtube/answer/72851',
      officialLabel: '查看 YouTube 官方合作伙伴计划（YPP）说明',
    },
  ];

  const chatContext = {
    faceless: false,
    niche: null,
    nicheLabel: null,
    turns: 0,
  };

  const screenAsk = document.getElementById('screenAsk');
  const screenChat = document.getElementById('screenChat');
  const screenStarter = document.getElementById('screenStarter');

  const askForm = document.getElementById('askForm');
  const topicInput = document.getElementById('topicInput');
  const clearTopicBtn = document.getElementById('clearTopicBtn');
  const topicError = document.getElementById('topicError');
  const startZeroBtn = document.getElementById('startZeroBtn');

  const chatBackHomeBtn = document.getElementById('chatBackHomeBtn');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');

  const backFromStarterBtn = document.getElementById('backFromStarterBtn');
  const starterStepsList = document.getElementById('starterStepsList');
  const starterGoChatBtn = document.getElementById('starterGoChatBtn');
  const starterGoHomeBtn = document.getElementById('starterGoHomeBtn');

  function isChannelLikeInput(raw) {
    const text = String(raw || '').trim();
    if (!text) return false;
    if (/^@[A-Za-z0-9._-]{3,30}$/.test(text)) return true;
    return /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)(\/|$|\?)/i.test(text);
  }

  function hideAllScreens() {
    screenAsk.classList.add('hidden');
    screenChat.classList.add('hidden');
    screenStarter.classList.add('hidden');
  }

  function openHome() {
    hideAllScreens();
    screenAsk.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openStarter() {
    hideAllScreens();
    screenStarter.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openChat() {
    hideAllScreens();
    screenChat.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    chatInput.focus();
  }

  function renderStarterSteps() {
    starterStepsList.innerHTML = '';
    for (const step of STARTER_STEPS) {
      const card = document.createElement('article');
      card.className = 'starter-step-card';

      const head = document.createElement('div');
      head.className = 'starter-step-head';
      const num = document.createElement('span');
      num.className = 'starter-num';
      num.textContent = step.num;
      const h2 = document.createElement('h2');
      h2.className = 'starter-step-title';
      h2.textContent = step.title;
      head.append(num, h2);

      const ul = document.createElement('ul');
      ul.className = 'starter-checklist';
      for (const line of step.items) {
        const li = document.createElement('li');
        li.textContent = line;
        ul.appendChild(li);
      }
      if (step.officialUrl) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = step.officialUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = step.officialLabel;
        li.appendChild(a);
        ul.appendChild(li);
      }
      card.append(head, ul);
      starterStepsList.appendChild(card);
    }
  }

  function detectNiche(text) {
    const rules = [
      { key: 'cooking', label: '做饭与美食过程', re: /(做饭|做菜|下厨|美食|料理|烘焙|食谱|家常菜|炒菜)/ },
      { key: 'craft', label: '手作与绘画过程', re: /(沙画|水墨|画画|手作|手工|木工|书法|陶艺)/ },
      { key: 'tech', label: '工具与数码实测', re: /(数码|手机|相机|软件|效率|工具|测评|ai|电脑)/i },
      { key: 'life', label: '日常记录与收纳', re: /(收纳|居家|极简|vlog|生活|旅行|探店|宠物|猫|狗)/i },
      { key: 'edu', label: '知识讲解与干货', re: /(科普|教学|英语|日语|读书|职场|理财|历史)/ },
    ];
    for (const r of rules) {
      if (r.re.test(text)) return r;
    }
    return null;
  }

  function buildRuleBasedReply(rawText) {
    const text = String(rawText || '').trim();
    chatContext.turns += 1;

    if (isChannelLikeInput(text)) {
      return {
        text:
          '频道自动诊断：暂未开放。\n' +
          '当前是纯前端静态规则体验版，未连接后端取数接口，因此不会读取或伪造任何频道数据。\n' +
          '你可以直接告诉我你目前最想拍的内容方向，或点下方打开「5 步新手起步清单」。',
        actions: [{ label: '打开 5 步起步清单', type: 'starter' }],
      };
    }

    const mentionsFaceless =
      /(不想露脸|不露脸|不愿露脸|不拍脸|不露面|不想露面|不愿露面|不想出镜|不出镜|不愿出镜|怕出镜|不想上镜|不上镜|不愿上镜|怕上镜|不真人出镜|不出现脸|不露真容|社恐|只拍手|露手|手部|俯拍)/.test(
        text
      );
    const nicheHit = detectNiche(text);
    if (mentionsFaceless) chatContext.faceless = true;
    if (nicheHit) {
      chatContext.niche = nicheHit.key;
      chatContext.nicheLabel = nicheHit.label;
    }

    if (chatContext.faceless && nicheHit) {
      if (nicheHit.key === 'cooking') {
        return {
          text:
            '太巧了，你前面说过不想露脸，现在又常拍「做菜过程」，这两个合在一起刚好是天然优势！\n' +
            '给你 3 个立刻能照做的起步动作：\n' +
            '1. 机位：手机架在灶台斜上方或俯拍，只拍手、食材和锅具，完全不用出镜；\n' +
            '2. 声音：保留切菜、下锅滋啦的真实白噪音，再配一句简短大白话步骤字幕，原创度很高；\n' +
            '3. 第一支切口：前 5 秒直接放成品出锅特写，标题写成「15 分钟一锅出｜新手不翻车的家常菜」这类具体结果。\n' +
            '想直接看开号到上传的清单，可以点下方「看 5 步起步清单」。',
          actions: [{ label: '看 5 步起步清单', type: 'starter' }],
        };
      }
      return {
        text:
          `把你前面说的「不露脸」和现在的「${nicheHit.label}」结合起来，路线就很清楚了：\n` +
          '1. 用第一视角俯拍或录屏展示完整过程，画面本身就是强原创证据；\n' +
          '2. 前 5 秒先给最终成品或前后对比，别放冗长片头；\n' +
          '3. 坚持同一细分方向先连拍 3 支，观察哪支在 Studio 里留存最高。',
        actions: [{ label: '看 5 步起步清单', type: 'starter' }],
      };
    }

    if (mentionsFaceless) {
      return {
        text:
          '完全可以！YouTube 官方并不禁止不露脸频道，审核看的是「有没有你本人的原创过程或解说」，而不是露不露脸。\n' +
          '不露脸最稳的拍法是：拍手部实操、桌面过程、电脑录屏，或真人配音讲真实经验，避开纯 AI 静态图拼凑。\n' +
          '你平时最喜欢做什么，或者手边最常拍什么过程？直接打字告诉我，我帮你接续往下拆。',
        actions: [{ label: '看 5 步起步清单', type: 'starter' }],
      };
    }

    if (nicheHit) {
      return {
        text:
          `「${nicheHit.label}」很适合新手起步！建议先定一个能连续拍 10 期的小切口，第一支用现有手机把完整过程拍清楚。\n` +
          '前 5 秒直接展示最终结果，标题控制在 14–26 字说清看点。\n' +
          '你打算露脸出镜，还是更倾向只拍过程不露脸？告诉我我接着帮你细化。',
        actions: [{ label: '看 5 步起步清单', type: 'starter' }],
      };
    }

    if (/(开号|注册|从零|第一步|怎么开始|新手)/.test(text)) {
      return {
        text:
          '新手从 0 起步别贪多，按这 3 步先跑起来：\n' +
          '1. 用自己的常用 Google 账号建频道并做手机号验证；\n' +
          '2. 挑一个你能连拍 10 期的主题，用手机拍出第一支（前 5 秒直接给结果）；\n' +
          '3. 发完看 YouTube Studio 的点击率和前 30 秒留存，边发边调。\n' +
          '完整 5 步可以直接点下面打开清单。',
        actions: [{ label: '打开 5 步起步清单', type: 'starter' }],
      };
    }

    if (/(变现|赚钱|ypp|广告|收益|订阅|门槛)/i.test(text)) {
      return {
        text:
          '关于变现和 YPP 门槛：不同地区和阶段的资格要求请以 YouTube 官方帮助中心及你个人 YouTube Studio「创收」页实时显示为准，不轻信非官方固定数字或收益承诺。\n' +
          '前期最值钱的事只有两件：保持本人原创留痕，以及把前 3 支视频的完播和主题聚焦度打稳。',
        actions: [{ label: '看 5 步起步清单', type: 'starter' }],
      };
    }

    if (/(封面|标题|点击率|留存|流量|没播放|数据)/.test(text)) {
      return {
        text:
          '想排查流量和包装，先盯住 2 件事：\n' +
          '1. 标题 14–26 字把结果写在前头，封面手机小图一眼能看懂且大字不超过 4 个；\n' +
          '2. 去 YouTube Studio 看点击率与前 30 秒留存（第三方常提的经验区间属「第三方作者基准，非官方标准」，重点和自己 28 天均值比）。',
        actions: [{ label: '看 5 步起步清单', type: 'starter' }],
      };
    }

    return {
      text:
        '这一句超出了当前「内置规则问答」的覆盖范围（当前静态体验版未连接在线 AI，不会硬编回答）。\n' +
        '你可以换下面 2 种方式继续：\n' +
        '1. 告诉我你的具体卡点关键词（如「不想出镜」「做饭过程」「怎么开号」「封面标题」「变现准备」）；\n' +
        '2. 直接打开「5 步新手起步清单」照着做。',
      actions: [{ label: '打开 5 步起步清单', type: 'starter' }],
    };
  }

  function appendMessage(role, text, actions) {
    const row = document.createElement('div');
    row.className = `chat-msg-row ${role}`;

    if (role === 'assistant') {
      const meta = document.createElement('span');
      meta.className = 'chat-bubble-meta';
      meta.textContent = '油管姐';
      row.appendChild(meta);
    }

    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role}`;
    bubble.appendChild(document.createTextNode(text));

    if (Array.isArray(actions) && actions.length > 0) {
      const actRow = document.createElement('div');
      actRow.className = 'chat-bubble-actions';
      for (const act of actions) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-quick-btn';
        btn.textContent = act.label;
        btn.addEventListener('click', () => {
          if (act.type === 'starter') openStarter();
        });
        actRow.appendChild(btn);
      }
      bubble.appendChild(actRow);
    }

    row.appendChild(bubble);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function handleTurn(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    openChat();
    appendMessage('user', text);
    const reply = buildRuleBasedReply(text);
    appendMessage('assistant', reply.text, reply.actions);
  }

  topicInput.addEventListener('input', () => {
    clearTopicBtn.classList.toggle('hidden', !topicInput.value.trim());
    topicError.classList.add('hidden');
  });

  clearTopicBtn.addEventListener('click', () => {
    topicInput.value = '';
    clearTopicBtn.classList.add('hidden');
    topicError.classList.add('hidden');
    topicInput.focus();
  });

  askForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const val = topicInput.value.trim();
    if (!val) {
      topicError.textContent = '先输入你的问题吧，例如：我不想出镜，想试试做 YouTube。';
      topicError.classList.remove('hidden');
      topicInput.focus();
      return;
    }
    topicError.classList.add('hidden');
    topicInput.value = '';
    clearTopicBtn.classList.add('hidden');
    handleTurn(val);
  });

  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const val = chatInput.value.trim();
    if (!val) return;
    chatInput.value = '';
    handleTurn(val);
  });

  startZeroBtn.addEventListener('click', openStarter);
  backFromStarterBtn.addEventListener('click', openHome);
  starterGoHomeBtn.addEventListener('click', openHome);
  starterGoChatBtn.addEventListener('click', () => {
    openChat();
    if (chatMessages.children.length === 0) {
      appendMessage(
        'assistant',
        '你好，我是油管姐（内置规则问答，非在线 AI）。直接告诉我你卡在哪一步，比如「我不想出镜，想试试做 YouTube」。'
      );
    }
  });
  chatBackHomeBtn.addEventListener('click', openHome);

  renderStarterSteps();
})();
