'use client'

import { Alert, Button, Form, Input, Typography } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import './login.css'

type LoginValues = {
  email: string
  password: string
}

const LoginForm = () => {

  const pathname = usePathname()
  const [form] = Form.useForm<LoginValues>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()

  const handleSubmit = async (values: LoginValues) => {
    setLoading(true)
    setError(undefined)
    try {
      const result = await signIn('credentials', {
        username: values.email,
        password: values.password,
        redirect: false,
      })
      if (result?.error) {
        setError('Invalid email or password.')
        return
      }
      // Full reload so the server layout sees the new session.
      window.location.assign(pathname || '/')
    } finally {
      setLoading(false)
    }
  }

  return <div className='login-page'>
    <div className='login-card'>
      <div className='login-brand'>
        <Image src='/logo.svg' alt='MBI' width={56} height={56} priority />
        <Typography.Title level={2} style={{ margin: 0 }}>MBI</Typography.Title>
        <Typography.Text type='secondary'>Business Intelligence</Typography.Text>
      </div>

      {error && <Alert
        type='error'
        showIcon
        title={error}
        style={{ marginBottom: 16 }}
      />}

      <Form
        form={form}
        layout='vertical'
        onFinish={handleSubmit}
        requiredMark={false}
        size='large'
      >
        <Form.Item
          label='Email'
          name='email'
          rules={[
            { required: true, message: 'Enter your email' },
            { type: 'email', message: 'Enter a valid email' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder='you@company.com' autoComplete='username' />
        </Form.Item>
        <Form.Item
          label='Password'
          name='password'
          rules={[{ required: true, message: 'Enter your password' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder='Your password' autoComplete='current-password' />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0 }}>
          <Button type='primary' htmlType='submit' block loading={loading}>
            Sign in
          </Button>
        </Form.Item>
      </Form>
    </div>
    <Typography.Text type='secondary' className='login-footer'>
      MBI · Business Intelligence Platform
    </Typography.Text>
  </div>
}

export default LoginForm
