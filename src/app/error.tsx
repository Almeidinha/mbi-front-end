"use client"

import React, { useEffect } from 'react';
import { Button, Result } from 'antd';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to an error reporting service in the future
    console.error(error);
  }, [error]);

  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle={error.message || 'An unexpected error occurred while rendering this page.'}
      extra={[
        <Button key="retry" type="primary" onClick={() => reset()}>
          Try again
        </Button>,
        <Button key="home" href="/">
          Return Home
        </Button>,
      ]}
    />
  );
}
