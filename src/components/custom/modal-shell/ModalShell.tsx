import React, { ReactNode } from 'react'
import './modal-shell.css'

interface IProps {
  title?: ReactNode
  extra?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/**
 * Plain content shell for modals: title (with optional extra actions), body and
 * footer, without the nested card frames.
 */
const ModalShell = ({ title, extra, footer, children }: IProps) => (
  <div className='modal-shell'>
    {(title || extra) && <div className='modal-shell-header'>
      <div className='modal-shell-title'>{title}</div>
      {extra && <div className='modal-shell-extra'>{extra}</div>}
    </div>}
    <div className='modal-shell-body'>{children}</div>
    {footer && <div className='modal-shell-footer'>{footer}</div>}
  </div>
)

export default ModalShell
