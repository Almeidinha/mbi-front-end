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

const ColorAlertsHelp = ({ open, onClose }: IProps) => (
  <Drawer title="How color alerts work" placement="right" size={460} open={open} onClose={onClose}>
    <Typography.Paragraph type='secondary'>
      Color alerts highlight a cell or a whole row when a condition matches a rendered value.
      They are stored per analysis and evaluated every time the table is generated.
    </Typography.Paragraph>

    <Section title="Field">
      The column the alert is bound to. Dimensions are compared as text or dates, metrics as numbers.
    </Section>

    <Section title="Function">
      Binds the alert to a specific rendered column: the metric value, a total, AV % participation,
      AH % evolution, accumulated values, and so on. The matching column must exist in the table -
      for example &quot;Vertical analysis (%)&quot; only fires when the field has vertical analysis enabled.
      Functions do not apply to dimensions.
    </Section>

    <Section title="Operator">
      Numbers support =, &gt;, &gt;=, &lt;, &lt;=, &lt;&gt; and between (inclusive).
      Text supports =, &lt;&gt;, like (contains), notlike and like% (starts with).
      Dates support the numeric operators plus between.
    </Section>

    <Section title="Values">
      Numbers are compared rounded to the field&apos;s decimal positions. Dates use the analysis date format.
    </Section>

    <Section title="Apply to">
      <strong>Cell</strong> paints only the matched cell. <strong>Whole row</strong> paints every cell of the row.
    </Section>

    <Section title="Compare to another field">
      Compares the metric against another visible field instead of a fixed value.
      With <strong>Value</strong>, the difference must satisfy the operator against the threshold.
      With <strong>Percent</strong>, the threshold is a percentage of the other field.
    </Section>

    <Section title="Dimensions">
      Dimension alerts only apply to multidimensional analyses. Functions are ignored for dimensions.
    </Section>

    <Section title="Priority">
      Alerts are evaluated in sequence order and the last match wins.
      A cell-level alert overrides a row-level one on that cell.
    </Section>

    <Section title="Style">
      Text color, background, font size, bold and italic. The style replaces the default table style
      for the matched cells.
    </Section>

    <Section title="Examples">
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li>SalesAmount &gt; 1.000.000 &rarr; red cell</li>
        <li>AV % participation &gt; 10 &rarr; whole row highlighted</li>
        <li>SalesAmount compared to SalesGoal, percent 90 &rarr; alerts when the goal is nearly reached</li>
      </ul>
    </Section>
  </Drawer>
)

export default ColorAlertsHelp
