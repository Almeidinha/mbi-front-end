// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CustomTableHeader from '@/components/custom/custom-table-header';

describe('CustomTableHeader', () => {
  it('renders the title and children', () => {
    render(
      <CustomTableHeader title="Fields">
        <div>child content</div>
      </CustomTableHeader>
    );

    expect(screen.getByText('Fields')).toBeInTheDocument();
    expect(screen.getByText('child content')).toBeInTheDocument();
  });

  it('renders actions and invokes their onClick', () => {
    const onClick = vi.fn();
    render(
      <CustomTableHeader title="Fields" actions={[{ icon: <span>+</span>, onClick }]}>
        <div />
      </CustomTableHeader>
    );

    fireEvent.click(screen.getByText('+'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
