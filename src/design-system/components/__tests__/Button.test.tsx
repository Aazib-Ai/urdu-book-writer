import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../Button';

describe('Button', () => {
  it('renders correctly with label', () => {
    const { getByText, getByRole } = render(<Button label="Click Me" onPress={() => {}} />);
    expect(getByText('Click Me')).toBeTruthy();
    expect(getByRole('button')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPressMock = jest.fn();
    const { getByRole } = render(<Button label="Click Me" onPress={onPressMock} />);

    fireEvent.press(getByRole('button'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('is disabled when loading', () => {
    const onPressMock = jest.fn();
    const { getByRole } = render(<Button label="Click Me" onPress={onPressMock} loading={true} />);

    fireEvent.press(getByRole('button'));
    expect(onPressMock).not.toHaveBeenCalled();
    const button = getByRole('button');
    expect(button.props.accessibilityState.busy).toBe(true);
  });
});
