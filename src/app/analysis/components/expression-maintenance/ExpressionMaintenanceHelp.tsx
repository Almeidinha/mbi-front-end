import React from 'react'
import { Drawer, Typography } from 'antd'

interface IProps {
  open: boolean
  onClose: () => void
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ marginBottom: 16 }}>
    <Typography.Text strong>{title}</Typography.Text>
    <div style={{ marginTop: 4 }}>{children}</div>
  </div>
)

const ExpressionMaintenanceHelp = ({ open, onClose }: IProps) => (
  <Drawer title="How expressions work" placement="right" size={460} open={open} onClose={onClose}>
    <Typography.Paragraph type='secondary'>
      A calculated metric is not a column from the database: its value comes from an expression
      evaluated over the other fields of the analysis, cell by cell.
    </Typography.Paragraph>

    <Section title="Referencing fields">
      A field is referenced as <Typography.Text code>#$&lt;field id&gt;$!</Typography.Text> - always use the
      insert control instead of typing it, so the id matches an existing field. Referenced fields must
      belong to this analysis.
    </Section>

    <Section title="Syntax">
      Arithmetic operators <Typography.Text code>+ - * / %</Typography.Text>, parentheses and decimal
      numbers are supported. Example: <Typography.Text code>(#$2$! / #$3$!) * 100</Typography.Text>
    </Section>

    <Section title="Conditional expressions">
      Use <Typography.Text code>SE(condition; valueWhenTrue; valueWhenFalse)</Typography.Text>, e.g.{' '}
      <Typography.Text code>SE(#$2$! &gt; 1000; 1; 0)</Typography.Text>. The result is always a number, so the
      branches must be numeric expressions or field references - text constants such as{' '}
      <Typography.Text code>&quot;true&quot;</Typography.Text> are not supported.
    </Section>

    <Section title="Rules">
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li>Expressions can reference other calculated fields; they are resolved recursively.</li>
        <li>The total line uses the configured totalization: sum of the cells or the expression itself.</li>
        <li>Use Validate to check the expression before saving - it reports the referenced fields or the error.</li>
        <li>Saving re-runs the analysis, since the expression changes the generated table.</li>
      </ul>
    </Section>
  </Drawer>
)

export default ExpressionMaintenanceHelp
