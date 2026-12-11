/**
 * État Lexical minimal (compatible Payload / richtext-lexical) pour stubs d’import.
 */
import type { Page } from '@/payload-types'

type RichStub = NonNullable<Page['content']>

export function lexicalParagraph(text: string): RichStub {
  return lexicalParagraphs([text])
}

/**
 * Construit un état Lexical minimal à partir de plusieurs paragraphes.
 * Utile pour les templates pré-remplis (événements, actualités…).
 */
export function lexicalParagraphs(texts: string[]): RichStub {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: texts.map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            version: 1,
          },
        ],
      })),
    },
  } as RichStub
}
