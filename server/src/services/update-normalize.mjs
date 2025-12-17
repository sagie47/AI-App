import fs from "fs";
const path = './extract-utils.ts';
let text = fs.readFileSync(path, 'utf8');
const oldFn = `export const normalizeWs = (value: string) =>\r\n  value\r\n    .replace(/\\u00A0/g, \" \" )\r\n    .replace(/\\s+/g, \" \" )\r\n    .replace(/ +([,.;:!?)]))/g, \"$1\")\r\n    .replace(/([(]) +/g, \"$1\")\r\n    .trim();`;
const newFn = `export const normalizeWs = (value: string) =>\r\n  value\r\n    .replace(/\\u00A0/g, \" \" )\r\n    .replace(/\\s+/g, \" \" )\r\n    .replace(/ +([,.;:!?)}])/g, \"$1\")\r\n    .replace(/([({\\[]) +/g, \"$1\")\r\n    .trim();`;
if (!text.includes(oldFn)) {
  throw new Error('normalizeWs function signature not found');
}
text = text.replace(oldFn, newFn);
fs.writeFileSync(path, text);
