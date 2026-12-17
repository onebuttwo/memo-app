import type { Block, Inline } from "@/data/memos";

const BLOCK_TAGS = new Set(["H1", "H2", "H3", "UL", "OL", "DIV", "P"]);

function isBold(el: HTMLElement) {
  const w = el.style.fontWeight;
  return el.tagName === "B" || el.tagName === "STRONG" || w === "bold" || Number(w) >= 600;
}

function collectInline(node: Node, out: Inline[], bold: boolean) {
  node.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const t = n.textContent ?? "";
      if (t) out.push(bold ? { b: t } : t);
    } else if (n instanceof HTMLElement) {
      if (n.tagName === "BR") out.push("\n");
      else collectInline(n, out, bold || isBold(n));
    }
  });
}

function pushParagraph(parts: Inline[], blocks: Block[]) {
  const text = parts.map((p) => (typeof p === "string" ? p : p.b)).join("");
  if (text.trim()) blocks.push({ type: "p", parts });
}

function convert(container: Node, blocks: Block[]) {
  let run: Inline[] = [];
  const flush = () => {
    pushParagraph(run, blocks);
    run = [];
  };
  container.childNodes.forEach((n) => {
    if (n instanceof HTMLElement && BLOCK_TAGS.has(n.tagName)) {
      flush();
      const text = (n.textContent ?? "").trim();
      if (n.tagName === "H1" || n.tagName === "H2") {
        if (text) blocks.push({ type: "h2", text });
      } else if (n.tagName === "H3") {
        if (text) blocks.push({ type: "h3", text });
      } else if (n.tagName === "UL" || n.tagName === "OL") {
        const items = [...n.querySelectorAll("li")]
          .map((li) => (li.textContent ?? "").trim())
          .filter(Boolean);
        if (items.length) blocks.push({ type: "list", items });
      } else if (n.querySelector("h1,h2,h3,ul,ol")) {
        convert(n, blocks);
      } else {
        const parts: Inline[] = [];
        collectInline(n, parts, isBold(n));
        pushParagraph(parts, blocks);
      }
    } else if (n.nodeType === Node.TEXT_NODE) {
      const t = n.textContent ?? "";
      if (t) run.push(t);
    } else if (n instanceof HTMLElement) {
      if (n.tagName === "BR") run.push("\n");
      else collectInline(n.parentNode === container ? wrap(n) : n, run, false);
    }
  });
  flush();
}

// 인라인 요소 하나를 부모처럼 다루기 위한 임시 래퍼
function wrap(el: HTMLElement) {
  const holder = document.createElement("div");
  holder.appendChild(el.cloneNode(true));
  return holder;
}

/** 편집 영역의 서식(굵게·제목·소제목·목록)을 메모 본문 데이터로 바꾼다. */
export function domToBlocks(root: HTMLElement): Block[] {
  const blocks: Block[] = [];
  convert(root, blocks);
  return blocks;
}

/** 저장된 본문 데이터를 편집 영역에 다시 그린다. (HTML 문자열을 쓰지 않는다) */
export function blocksToDom(blocks: Block[], root: HTMLElement) {
  root.replaceChildren();
  for (const block of blocks) {
    if (block.type === "h2" || block.type === "h3") {
      const el = document.createElement(block.type);
      el.textContent = block.text;
      root.appendChild(el);
    } else if (block.type === "list") {
      const ul = document.createElement("ul");
      for (const item of block.items) {
        const li = document.createElement("li");
        li.textContent = item;
        ul.appendChild(li);
      }
      root.appendChild(ul);
    } else if (block.type === "p") {
      const div = document.createElement("div");
      for (const part of block.parts) {
        const text = typeof part === "string" ? part : part.b;
        const holder = typeof part === "string" ? div : div.appendChild(document.createElement("b"));
        text.split("\n").forEach((line, i) => {
          if (i > 0) holder.appendChild(document.createElement("br"));
          if (line) holder.appendChild(document.createTextNode(line));
        });
      }
      root.appendChild(div);
    }
  }
}

const plain = (b: Block): string =>
  b.type === "list"
    ? (b.items[0] ?? "")
    : b.type === "p"
      ? b.parts.map((p) => (typeof p === "string" ? p : p.b)).join("")
      : b.text;

/** 목록 미리보기에 쓸 첫 글: 제목 줄보다 본문 글을 먼저 쓴다 */
export function previewOf(blocks: Block[]): string {
  const body = blocks.find((b) => b.type !== "h2" && b.type !== "h3" && plain(b).trim());
  const block = body ?? blocks.find((b) => plain(b).trim());
  return block ? plain(block).replace(/\s+/g, " ").trim() : "";
}
