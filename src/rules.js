/**
 * Candidate-pattern rules for the writing audit.
 *
 * These are heuristic editing cues, not an authorship classifier. A term can
 * be perfectly appropriate in context; the tool always reports findings as
 * advisory and never assigns an "AI probability".
 */

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function zhPhrases(terms) {
  const sorted = [...terms].sort((a, b) => b.length - a.length).map(escapeRegex);
  return new RegExp(sorted.join('|'), 'g');
}

function enPhrases(terms) {
  const sorted = [...terms].sort((a, b) => b.length - a.length).map(escapeRegex);
  return new RegExp(`\\b(?:${sorted.join('|')})\\b`, 'gi');
}

function rule(id, category, severity, regex, messageZh, messageEn) {
  return { id, category, severity, regex, message: { zh: messageZh, en: messageEn } };
}

/** Rules that only make sense for Chinese prose. */
export const ZH_RULES = [
  rule(
    'zh/chat-residue',
    'chat-residue',
    'high',
    /作为(?:一个|一名)?(?:AI|人工智能|大语言模型)(?:语言模型|助手|模型)|希望(?:以上|这些|我的)?(?:内容|回答|建议)?(?:能够|能)?(?:对|给)(?:你|您)(?:有所)?帮助|如果(?:你|您)(?:还|再)?有(?:任何|其他|其它)?问题[，,]?(?:请)?随时(?:告诉我|联系我)|需要我(?:再)?帮你(?:改写|润色|优化|调整|继续|处理)|以下是(?:改写|润色|修改|优化|重写)后的|(?:当然|好的)[！!，,]\s*以下是/gi,
    '像是留在正文里的聊天机器人客套或残句。删掉它，直接进入你要对读者说的内容。',
    'Looks like leftover chatbot framing or small talk. Remove it and go straight to what the reader needs.',
  ),
  rule(
    'zh/placeholder',
    'placeholder',
    'high',
    /\[(?:TODO|TBD|待补充|待填写|待定|insert[^\]]{0,40}|your [^\]]{0,40}|add [^\]]{0,40}|填写[^\]]{0,30})\]|【(?:待补充|待填写|待完善|TODO|此处[^】]{0,30})】|\b(?:TODO|FIXME)\b\s*[:：]?|待补充|待填写|待完善/gi,
    '疑似未完成的占位符或编辑标记。要么补全内容，要么在交付前删除。',
    'Looks like an unfinished placeholder or editing marker. Fill it in or remove it before delivery.',
  ),
  rule(
    'zh/generic-opener',
    'filler',
    'medium',
    /在当今(?:这个|社会|世界|时代)?[^。！？\n]{0,24}|随着[^。！？\n]{1,28}(?:的)?(?:快速|飞速|不断|持续|迅猛|高速)(?:的)?发展[^。！？\n]{0,18}|随着[^。！？\n]{1,28}的(?:兴起|普及|到来|盛行)|在这个[^。！？\n]{1,16}的时代|近年来[，,]?\s*随着[^。！？\n]{1,28}/g,
    '这是很常见的宏大开场。可以直接从具体事实、矛盾或读者关心的问题写起。',
    'A generic grand opening. Try starting with a concrete fact, tension, or the reader’s question instead.',
  ),
  rule(
    'zh/empty-transition',
    'filler',
    'medium',
    zhPhrases([
      '值得注意的是', '需要指出的是', '需要强调的是', '需要说明的是',
      '不可否认的是', '不可忽视的是', '不难发现', '显而易见的是', '由此可见',
      '总的来说', '综上所述', '总而言之', '一言以蔽之', '简而言之', '众所周知',
    ]),
    '常见的套话过渡或总结。能直接说结论时，就删去这个引导语；有真实逻辑作用时保留。',
    'A stock transition or summary phrase. Delete it when the point can stand on its own; keep it when it does real logical work.',
  ),
  rule(
    'zh/promotional-puffery',
    'promotional',
    'medium',
    zhPhrases([
      '具有重要意义', '具有深远意义', '具有重要价值', '具有深远影响',
      '发挥重要作用', '发挥着重要作用', '发挥关键作用', '发挥着关键作用',
      '起到重要作用', '起到了重要作用', '起到关键作用', '起到了关键作用',
      '至关重要', '不可或缺', '里程碑式', '开启新篇章', '开启新的篇章',
      '迈上新台阶', '注入新动能', '焕发新活力', '保驾护航', '添砖加瓦',
      '蓬勃发展', '方兴未艾', '日新月异', '前景广阔', '未来可期', '大有可为',
      '不可限量', '意义非凡', '彰显了', '彰显出', '引领未来', '未来已来',
      '让我们共同期待', '拭目以待',
    ]),
    '宣传腔或空泛的升华。试着换成读者能核对的具体变化、数字、动作或影响。',
    'Promotional or inflated language. Replace it with a concrete change, number, action, or consequence the reader can verify.',
  ),
  rule(
    'zh/business-jargon',
    'ai-vocabulary',
    'medium',
    zhPhrases([
      '赋能', '抓手', '闭环', '生态化', '体系化', '全方位', '多维度', '深层次',
      '深水区', '组合拳', '新引擎', '新赛道', '新范式', '范式跃迁', '融合创新',
      '深度融合', '提质增效', '降本增效', '生态位',
    ]),
    '空泛的行业黑话或“AI 爱用词”。如果这里没有精确含义，换成具体对象、动作或结果。',
    'Vague business jargon that often pads AI drafts. If it has no precise meaning here, name the actual object, action, or result.',
  ),
  rule(
    'zh/contrast-formula',
    'formula',
    'medium',
    /(?:不是[^。！？；;\n]{1,30}?而是|不仅(?:仅)?是?[^。！？；;\n]{1,30}?更是|不只是[^。！？；;\n]{1,30}?更是)/g,
    '“不是……而是……”“不仅……更是……”是常见的 AI 公式句。若两部分都提供信息或是在纠正真实误解，可以保留；否则直接说正面结论。',
    'A familiar “not X but Y” or “not only X, but also Y” formula. Keep it if both halves carry information or correct a real misconception; otherwise state the point directly.',
  ),
  rule(
    'zh/vague-attribution',
    'vague-attribution',
    'medium',
    zhPhrases([
      '有研究表明', '有研究显示', '有研究指出', '研究表明', '研究显示', '研究指出', '研究认为',
      '专家指出', '专家表示', '专家认为', '业内人士指出', '业内人士表示', '业内人士认为',
      '据相关报道', '据相关统计', '据相关数据显示', '据调查显示', '权威人士指出', '权威机构指出',
      '人们普遍认为', '普遍认为', '有数据显示', '数据显示',
    ]),
    '模糊归因。如果这里不是紧接着给出可核对的来源，就补上出处，或降低断言强度。',
    'Vague attribution. If a checkable source does not follow right here, add one or soften the claim.',
  ),
];

/** Rules that only make sense for English prose. */
export const EN_RULES = [
  rule(
    'en/chat-residue',
    'chat-residue',
    'high',
    /\b(?:as an AI(?: language)? model|as a (?:large )?language model|I['’]m sorry, but I can['’]t|I hope (?:this|that) helps|let me know if you(?:['’]d| would) (?:like|want) me to|would you like me to|here(?:['’]s| is| are) the (?:rewritten|revised|humanized|polished) (?:text|version|draft)|(?:certainly|sure)[!,]?\s+here(?:['’]s| is| are)|please let me know if (?:you have|there(?:['’]s| is) anything))\b/gi,
    '像是留在正文里的聊天机器人客套或残句。删掉它，直接进入你要对读者说的内容。',
    'Looks like leftover chatbot framing or small talk. Remove it and go straight to what the reader needs.',
  ),
  rule(
    'en/placeholder',
    'placeholder',
    'high',
    /\[(?:TODO|TBD|placeholder|insert [^\]\n]{1,40}|your [^\]\n]{1,40}|add [^\]\n]{1,40}|company name|client name|date|name|link)\]|\b(?:TODO|TBD|FIXME)\b\s*[:]?/gi,
    '疑似未完成的占位符或编辑标记。要么补全内容，要么在交付前删除。',
    'Looks like an unfinished placeholder or editing marker. Fill it in or remove it before delivery.',
  ),
  rule(
    'en/generic-opener',
    'filler',
    'medium',
    /\b(?:in today['’]s (?:fast-paced|rapidly (?:evolving|changing)|ever-changing|digital|modern|interconnected)\b[^.\n]{0,70}|in an era of\b[^.\n]{0,60}|in the (?:ever-)?(?:evolving|changing|rapidly evolving) (?:landscape|world|realm)\b[^.\n]{0,50}|in the (?:world|realm) of\b[^.\n]{0,50}|as (?:we|you) (?:enter|embark on|navigate)\b[^.\n]{0,50}|it is no secret that\b|in the age of\b[^.\n]{0,50})/gi,
    '常见的宏大开场。可以直接从具体事实、矛盾或读者关心的问题写起。',
    'A generic grand opening. Try starting with a concrete fact, tension, or the reader’s question instead.',
  ),
  rule(
    'en/empty-transition',
    'filler',
    'medium',
    enPhrases([
      'it is worth noting that', 'it’s worth noting that', 'it is important to note that',
      'it’s important to note that', 'needless to say', 'it goes without saying that',
      'at the end of the day', 'when all is said and done', 'in conclusion', 'to sum up',
      'all in all', 'at its core', 'the bottom line is', "here's what", 'here’s what',
      "here's why", 'here’s why', "here's how", 'here’s how', "here's the deal",
      'here’s the deal', 'here are the', "let's dive in", 'let’s dive in', "let's explore",
      'let’s explore', "let's take a closer look", 'let’s take a closer look', "let's unpack",
      'let’s unpack', 'in a nutshell', 'it is no wonder that', 'it’s no wonder that',
    ]),
    '常见的套话过渡或总结。能直接说清楚时就删去；有真实逻辑作用时保留。',
    'A stock transition or summary phrase. Delete it when the point can stand on its own; keep it when it does real logical work.',
  ),
  rule(
    'en/stock-transition',
    'filler',
    'low',
    enPhrases(['moreover', 'furthermore', 'additionally', 'in addition', 'consequently', 'notably', 'importantly', 'ultimately']),
    '常见的学术或报告连接词。有真实逻辑关系时保留；否则用 and、but、so 或另起一句可能更清楚。',
    'Stock academic or report connector. Keep it where it carries real logical work; otherwise “and”, “but”, “so”, or a new sentence may be clearer.',
  ),
  rule(
    'en/ai-vocabulary',
    'ai-vocabulary',
    'medium',
    /\b(?:delve(?:s|d|ing)?|tapestr(?:y|ies)|testament|meticulous(?:ly)?|multifaceted|unwavering|paramount|pivotal|intricate(?:ly)?|seamless(?:ly)?|transformative|game[- ]chang(?:er|ers|ing)|cutting[- ]edge|groundbreaking|unparalleled|synerg(?:y|ies|istic)|holistic(?:ally)?)\b/gi,
    '高显著度的“AI 爱用词”。其中不少是正常词语；只有空泛、重复，或不如具体动词/名词准确时才改。',
    'High-salience “AI-ish” vocabulary. Many of these are ordinary words; change only when the term is vague, repetitive, or doing less work than a concrete verb or noun.',
  ),
  rule(
    'en/broad-vocabulary',
    'ai-vocabulary',
    'low',
    /\b(?:leverage(?:s|d|ing)?|foster(?:s|ed|ing)?|catalyz(?:e|es|ed|ing)|illuminat(?:e|es|ed|ing)|underscor(?:e|es|ed|ing)|embark(?:s|ed|ing)?|unlock(?:s|ed|ing)?|elevat(?:e|es|ed|ing)|resonat(?:e|es|ed|ing)|encompass(?:es|ed|ing)?|navigat(?:e|es|ed|ing) (?:the )?(?:complexit(?:y|ies)|landscape)|realm|landscape)\b/gi,
    '模型腔里常见，但许多领域也会正常使用。检查是否有更朴素的动词或名词能更具体地表达。',
    'Common in model-flavored prose, but also normal in many fields. Check whether a plainer verb or noun says the same thing more concretely.',
  ),
  rule(
    'en/not-just-but',
    'formula',
    'medium',
    /\bnot (?:just|only|merely) [^.;!?\n]{1,70}?\bbut(?: also)?\b/gi,
    '常见的“not just X, but Y”公式句。若两部分都提供信息或在纠正真实误解，可以保留；否则直接说正面结论。',
    'A familiar “not just X, but Y” formula. Keep it if both halves carry information or correct a real misconception; otherwise state the point directly.',
  ),
  rule(
    'en/not-x-it-is-y',
    'formula',
    'medium',
    /\b(?:(?:it['’]s|it is|this is|that['’]s|that is)\s+not\s+(?!only\b)|(?:it|this|that)\s+(?:isn['’]t|aren['’]t|wasn['’]t|weren['’]t)\s+)(?:just\s+)?(?:about\s+|a\s+|an\s+)?[^.;!?\n]{1,60}?(?:[.;—–-]\s*|,\s*)(?:it['’]s|it is|that['’]s)\b/gi,
    '戏剧化的“不是 X，而是 Y”铺垫。两边都提供真实信息时保留；否则直接先说是 Y。',
    'A staged “not X — it’s Y” setup. If both sides say something real, keep the contrast; otherwise lead with Y.',
  ),
  rule(
    'en/puffery',
    'promotional',
    'medium',
    enPhrases([
      'a testament to', 'plays a crucial role in', 'plays a pivotal role in', 'plays an important role in',
      'pave the way for', 'paves the way for', 'paving the way for', 'marks a significant milestone',
      'a significant milestone', 'unlock the full potential', 'unlocking the full potential',
      'the transformative power of', 'cuts through the noise', 'at the forefront of', 'cannot be overstated',
      'has revolutionized', 'revolutionizing the way', 'shaping the future', 'redefining the way',
      'leaving a lasting impact', 'seamless experience', 'in the ever-evolving landscape',
    ]),
    '宣传腔或空泛的升华。换成读者能核对的具体变化、数字、动作或后果。',
    'Promotional or inflated language. Replace it with a concrete change, number, action, or consequence the reader can verify.',
  ),
  rule(
    'en/vague-attribution',
    'vague-attribution',
    'medium',
    /\b(?:studies (?:show|have shown|suggest|indicate)|research (?:shows|suggests|indicates|has shown)|experts (?:say|believe|agree|note|have (?:said|noted))|scientists (?:say|have found|have shown)|it is widely (?:believed|accepted|known|recognized) that|many (?:people|experts) believe|according to (?:reports|research|studies)|data (?:shows|suggests|indicates))\b/gi,
    '模糊归因。如果后面没有紧接着可核对的来源，就补出处或降低断言强度。',
    'Vague attribution. If a checkable source does not follow right here, add one or soften the claim.',
  ),
];

/**
 * Passage-level heuristics. Each detector returns the first match plus a count,
 * or null when the threshold is not met.
 */
export const AGGREGATE_RULES = [
  {
    id: 'zh/dash-density',
    language: 'zh',
    category: 'punctuation',
    severity: 'low',
    detect(text) {
      const matches = [...text.matchAll(/—{1,2}/g)];
      return matches.length >= 3 ? { index: matches[0].index, length: matches[0][0].length, count: matches.length } : null;
    },
    messages: {
      zh: (count) => `本段检测到 ${count} 处破折号。破折号本身没有问题；如果很多句子都可以改用逗号、句号或括号，可以变化一下节奏。`,
      en: (count) => `${count} dash runs in this passage. Dashes are fine; if commas, periods, or parentheses would often be clearer, vary the rhythm.`,
    },
  },
  {
    id: 'en/dash-density',
    language: 'en',
    category: 'punctuation',
    severity: 'low',
    detect(text) {
      const matches = [...text.matchAll(/—/g)];
      return matches.length >= 3 ? { index: matches[0].index, length: 1, count: matches.length } : null;
    },
    messages: {
      zh: (count) => `本段检测到 ${count} 个破折号 (em dash)。破折号本身没有问题；如果很多句子都可以改用逗号、句号或括号，可以变化一下节奏。`,
      en: (count) => `${count} em dashes in this passage. Dashes are fine; if commas, periods, or parentheses would often be clearer, vary the rhythm.`,
    },
  },
  {
    id: 'zh/ordinal-chain',
    language: 'zh',
    category: 'formula',
    severity: 'low',
    detect(text) {
      const matches = [...text.matchAll(/(?:^|[。！？\n]\s*)(?:首先|其次|再次|最后|第一[、，,:：]|第二[、，,:：]|第三[、，,:：])/g)];
      return matches.length >= 3 ? { index: matches[0].index, length: matches[0][0].length, count: matches.length } : null;
    },
    messages: {
      zh: (count) => `本段有 ${count} 个“首先/其次/最后”式机械序号。顺序本身重要时保留；否则可以让逻辑关系自然展开。`,
      en: (count) => `${count} mechanical “first / second / finally” markers. Keep them if order matters; otherwise let the logic unfold without a numbered scaffold.`,
    },
  },
  {
    id: 'en/ordinal-chain',
    language: 'en',
    category: 'formula',
    severity: 'low',
    detect(text) {
      const matches = [...text.matchAll(/(?:^|[.!?]\s+|\n\s*)(?:first(?:ly)?|second(?:ly)?|third(?:ly)?|finally|lastly)\b[ ,:—–-]/gim)];
      return matches.length >= 3 ? { index: matches[0].index, length: matches[0][0].length, count: matches.length } : null;
    },
    messages: {
      zh: (count) => `本段有 ${count} 个“First / Second / Finally”式机械序号。顺序本身重要时保留；否则可以让逻辑关系自然展开。`,
      en: (count) => `${count} mechanical “first / second / finally” markers. Keep them if order matters; otherwise let the logic unfold without a numbered scaffold.`,
    },
  },
];

export const ALL_RULES = [...ZH_RULES, ...EN_RULES];
