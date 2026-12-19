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

const PartialTotalizationsHelp = ({ open, onClose }: IProps) => (
  <Drawer title="How partial totalization works" placement="right" size={460} open={open} onClose={onClose}>
    <Typography.Paragraph type='secondary'>
      Partial totalization adds subtotal lines to the table whenever a configured dimension changes value,
      so each group (category, state, month...) shows its own total.
    </Typography.Paragraph>

    <Section title="Dimensions">
      Mark the dimension levels that should produce a subtotal. A subtotal is printed after each group of
      rows that share that dimension value.
    </Section>

    <Section title="Metrics">
      Choose which metrics appear in the subtotal lines: <strong>Totalize</strong> includes the metric sum,
      <strong> Average</strong> includes its average, and expression metrics can instead be evaluated as an
      expression (<strong>Apply expression</strong>) or only on the grand total (<strong>Apply on total</strong>).
    </Section>

    <Section title="Rules">
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li>A dimension is only totalized when at least one metric is configured for partial totalization.</li>
        <li>Only visible fields participate; hidden fields are skipped.</li>
        <li>When a metric is evaluated as an expression, its sum option is replaced by the expression.</li>
        <li>Subtotals are recalculated on every table execution - the analysis is re-run after saving.</li>
      </ul>
    </Section>

    <Section title="Example">
      Sales by Category &gt; Subcategory: totalize the Category dimension and the SalesAmount metric to get
      a subtotal line after each category group.
    </Section>
  </Drawer>
)

export default PartialTotalizationsHelp
