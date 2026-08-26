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
      {
        type: 'TextRun',
        x: 50 as Points,
        y: 50 as Points,
        text: 'Test text',
        fontFamily: 'Noto Nastaliq Urdu',
        fontSize: 16 as Points,
        direction: 'rtl',
      },
      {
        type: 'PageNumber',
        x: 200 as Points,
        y: 580 as Points,
        number: 123,
        fontFamily: 'Noto Nastaliq Urdu',
        fontSize: 12 as Points,
      },
    ],
  };

  it('renders text and Urdu page number by default', () => {
    const { getByText } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        pageNumberStyle="urdu"
        pageNumberDecoration="none"
      />,
    );

    expect(getByText('Test text')).toBeTruthy();
    expect(getByText('۱۲۳')).toBeTruthy();
  });

  it('renders Arabic and Western page numbers when configured', () => {
    const { getByText: getArabic } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        pageNumberStyle="arabic"
        pageNumberDecoration="none"
      />,
    );
    expect(getArabic('١٢٣')).toBeTruthy();

    const { getByText: getWestern } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        pageNumberStyle="western"
        pageNumberDecoration="none"
      />,
    );
    expect(getWestern('123')).toBeTruthy();
  });

  it('renders decorated page numbers with parentheses and dashes', () => {
    const { getByText: getParen } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        pageNumberStyle="urdu"
        pageNumberDecoration="parentheses"
      />,
    );
    expect(getParen('(۱۲۳)')).toBeTruthy();

    const { getByText: getDashes } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        pageNumberStyle="urdu"
        pageNumberDecoration="dashes"
      />,
    );
    expect(getDashes('— ۱۲۳ —')).toBeTruthy();
  });

  it('renders with paper themes and borders cleanly', () => {
    const { toJSON } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        borderStyle="islamic-arabesque"
        paperTheme="ivory"
        borderColor="#B8860B"
      />,
    );
    expect(toJSON()).toBeTruthy();
  });

  it('renders dual-color Harakat for Arabic/Urdu diacritics', () => {
    const harakatPage: PageScene = {
      ...mockPage,
      elements: [
        {
          type: 'TextRun',
          x: 50 as Points,
          y: 50 as Points,
          text: 'الْجَوَابُ حَامِدًا',
          fontFamily: 'Noto Nastaliq Urdu',
          fontSize: 16 as Points,
          direction: 'rtl',
        },
      ],
    };

    const { toJSON } = render(
      <PageRenderer
        page={harakatPage}
        scale={1}
        enableDiacriticColor={true}
        diacriticColor="#DC2626"
      />,
    );
    expect(toJSON()).toBeTruthy();
  });

  it('applies scale to dimensions and font sizes', () => {
    const { getByText, UNSAFE_getByType } = render(
      <PageRenderer
        page={mockPage}
        scale={2.0} // Scale is 2.0
      />,
    );

    const textElement = getByText('Test text');
    expect(textElement.props.style.fontSize).toBe(32); // 16 * 2
    expect(textElement.props.style.left).toBe(100); // 50 * 2
  });

  it('renders guide boxes when showGuides is true', () => {
    const { root } = render(
      <PageRenderer
        page={mockPage}
        scale={1}
        showGuides={true}
      />,
    );
    // Find views by checking their styles to match our guide colors
    const dashedViews = root.findAll(node => {
      if (!node.props || !node.props.style) return false;
      const styles = Array.isArray(node.props.style) ? node.props.style.flat() : [node.props.style];
      return styles.some(s => s && s.borderStyle === 'dashed');
    });

    expect(dashedViews.length).toBeGreaterThanOrEqual(3); // trimBox, contentArea, bleedBox
  });

  describe('PageBorderRenderer reverse vector calculation (BUG-14)', () => {
    it('handles reverse vector lines (x2 < x1, y2 < y1) without collapsing dimensions', () => {
      const pageBordersModule = require('../../../../domain/pagination/page-borders');
      jest.spyOn(pageBordersModule, 'generateBorderVectors').mockReturnValueOnce({
        lines: [
          // Horizontal line drawn right-to-left: x1=300, x2=50, y1=100, y2=100
          { x1: 300, y1: 100, x2: 50, y2: 100, width: 2, color: '#111' },
          // Vertical line drawn bottom-to-top: x1=50, y1=500, x2=50, y2=100
          { x1: 50, y1: 500, x2: 50, y2: 100, width: 2, color: '#111' },
        ],
        shapes: [],
      });

      const { root } = render(
        <PageRenderer
          page={mockPage}
          scale={1}
          borderStyle="classic-double-rule"
        />,
      );

      const views = root.findAll(
        (node) =>
          node.props &&
          node.props.style &&
          node.props.style.position === 'absolute',
      );

      // Horizontal reverse line: left = 50, width = 250, height = 2
      const hLine = views.find(
        (v) => v.props.style.left === 50 && v.props.style.top === 100 && v.props.style.height === 2,
      );
      expect(hLine).toBeDefined();
      expect(hLine?.props.style.width).toBe(250); // Math.abs(50 - 300) = 250

      // Vertical reverse line: left = 50, top = 100, width = 2, height = 400
      const vLine = views.find(
        (v) =>
          v.props.style.left === 50 &&
          v.props.style.top === 100 &&
          v.props.style.height === 400,
      );
      expect(vLine).toBeDefined();
      expect(vLine?.props.style.width).toBe(2);
      expect(vLine?.props.style.height).toBe(400); // Math.abs(100 - 500) = 400

      jest.restoreAllMocks();
    });
  });
});
