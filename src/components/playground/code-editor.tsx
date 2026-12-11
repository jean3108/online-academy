"use client";
import * as React from "react";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView, keymap } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { Prec, type Extension } from "@codemirror/state";
import { python } from "@codemirror/lang-python";
import { javascript } from "@codemirror/lang-javascript";
import { sql } from "@codemirror/lang-sql";
import { html } from "@codemirror/lang-html";
import { cn } from "@/lib/utils";

export type EditorLanguage = "python" | "javascript" | "sql" | "html" | string;

function languageExtension(language: EditorLanguage): Extension[] {
  switch (language) {
    case "python":
      return [python()];
    case "javascript":
    case "js":
      return [javascript()];
    case "sql":
      return [sql()];
    case "html":
    case "css":
      return [html()];
    default:
      return [];
  }
}

/** Thème basé sur les tokens CSS : suit automatiquement le mode clair / sombre et le branding. */
const tokenTheme = EditorView.theme({
  "&": { backgroundColor: "var(--surface-2)", color: "var(--text)", fontSize: "0.875rem" },
  ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "var(--text)", padding: "0.75rem 0" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
  "&.cm-focused": { outline: "2px solid var(--ring)", outlineOffset: "-2px" },
  ".cm-gutters": { backgroundColor: "var(--bg-subtle)", color: "var(--text-subtle)", border: "none", borderRight: "1px solid var(--border)" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--primary) 7%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "color-mix(in srgb, var(--primary) 12%, transparent)", color: "var(--text)" },
  ".cm-cursor": { borderLeftColor: "var(--text)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": { backgroundColor: "color-mix(in srgb, var(--primary) 28%, transparent) !important", color: "inherit" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--primary) 22%, transparent)", outline: "1px solid var(--primary)" },
  ".cm-tooltip": { backgroundColor: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" },
  ".cm-placeholder": { color: "var(--text-subtle)" },
});

const tokenHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword], color: "var(--primary)", fontWeight: "600" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--success)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--accent)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--text-subtle)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.className, t.typeName], color: "var(--info)" },
  { tag: [t.tagName, t.angleBracket], color: "var(--danger)" },
  { tag: [t.attributeName, t.propertyName], color: "var(--warning)" },
  { tag: [t.operator, t.punctuation], color: "var(--text-muted)" },
]);

export interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language: EditorLanguage;
  readOnly?: boolean;
  /** Appelé sur Ctrl/Cmd + Entrée. */
  onRun?: () => void;
  ariaLabel: string;
  minHeight?: string;
  maxHeight?: string;
  className?: string;
}

export default function CodeEditor({ value, onChange, language, readOnly, onRun, ariaLabel, minHeight = "7rem", maxHeight = "28rem", className }: CodeEditorProps) {
  const runRef = React.useRef(onRun);
  React.useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);
  const extensions = React.useMemo<Extension[]>(
    () => [
      ...languageExtension(language),
      tokenTheme,
      syntaxHighlighting(tokenHighlight),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": ariaLabel }),
      Prec.highest(
        // eslint-disable-next-line react-hooks/refs -- lu uniquement dans le gestionnaire de touche, jamais pendant le rendu
        keymap.of([
          {
            key: "Mod-Enter",
            run: () => {
              runRef.current?.();
              return true;
            },
          },
          // Échap quitte l'éditeur (la touche Tab sert à indenter) : indispensable à la navigation au clavier.
          {
            key: "Escape",
            run: (view) => {
              view.contentDOM.blur();
              return true;
            },
          },
        ]),
      ),
    ],
    [language, ariaLabel],
  );

  return (
    <div className={cn("overflow-hidden rounded-md border border-border", className)}>
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        readOnly={readOnly}
        editable={!readOnly}
        minHeight={minHeight}
        maxHeight={maxHeight}
        basicSetup={{ foldGutter: false, highlightActiveLine: !readOnly, autocompletion: false, searchKeymap: false }}
        theme="none"
        indentWithTab
      />
    </div>
  );
}
