"use client";

import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export interface EditorIsiProps {
  nama: string;
  nilaiAwal: string;
  idLabel: string;
  deskripsiError?: string;
  adaError?: boolean;
  onUbah?: (html: string) => void;
}

const PROTOKOL_TAUTAN_DIIZINKAN = new Set(["http:", "https:", "mailto:"]);

export function validasiUrlTautanEditor(nilaiMentah: string): string | null {
  const bersih = nilaiMentah.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
  if (!bersih) {
    return null;
  }

  try {
    const url = new URL(bersih);
    if (!PROTOKOL_TAUTAN_DIIZINKAN.has(url.protocol)) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function normalisasiHtmlKosong(html: string): string {
  const bersih = html.trim();
  if (!bersih || bersih === "<p></p>") {
    return "";
  }
  return html;
}

function ambilHtmlEditor(editor: Editor): string {
  if (editor.isEmpty) {
    return "";
  }
  return normalisasiHtmlKosong(editor.getHTML());
}

interface StatusToolbar {
  paragraf: boolean;
  h2: boolean;
  h3: boolean;
  h4: boolean;
  tebal: boolean;
  miring: boolean;
  garisBawah: boolean;
  daftarPoin: boolean;
  daftarNomor: boolean;
  kutipan: boolean;
  tautan: boolean;
  bisaBatal: boolean;
  bisaUlangi: boolean;
}

const STATUS_TOOLBAR_AWAL: StatusToolbar = {
  paragraf: true,
  h2: false,
  h3: false,
  h4: false,
  tebal: false,
  miring: false,
  garisBawah: false,
  daftarPoin: false,
  daftarNomor: false,
  kutipan: false,
  tautan: false,
  bisaBatal: false,
  bisaUlangi: false,
};

function tombolKelas(aktif: boolean): string {
  return `inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border px-2.5 text-label transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
    aktif
      ? "border-primary/30 bg-tint font-semibold text-primary"
      : "border-transparent bg-surface-card text-on-surface hover:border-hairline-strong hover:bg-surface-tray active:border-primary/30 active:bg-tint active:text-primary"
  }`;
}

export function EditorIsi({
  nama,
  nilaiAwal,
  idLabel,
  deskripsiError,
  adaError = false,
  onUbah,
}: EditorIsiProps) {
  const [nilaiHtml, setNilaiHtml] = useState(() =>
    normalisasiHtmlKosong(nilaiAwal),
  );
  const [panelTautanTerbuka, setPanelTautanTerbuka] = useState(false);
  const [urlTautan, setUrlTautan] = useState("");
  const [errorTautan, setErrorTautan] = useState<string | null>(null);

  const idInputTautan = useId();
  const idErrorTautan = useId();
  const tombolTautanRef = useRef<HTMLButtonElement>(null);
  const inputTautanRef = useRef<HTMLInputElement>(null);
  const onUbahRef = useRef(onUbah);

  useEffect(() => {
    onUbahRef.current = onUbah;
  }, [onUbah]);

  const editor = useEditor({
    immediatelyRender: false,
    content: nilaiAwal || "",
    extensions: [
      StarterKit.configure({
        paragraph: {},
        heading: { levels: [2, 3, 4] },
        bold: {},
        italic: {},
        underline: {},
        bulletList: {},
        orderedList: {},
        listItem: {},
        listKeymap: {},
        blockquote: {},
        hardBreak: {},
        undoRedo: {},
        trailingNode: {},
        link: {
          openOnClick: false,
          autolink: false,
          linkOnPaste: false,
          markdownLinks: false,
          protocols: ["http", "https", "mailto"],
          isAllowedUri: (url) => validasiUrlTautanEditor(url) !== null,
          HTMLAttributes: {
            rel: "noopener noreferrer",
          },
        },
        code: false,
        codeBlock: false,
        strike: false,
        horizontalRule: false,
        dropcursor: false,
        gapcursor: false,
      }),
    ],
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": idLabel,
        ...(deskripsiError ? { "aria-describedby": deskripsiError } : {}),
        ...(adaError ? { "aria-invalid": "true" } : {}),
        class: "isi-pengumuman min-h-[240px] w-full px-4 py-space-base focus:outline-none",
      },
    },
    onCreate({ editor: editorAktif }) {
      const html = ambilHtmlEditor(editorAktif);
      setNilaiHtml(html);
      onUbahRef.current?.(html);
    },
    onUpdate({ editor: editorAktif }) {
      const html = ambilHtmlEditor(editorAktif);
      setNilaiHtml(html);
      onUbahRef.current?.(html);
    },
  });

  // Perbarui atribut aksesibilitas pada elemen ketik saat status galat berubah.
  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    const elemen = editor.view.dom;
    elemen.setAttribute("aria-labelledby", idLabel);
    if (deskripsiError) {
      elemen.setAttribute("aria-describedby", deskripsiError);
    } else {
      elemen.removeAttribute("aria-describedby");
    }
    if (adaError) {
      elemen.setAttribute("aria-invalid", "true");
    } else {
      elemen.removeAttribute("aria-invalid");
    }
  }, [editor, idLabel, deskripsiError, adaError]);

  const statusToolbar =
    useEditorState({
      editor,
      selector: ({ editor: e }): StatusToolbar => {
        if (!e) {
          return STATUS_TOOLBAR_AWAL;
        }
        return {
          paragraf: e.isActive("paragraph") && !e.isActive("heading"),
          h2: e.isActive("heading", { level: 2 }),
          h3: e.isActive("heading", { level: 3 }),
          h4: e.isActive("heading", { level: 4 }),
          tebal: e.isActive("bold"),
          miring: e.isActive("italic"),
          garisBawah: e.isActive("underline"),
          daftarPoin: e.isActive("bulletList"),
          daftarNomor: e.isActive("orderedList"),
          kutipan: e.isActive("blockquote"),
          tautan: e.isActive("link"),
          bisaBatal: e.can().chain().focus().undo().run(),
          bisaUlangi: e.can().chain().focus().redo().run(),
        };
      },
    }) ?? STATUS_TOOLBAR_AWAL;

  useEffect(() => {
    if (panelTautanTerbuka) {
      requestAnimationFrame(() => {
        inputTautanRef.current?.focus();
      });
    }
  }, [panelTautanTerbuka]);

  function bukaPanelTautan() {
    if (!editor) {
      return;
    }
    const hrefSaatIni = editor.getAttributes("link").href;
    setUrlTautan(typeof hrefSaatIni === "string" ? hrefSaatIni : "");
    setErrorTautan(null);
    setPanelTautanTerbuka(true);
  }

  function tutupPanelTautan(kembalikanFokus: boolean) {
    setPanelTautanTerbuka(false);
    setErrorTautan(null);
    if (kembalikanFokus) {
      requestAnimationFrame(() => {
        tombolTautanRef.current?.focus();
      });
    }
  }

  function terapkanTautan() {
    if (!editor) {
      return;
    }

    const bersih = urlTautan.trim();
    if (!bersih) {
      setErrorTautan("Masukkan alamat tautan terlebih dahulu.");
      inputTautanRef.current?.focus();
      return;
    }

    const urlValid = validasiUrlTautanEditor(bersih);
    if (!urlValid) {
      setErrorTautan(
        "Alamat tautan harus diawali http://, https://, atau mailto:.",
      );
      inputTautanRef.current?.focus();
      return;
    }

    const { empty } = editor.state.selection;
    if (empty && !editor.isActive("link")) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "text",
          text: urlValid,
          marks: [{ type: "link", attrs: { href: urlValid } }],
        })
        .run();
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: urlValid })
        .run();
    }

    tutupPanelTautan(false);
  }

  function hapusTautan() {
    if (!editor) {
      return;
    }
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    tutupPanelTautan(false);
  }

  function tanganiTombolPanelTautan(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      tutupPanelTautan(true);
    }
  }

  function tanganiTombolInputTautan(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      terapkanTautan();
    }
  }

  const bingkaiKelas = `overflow-hidden rounded-md border bg-surface-card transition-colors duration-150 ease-clearday focus-within:border-2 focus-within:border-primary focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary motion-reduce:transition-none ${
    adaError
      ? "border-2 border-error"
      : "border-outline hover:border-on-surface"
  }`;

  return (
    <div className="min-w-0">
      <input type="hidden" name={nama} value={nilaiHtml} />

      {!editor ? (
        <div
          role="status"
          aria-live="polite"
          className="overflow-hidden rounded-md border border-outline bg-surface-card"
        >
          <span className="sr-only">Memuat editor isi pengumuman...</span>
          <div
            aria-hidden="true"
            className="flex flex-wrap gap-1 border-b border-hairline bg-surface-tray/60 p-space-sm"
          >
            {Array.from({ length: 10 }).map((_, indeks) => (
              <div
                key={indeks}
                className="h-11 w-11 rounded-sm bg-surface-tray motion-safe:animate-pulse"
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="min-h-[240px] space-y-space-sm px-4 py-space-base"
          >
            <div className="h-5 w-3/4 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-5 w-2/3 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      ) : (
        <div className={bingkaiKelas}>
          <div
            role="toolbar"
            aria-label="Alat format isi pengumuman"
            className="flex flex-wrap items-center gap-1 border-b border-hairline bg-surface-tray/60 p-space-sm"
          >
            <button
              type="button"
              aria-label="Paragraf"
              aria-pressed={statusToolbar.paragraf}
              onClick={() => editor.chain().focus().setParagraph().run()}
              className={tombolKelas(statusToolbar.paragraf)}
            >
              P
            </button>

            <button
              type="button"
              aria-label="Judul 2"
              aria-pressed={statusToolbar.h2}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
              className={tombolKelas(statusToolbar.h2)}
            >
              H2
            </button>

            <button
              type="button"
              aria-label="Judul 3"
              aria-pressed={statusToolbar.h3}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
              className={tombolKelas(statusToolbar.h3)}
            >
              H3
            </button>

            <button
              type="button"
              aria-label="Judul 4"
              aria-pressed={statusToolbar.h4}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 4 }).run()
              }
              className={tombolKelas(statusToolbar.h4)}
            >
              H4
            </button>

            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-6 w-px bg-hairline-strong sm:inline-block"
            />

            <button
              type="button"
              aria-label="Tebal"
              aria-pressed={statusToolbar.tebal}
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`${tombolKelas(statusToolbar.tebal)} font-semibold`}
            >
              B
            </button>

            <button
              type="button"
              aria-label="Miring"
              aria-pressed={statusToolbar.miring}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`${tombolKelas(statusToolbar.miring)} italic`}
            >
              I
            </button>

            <button
              type="button"
              aria-label="Garis bawah"
              aria-pressed={statusToolbar.garisBawah}
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={`${tombolKelas(statusToolbar.garisBawah)} underline underline-offset-2`}
            >
              U
            </button>

            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-6 w-px bg-hairline-strong sm:inline-block"
            />

            <button
              type="button"
              aria-label="Daftar berpoin"
              aria-pressed={statusToolbar.daftarPoin}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={tombolKelas(statusToolbar.daftarPoin)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="4" cy="5.5" r="1" fill="currentColor" stroke="none" />
                <circle cx="4" cy="10" r="1" fill="currentColor" stroke="none" />
                <circle cx="4" cy="14.5" r="1" fill="currentColor" stroke="none" />
                <path d="M8 5.5h8M8 10h8M8 14.5h8" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Daftar bernomor"
              aria-pressed={statusToolbar.daftarNomor}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={tombolKelas(statusToolbar.daftarNomor)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3.5 5h1.5v3.5M3.5 8.5h2.5M3.5 13h2l-2 2.5h2.25M9 5.5h7.5M9 10h7.5M9 14.5h7.5" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Kutipan"
              aria-pressed={statusToolbar.kutipan}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={tombolKelas(statusToolbar.kutipan)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4.5 6.5h4v4l-2 3h-1.5l1.5-3h-2v-4ZM11.5 6.5h4v4l-2 3H12l1.5-3h-2v-4Z" />
              </svg>
            </button>

            <button
              ref={tombolTautanRef}
              type="button"
              aria-label="Tautan"
              aria-pressed={statusToolbar.tautan || panelTautanTerbuka}
              aria-expanded={panelTautanTerbuka}
              onClick={() => {
                if (panelTautanTerbuka) {
                  tutupPanelTautan(false);
                } else {
                  bukaPanelTautan();
                }
              }}
              className={tombolKelas(statusToolbar.tautan || panelTautanTerbuka)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8.5 11.5l3-3M7 13l-1.5 1.5a2.828 2.828 0 0 1-4-4L3 9a2.828 2.828 0 0 1 4 0M13 7l1.5-1.5a2.828 2.828 0 0 1 4 4L17 11a2.828 2.828 0 0 1-4 0" />
              </svg>
            </button>

            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-6 w-px bg-hairline-strong sm:inline-block"
            />

            <button
              type="button"
              aria-label="Batalkan"
              disabled={!statusToolbar.bisaBatal}
              onClick={() => editor.chain().focus().undo().run()}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-transparent bg-surface-card px-2.5 text-label text-on-surface transition-colors duration-150 ease-clearday hover:border-hairline-strong hover:bg-surface-tray disabled:bg-surface-tray disabled:text-on-surface-variant motion-reduce:transition-none"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 6L3.5 9.5L7 13M4 9.5h7.5a4 4 0 0 1 0 8H9" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Ulangi"
              disabled={!statusToolbar.bisaUlangi}
              onClick={() => editor.chain().focus().redo().run()}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-transparent bg-surface-card px-2.5 text-label text-on-surface transition-colors duration-150 ease-clearday hover:border-hairline-strong hover:bg-surface-tray disabled:bg-surface-tray disabled:text-on-surface-variant motion-reduce:transition-none"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M13 6l3.5 3.5L13 13M16 9.5H8.5a4 4 0 0 0 0 8H11" />
              </svg>
            </button>
          </div>

          {panelTautanTerbuka ? (
            <div
              role="region"
              aria-label="Atur tautan"
              onKeyDown={tanganiTombolPanelTautan}
              className="border-b border-hairline bg-surface px-space-base py-space-md"
            >
              <label
                htmlFor={idInputTautan}
                className="mb-space-xs block text-label text-on-surface"
              >
                Alamat tautan
              </label>

              <div className="flex flex-col gap-space-sm sm:flex-row sm:items-center">
                <input
                  ref={inputTautanRef}
                  id={idInputTautan}
                  type="url"
                  value={urlTautan}
                  onChange={(event) => {
                    setUrlTautan(event.target.value);
                    if (errorTautan) {
                      setErrorTautan(null);
                    }
                  }}
                  onKeyDown={tanganiTombolInputTautan}
                  aria-invalid={Boolean(errorTautan) || undefined}
                  aria-describedby={errorTautan ? idErrorTautan : undefined}
                  placeholder="https://contoh.ac.id atau mailto:dpm@contoh.ac.id"
                  className={`h-11 min-w-0 flex-1 rounded-md border bg-surface-card px-3 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    errorTautan
                      ? "border-2 border-error"
                      : "border-outline hover:border-on-surface"
                  }`}
                />

                <div className="flex flex-wrap items-center gap-space-sm">
                  <button
                    type="button"
                    onClick={terapkanTautan}
                    className="inline-flex min-h-11 items-center justify-center rounded-pill bg-primary px-4 text-label text-on-primary transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
                  >
                    Terapkan
                  </button>

                  {statusToolbar.tautan ? (
                    <button
                      type="button"
                      onClick={hapusTautan}
                      className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                    >
                      Hapus tautan
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => tutupPanelTautan(true)}
                    className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                  >
                    Batal
                  </button>
                </div>
              </div>

              {errorTautan ? (
                <p
                  id={idErrorTautan}
                  role="alert"
                  className="mt-space-xs text-caption text-error"
                >
                  {errorTautan}
                </p>
              ) : (
                <p className="mt-space-xs text-caption text-on-surface-variant">
                  Hanya menerima tautan http://, https://, atau mailto:. Tekan
                  Enter untuk menerapkan atau Escape untuk menutup.
                </p>
              )}
            </div>
          ) : null}

          <EditorContent editor={editor} />
        </div>
      )}
    </div>
  );
}
