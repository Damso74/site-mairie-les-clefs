import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** Racine du repo (depuis scripts/lib/) */
export const REPO_ROOT = path.resolve(__dirname, '../..')

export const LEGACY_DIR = path.join(REPO_ROOT, 'legacy', 'outputs')

export const MATRIX_CSV = path.join(LEGACY_DIR, 'migration_matrix.csv')

export const NEWS_DUP_CSV = path.join(LEGACY_DIR, 'news_duplicates.csv')

export const PDF_CSV = path.join(LEGACY_DIR, 'pdf_urls.csv')
