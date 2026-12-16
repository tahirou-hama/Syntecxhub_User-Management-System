import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import StatCard from './StatCard';

function TestIcon({ size }) {
  return <svg data-testid="stat-icon" width={size} />;
}

describe('StatCard', () => {
  const defaultProps = {
    title: 'Total users',
    value: 1250,
    icon: TestIcon,
    description: 'All registered accounts',
    iconColor: 'bg-indigo-50 text-indigo-600',
  };

  it('should render the card title', () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText('Total users')).toBeInTheDocument();
  });

  it('should display the formatted numerical value', () => {
    render(<StatCard {...defaultProps} />);

    expect(
      screen.getByText(new Intl.NumberFormat().format(1250)),
    ).toBeInTheDocument();
  });

  it('should render the description', () => {
    render(<StatCard {...defaultProps} />);

    expect(
      screen.getByText('All registered accounts'),
    ).toBeInTheDocument();
  });

  it('should render the supplied icon', () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByTestId('stat-icon')).toBeInTheDocument();
    expect(screen.getByTestId('stat-icon')).toHaveAttribute('width', '23');
  });

  it('should correctly display a zero value', () => {
    render(<StatCard {...defaultProps} value={0} />);

    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
