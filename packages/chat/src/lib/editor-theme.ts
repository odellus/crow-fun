import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

/**
 * The editor canvas theme, on the same contract as the markdown fences
 * (lib/syntax-highlighter.tsx): token colours are the active theme's
 * `--code-*` variables and chrome is the shadcn semantic tokens, both
 * resolved at paint time — so the theme dropdown recolours the editor
 * without reconfiguring CodeMirror. Only the dark flag (which picks CM's
 * base light/dark defaults for anything left unstyled) needs the scheme.
 */

const codeHighlightStyle = HighlightStyle.define([
  { tag: t.comment, color: "var(--code-comment)", fontStyle: "italic" },
  { tag: t.meta, color: "var(--code-comment)" },
  { tag: t.punctuation, color: "var(--code-punctuation)" },
  { tag: t.separator, color: "var(--code-punctuation)" },
  { tag: t.bracket, color: "var(--code-punctuation)" },
  { tag: t.propertyName, color: "var(--code-property)" },
  { tag: t.function(t.variableName), color: "var(--code-function)" },
  { tag: t.function(t.propertyName), color: "var(--code-function)" },
  { tag: t.definition(t.variableName), color: "var(--code-function)" },
  { tag: t.className, color: "var(--code-type)" },
  { tag: t.typeName, color: "var(--code-type)" },
  { tag: t.tagName, color: "var(--code-type)" },
  { tag: t.namespace, color: "var(--code-type)" },
  { tag: t.string, color: "var(--code-string)" },
  { tag: t.special(t.string), color: "var(--code-string)" },
  { tag: t.attributeValue, color: "var(--code-string)" },
  { tag: t.regexp, color: "var(--code-string)" },
  { tag: t.number, color: "var(--code-number)" },
  { tag: t.bool, color: "var(--code-number)" },
  { tag: t.null, color: "var(--code-number)" },
  { tag: t.atom, color: "var(--code-number)" },
  { tag: t.constant(t.variableName), color: "var(--code-number)" },
  { tag: t.operator, color: "var(--code-operator)" },
  { tag: t.derefOperator, color: "var(--code-operator)" },
  { tag: t.url, color: "var(--code-operator)" },
  { tag: t.escape, color: "var(--code-operator)" },
  { tag: t.keyword, color: "var(--code-keyword)" },
  { tag: t.controlKeyword, color: "var(--code-keyword)" },
  { tag: t.moduleKeyword, color: "var(--code-keyword)" },
  { tag: t.definitionKeyword, color: "var(--code-keyword)" },
  { tag: t.operatorKeyword, color: "var(--code-keyword)" },
  { tag: t.attributeName, color: "var(--code-attr)" },
  { tag: t.labelName, color: "var(--code-attr)" },
  { tag: t.inserted, color: "var(--code-inserted)" },
  { tag: t.deleted, color: "var(--code-deleted)" },
  { tag: t.invalid, color: "var(--code-deleted)" },
  { tag: t.heading, color: "var(--code-keyword)", fontWeight: "bold" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strong, fontWeight: "bold" },
  { tag: t.link, color: "var(--code-operator)", textDecoration: "underline" },
  { tag: t.strikethrough, textDecoration: "line-through" },
]);

export { codeHighlightStyle };
export const codeHighlight = syntaxHighlighting(codeHighlightStyle);

/** Editor chrome from the app's semantic tokens; `dark` follows the scheme
 *  so CM's own base theme defaults match the resolved light/dark flavour. */
export function editorChrome(dark: boolean) {
  return EditorView.theme(
    {
      "&": { backgroundColor: "var(--background)", color: "var(--foreground)", height: "100%" },
      ".cm-scroller": { fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "13px" },
      ".cm-content": { caretColor: "var(--foreground)" },
      ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--foreground)" },
      "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
        { backgroundColor: "color-mix(in oklab, var(--primary) 20%, transparent)" },
      ".cm-activeLine": { backgroundColor: "color-mix(in oklab, var(--foreground) 4%, transparent)" },
      ".cm-gutters": { backgroundColor: "var(--background)", color: "var(--muted-foreground)", borderRight: "1px solid var(--border)" },
      ".cm-activeLineGutter": { backgroundColor: "color-mix(in oklab, var(--foreground) 6%, transparent)", color: "var(--foreground)" },
      ".cm-foldPlaceholder": { backgroundColor: "var(--muted)", color: "var(--muted-foreground)", border: "none" },
      ".cm-tooltip": { backgroundColor: "var(--popover)", color: "var(--popover-foreground)", border: "1px solid var(--border)" },
      ".cm-panels": { backgroundColor: "var(--muted)", color: "var(--foreground)" },
      ".cm-searchMatch": { backgroundColor: "color-mix(in oklab, var(--primary) 30%, transparent)" },
      ".cm-searchMatch.cm-searchMatch-selected": { backgroundColor: "color-mix(in oklab, var(--primary) 50%, transparent)" },
      "&.cm-focused .cm-matchingBracket": { backgroundColor: "color-mix(in oklab, var(--primary) 20%, transparent)", outline: "1px solid var(--primary)" },
      "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "color-mix(in oklab, var(--destructive) 25%, transparent)" },
      "&.cm-focused": { outline: "none" },
    },
    { dark },
  );
}
