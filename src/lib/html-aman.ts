import { FilterXSS } from "xss";

const TAG_DIIZINKAN: Record<string, string[]> = {
  p: [],
  br: [],
  strong: [],
  b: [],
  em: [],
  i: [],
  u: [],
  ul: [],
  ol: [],
  li: [],
  a: ["href", "target", "rel"],
  h2: [],
  h3: [],
  h4: [],
  blockquote: [],
};

const TAG_BUANG_BESERTA_ISI = [
  "script",
  "style",
  "iframe",
  "noscript",
  "object",
  "embed",
  "template",
  "svg",
  "math",
];

function kodeKeKarakter(nilai: number): string {
  if (!Number.isFinite(nilai) || nilai < 0 || nilai > 0x10ffff) {
    return "";
  }
  return String.fromCodePoint(nilai);
}

function decodeEntitasDasar(teks: string): string {
  return teks
    .replace(/&#(\d+);?/g, (_, kode: string) =>
      kodeKeKarakter(Number.parseInt(kode, 10)),
    )
    .replace(/&#x([0-9a-f]+);?/gi, (_, kode: string) =>
      kodeKeKarakter(Number.parseInt(kode, 16)),
    )
    .replace(/&amp;/gi, "&")
    .replace(/&colon;/gi, ":")
    .replace(/&tab;/gi, "\t")
    .replace(/&newline;/gi, "\n");
}

function escapeAtributHtml(teks: string): string {
  return teks
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function validasiTautanAman(nilaiMentah: string): {
  href: string;
  eksternal: boolean;
} | null {
  const bersih = decodeEntitasDasar(nilaiMentah)
    .replace(/[\u0000-\u001f\u007f]+/g, "")
    .trim();

  if (!bersih) {
    return null;
  }

  try {
    const url = new URL(bersih);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return { href: url.toString(), eksternal: true };
    }
    if (url.protocol === "mailto:") {
      return { href: url.toString(), eksternal: false };
    }
    return null;
  } catch {
    return null;
  }
}

function bangunTagTautan(tagHtml: string): string {
  const cocokHref =
    /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(tagHtml);
  const nilaiHref = cocokHref?.[1] ?? cocokHref?.[2] ?? cocokHref?.[3] ?? "";
  const hasil = validasiTautanAman(nilaiHref);

  if (!hasil) {
    return "<a>";
  }

  const hrefAman = escapeAtributHtml(hasil.href);
  if (hasil.eksternal) {
    return `<a href="${hrefAman}" target="_blank" rel="noopener noreferrer">`;
  }
  return `<a href="${hrefAman}" rel="noopener noreferrer">`;
}

const pembersih = new FilterXSS({
  allowList: TAG_DIIZINKAN,
  stripIgnoreTag: true,
  stripIgnoreTagBody: TAG_BUANG_BESERTA_ISI,
  allowCommentTag: false,
  css: false,
  onTag(tag, html, options) {
    if (tag === "a" && !options.isClosing) {
      return bangunTagTautan(html);
    }
    return undefined;
  },
  onTagAttr() {
    // Seluruh tag selain <a> tidak mengizinkan atribut apa pun; <a> sudah ditangani di onTag.
    return "";
  },
});

export function bersihkanHtml(html: string): string {
  if (!html) {
    return "";
  }
  return pembersih.process(html);
}
