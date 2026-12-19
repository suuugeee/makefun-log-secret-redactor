const { readdirSync, readFileSync, writeFileSync } = require('node:fs');

// 读取单一输入文件，支持通过命令行参数覆盖目录以便本地测试
const IN_DIR = process.argv[2] ?? '/input';
const OUT_DIR = process.argv[3] ?? '/output';
const fileName = readdirSync(IN_DIR)[0];
const caseId = fileName.endsWith('.in') ? fileName.slice(0, -3) : fileName;

// 全部匹配规则仅涉及 ASCII 字节，latin1 可无损映射字节 0..255 并省去 UTF-8 编解码开销
let text = readFileSync(`${IN_DIR}/${fileName}`, 'latin1');

// 第一遍：先脱敏 API Key（顺序会影响后续邮箱与卡号匹配）
// 无 /u 标志下 \w 等价于 [A-Za-z0-9_]
text = text.replace(/(?:sk|pk|mfk)_[\w-]{12,}/g, '[KEY]');

// 展开后的卡号正则，避免量词嵌套带来的额外回溯开销
const CARD_RE = /\b\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d\b/g;

// 第二遍与第三遍融合：以字面量 '@' 锚定邮箱域名匹配，借助 V8 原生扫描跳过无关字符
// 邮箱替换产物 '[EMAIL]' 首尾为 '[' 与 ']'（均为非词字符），因此可安全地在每段未匹配切片上直接执行卡号脱敏，避免二次展平拼接字符串
if (text.indexOf('@') !== -1) {
  const localChar = new Uint8Array(256);
  for (let i = 48; i <= 57; i++) localChar[i] = 1;
  for (let i = 65; i <= 90; i++) localChar[i] = 1;
  for (let i = 97; i <= 122; i++) localChar[i] = 1;
  localChar[45] = 1; // '-'
  localChar[46] = 1; // '.'
  localChar[95] = 1; // '_'
  localChar[37] = 1; // '%'
  localChar[43] = 1; // '+'

  const domainRe = /@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const parts = [];
  let readPos = 0;
  let match;

  while ((match = domainRe.exec(text)) !== null) {
    const at = match.index;
    if (at <= readPos || localChar[text.charCodeAt(at - 1)] === 0) continue;

    // 向左贪婪扩展邮箱本地部，但绝不越过上一处邮箱匹配的结束位置 readPos
    let start = at - 1;
    while (start > readPos && localChar[text.charCodeAt(start - 1)] === 1) start--;

    const chunk = text.slice(readPos, start);
    parts.push(start - readPos >= 16 ? chunk.replace(CARD_RE, '[CARD]') : chunk);
    readPos = domainRe.lastIndex;
  }

  if (readPos > 0) {
    const tail = text.slice(readPos);
    parts.push(text.length - readPos >= 16 ? tail.replace(CARD_RE, '[CARD]') : tail);
    text = parts.join('[EMAIL]');
  } else {
    text = text.replace(CARD_RE, '[CARD]');
  }
} else {
  text = text.replace(CARD_RE, '[CARD]');
}

writeFileSync(`${OUT_DIR}/${caseId}.out`, text, 'latin1');
