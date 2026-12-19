type ExpressionField = { fieldId: number; title: string }

/** Editor display form: field references are shown as {Title}. */
export const toDisplayExpression = (expression: string | undefined, fields: ExpressionField[]): string =>
  (expression ?? '').replace(/#\$(\d+)\$!/g, (match, code) => {
    const field = fields.find((f) => f.fieldId === Number(code))
    return field ? `{${field.title}}` : match
  })

/** Stored form: {Title} references are converted back to #$fieldId$!. */
export const toStoredExpression = (expression: string | undefined, fields: ExpressionField[]): string =>
  (expression ?? '').replace(/\{([^}]+)\}/g, (match, title) => {
    const field = fields.find((f) => f.title === String(title).trim())
    return field ? `#$${field.fieldId}$!` : match
  })
