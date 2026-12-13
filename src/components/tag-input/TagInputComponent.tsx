import React, { useState } from 'react'
import { Select } from 'antd'

const { Option } = Select

interface TagsInputProps {
  // Controlled value (injected by antd Form.Item); falls back to internal state.
  value?: string[]
  onChange?: (tags: string[]) => void
  initialTags?: string[]
}

const TagsInput: React.FC<TagsInputProps> = ({ value, onChange, initialTags = [] }) => {
  const [internalTags, setInternalTags] = useState<string[]>(initialTags)
  const tags = value ?? internalTags

  const handleTagsChange = (selectedTags: string[]) => {
    setInternalTags(selectedTags)
    onChange?.(selectedTags)
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      e.preventDefault()
    }
  }

  return (
    <Select
      mode="tags"
      value={tags}
      showSearch={false}
      onChange={handleTagsChange}
      placeholder="Enter tags"
      maxTagTextLength={10}
      suffix={null}
      styles={{ popup: { root: { display: 'none' } } }}
      onInputKeyDown={handleInputKeyDown}
    >
      {tags.map(tag => (
        <Option key={tag} value={tag}>
          {tag}
        </Option>
      ))}
    </Select>
  )
}

export default TagsInput;
