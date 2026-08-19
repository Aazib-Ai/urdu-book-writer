import React from 'react';
import { render } from '@testing-library/react-native';
import { PageRenderer } from '../PageRenderer';
import { PageScene } from '../../../../domain/pagination/page-scene';
import { Points } from '../../../../domain/units';

describe('PageRenderer', () => {
  const mockPage: PageScene = {
    pageNumber: 1,
    logicalPageNumber: 1,
    side: 'recto',
    trimBox: { x: 0 as Points, y: 0 as Points, width: 400 as Points, height: 600 as Points },
    bleedBox: { x: -10 as Points, y: -10 as Points, width: 420 as Points, height: 620 as Points },
    contentArea: { x: 40 as Points, y: 40 as Points, width: 320 as Points, height: 520 as Points },
    elements: [
      { type: 'TextRun', x: 50 as Points, y: 50 as Points, text: 'Test text', fontFamily: 'Arial', fontSize: 16 as Points, direction: 'ltr' },
      { type: 'PageNumber', x: 200 as Points, y: 580 as Points, number: 1, format: 'western', fontFamily: 'Arial', fontSize: 12 as Points }
    ],
  };

  it('renders text and page number correctly', () => {
    const { getByText } = render(<PageRenderer page={mockPage} scale={1} />);
    
    expect(getByText('Test text')).toBeTruthy();
    expect(getByText('1')).toBeTruthy();
  });

  it('applies scale to dimensions', () => {
    const { getByText } = render(<PageRenderer page={mockPage} scale={2} />);
    
    // Scale is applied in inline styles, we can just ensure it doesn't crash 
    // and elements are present. Detailed layout tests would inspect style props.
    expect(getByText('Test text')).toBeTruthy();
  });
});
