import React, { useState } from 'react'
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field';
import { Button, Space, Table, Typography } from 'antd'
import { ColumnsType } from 'antd/es/table';
import ReactDragListView from 'react-drag-listview';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import CustomTableHeader from '@/components/custom/custom-table-header';
import { CubeStackIcon, SetSquareIcon } from '@/lib/icons/customIcons';
import { FieldTypes } from '@/lib/types/Filter';
import { is, isDefined } from '@/lib/helpers/safe-navigation';
import { mapOrder } from '@/lib/helpers/arrays';
import { MenuOutlined } from '@ant-design/icons';
import { useFieldsMutation } from '@/hooks/controllers/fields';
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters';
import ModalShell from '@/components/custom/modal-shell/ModalShell';
import './view-sequence.css';

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  showHeader: false as const,
  pagination: false as const,
};

const ICON_COLOR = '#1677ff'

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const sourceColumns: ColumnsType<FieldView> = [
  {
    key: "operate",
    width: 15,
    render: () =>
    <MenuOutlined className="drag-handle"/>
  },
  {
    title: 'Fields',
    key: 'name',
    dataIndex: 'name',
    render: (text, record) => record.fieldType === FieldTypes.DIMENSION 
    ? <Space orientation='horizontal' size={6}>
        <CubeStackIcon style={{color: ICON_COLOR}}/><Typography.Text>{text}</Typography.Text>
      </Space> 
    : <Space orientation='horizontal' size={6}>
        <SetSquareIcon style={{color: ICON_COLOR}}/><Typography.Text>{text}</Typography.Text>
      </Space>
  },
]

const ViewSequence = (props: IProps) => {

  const {
    editFields,
    isEditingFields,
  } = useFieldsMutation()

  const {
    indicator,
  } = useAnalysisIndicator()

  const [fields, setFields] = useState<FieldView[]>([])

  const [syncedIndicator, setSyncedIndicator] = useState<typeof indicator>(undefined)
  if (indicator !== syncedIndicator) {
    setSyncedIndicator(indicator)
    if (isDefined(indicator)) {
      const next = cloneFieldsAsViews(indicator.fields)
      next.sort((a, b) => a.visualizationSequence - b.visualizationSequence)
      if (is(indicator.multidimensional)) {
        setFields([
          ...next.filter((field) => field.fieldType === FieldTypes.DIMENSION),
          ...next.filter((field) => field.fieldType === FieldTypes.METRIC)
        ])
      } else {
        setFields(next)
      }
    }
  }

  // Only visible fields are listed (and draggable), so indexes always match.
  const visibleFields = fields.filter((field) => field.defaultField === 'S')

  const handleOk = () => {
    let sequence = 0
    const renumbered = fields.map((field) => field.defaultField === 'S'
      ? { ...field, visualizationSequence: ++sequence }
      : field)
    editFields({
      fields: renumbered.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }

  const dragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
      const data = visibleFields.map((field) => ({...field}));
      const item = data.splice(fromIndex, 1)[0];
      data.splice(toIndex, 0, item);
      const ordered = mapOrder(fields, data.map((d) => d.fieldId), "fieldId")
      
      if (is(indicator?.multidimensional)) {
        // Dimensions must stay before metrics in the cube hierarchy.
        const dimensions = ordered.filter(field => field.fieldType === FieldTypes.DIMENSION)
        const metrics = ordered.filter(field => field.fieldType === FieldTypes.METRIC)
        setFields([...dimensions, ...metrics])
      } else {
        setFields([...ordered])
      }
      
    },
    handleSelector: "svg",
  };

  return <ModalShell
    title='View order'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={handleOk} type='primary' loading={isEditingFields}>Ok</Button>
    </Space>}
  >
    <CustomTableHeader title='Available Fields'>
      <ReactDragListView {...dragProps}>
        <Table
          {...tableProps}
          rootClassName='view-sequence-table'
          columns={sourceColumns}
          dataSource={visibleFields.map(field => ({...field, key: field.fieldId}))}
          locale={{ emptyText: 'No visible fields' }}
        />
      </ReactDragListView>
    </CustomTableHeader>
  </ModalShell>
}

export default ViewSequence
