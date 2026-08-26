import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { PreviewScreen } from '../PreviewScreen';
import { useProjects } from '../../../projects/context/ProjectContext';

import { useEffect } from 'react';

jest.mock('../../../projects/context/ProjectContext');

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  useFocusEffect: (cb: () => void | (() => void)) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const React = require('react');
    React.useEffect(() => {
      return cb();
    }, [cb]);
  },
}));

describe('PreviewScreen', () => {
  const mockOutline = [
    { id: 'node-1', title: 'باب 1', type: 'chapter', includeInExport: true, children: [] },
  ];
  const mockDoc = {
    id: 'doc-1',
    nodeId: 'node-1',
    projectId: 'project-1',
    revision: 1,
    blocks: [
      {
        type: 'Paragraph',
        id: 'b-1',
        textRun: { text: 'یہ ایک امتحانی پیراگراف ہے جس میں اردو متن شامل ہے۔', spans: [] },
      },
    ],
  };

  const mockLoadTree = jest.fn();
  const mockLoad = jest.fn().mockResolvedValue(null);
  const mockLoadStyleSheet = jest.fn().mockResolvedValue(null);
  const mockLoadDocument = jest.fn();

  beforeEach(() => {
    mockLoadTree.mockResolvedValue([]);
    mockLoadDocument.mockResolvedValue(null);

    (useProjects as jest.Mock).mockReturnValue({
      projects: [{ id: 'project-1', title: 'امتحانی کتاب' }],
      activeProjectId: 'project-1',
      projectService: {
        outlineRepo: { loadTree: mockLoadTree },
        pageConfigRepo: { load: mockLoad },
        styleRepo: { loadStyleSheet: mockLoadStyleSheet },
        contentRepo: { loadDocument: mockLoadDocument },
      },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders sample preview when project has no authored pages yet', async () => {
    mockLoadTree.mockResolvedValue([]);
    mockLoadDocument.mockResolvedValue(null);

    const { getByText } = render(<PreviewScreen />);

    await waitFor(() => {
      expect(getByText('نمونہ صفحہ')).toBeTruthy();
      expect(getByText(/دیباچہ/i)).toBeTruthy();
      expect(getByText(/ظاہری شکل/i)).toBeTruthy();
    });
  });

  it('renders the preview controls and stats when book has pages', async () => {
    mockLoadTree.mockResolvedValue(mockOutline);
    mockLoadDocument.mockResolvedValue(mockDoc);

    const { getByText } = render(<PreviewScreen />);

    await waitFor(() => {
      expect(getByText('📖 امتحانی کتاب')).toBeTruthy();
      expect(getByText(/چوڑائی کے مطابق/i)).toBeTruthy();
      expect(getByText('اسلامی ہندسیاتی حاشیہ')).toBeTruthy();
      expect(getByText(/پی ڈی ایف تیار کریں/i)).toBeTruthy();
    });
  });

  it('toggles quality score tab', async () => {
    mockLoadTree.mockResolvedValue(mockOutline);
    mockLoadDocument.mockResolvedValue(mockDoc);

    const { getByText } = render(<PreviewScreen />);

    await waitFor(() => {
      expect(getByText(/Quality Score/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/Quality Score/i));

    await waitFor(() => {
      expect(getByText('مجموعی معیار')).toBeTruthy();
      expect(getByText(/خواندگی کا تناسب/i)).toBeTruthy();
      expect(getByText('تفصیلی طباعتی تجزیہ')).toBeTruthy();
    });
  });

  it('opens page appearance and numbering customizer modal', async () => {
    mockLoadTree.mockResolvedValue(mockOutline);
    mockLoadDocument.mockResolvedValue(mockDoc);

    const { getByText } = render(<PreviewScreen />);

    await waitFor(() => {
      expect(getByText(/ظاہری شکل/i)).toBeTruthy();
    });

    fireEvent.press(getByText(/ظاہری شکل/i));


    await waitFor(() => {
      expect(getByText('صفحہ کی ظاہری شکل اور اعداد')).toBeTruthy();
      expect(getByText('اردو اعداد')).toBeTruthy();
      expect(getByText('عربی اعداد')).toBeTruthy();
      expect(getByText('انگریزی اعداد')).toBeTruthy();
      expect(getByText('حروفِ ابجد')).toBeTruthy();
    });

    // Select Arabic numerals
    fireEvent.press(getByText('عربی اعداد'));
    expect(getByText('عربی اعداد')).toBeTruthy();

    // Switch to Paper & Border tab in modal
    fireEvent.press(getByText(/کاغذ و حاشیہ/i));
    await waitFor(() => {
      expect(getByText('کتابی چموئس / کریم')).toBeTruthy();
      expect(getByText('معیاری سفید')).toBeTruthy();
    });

    // Switch to Size & Font tab
    fireEvent.press(getByText(/سائز و خطاطی/i));
    await waitFor(() => {
      expect(getByText(/ڈیمی \(Demy 8vo\)/i)).toBeTruthy();
    });

    // Apply changes
    fireEvent.press(getByText('تبدیلیاں نافذ کریں (Apply)'));
  });

  it('toggles double-tap zoom', async () => {
    mockLoadTree.mockResolvedValue(mockOutline);
    mockLoadDocument.mockResolvedValue(mockDoc);

    const { getByText, getByTestId } = render(<PreviewScreen />);

    await waitFor(() => {
      expect(getByText('📖 امتحانی کتاب')).toBeTruthy();
    });

    const zoomIndicator = getByText(/(85|۸۵)%/);
    expect(zoomIndicator).toBeTruthy();

    const touchable = getByTestId('double-tap-zoom');
    
    // First tap
    fireEvent.press(touchable);
    
    // Second tap immediately (double tap)
    fireEvent.press(touchable);

    await waitFor(() => {
      expect(getByText(/(180|۱۸۰)%/)).toBeTruthy();
    });

    // Second double tap (zoom out)
    fireEvent.press(touchable);
    fireEvent.press(touchable);

    await waitFor(() => {
      // It will zoom out to fit scale, which might be around 85-120% depending on screen width
      // Just check it's not 180%
      expect(() => getByText(/(180|۱۸۰)%/)).toThrow();
    });
  });

  it('syncs with project pageConfigurationId', async () => {
    mockLoadTree.mockResolvedValue(mockOutline);
    mockLoadDocument.mockResolvedValue(mockDoc);
    
    (useProjects as jest.Mock).mockReturnValue({
      projects: [{ id: 'project-1', title: 'امتحانی کتاب', pageConfigurationId: 'crown-4to' }],
      activeProjectId: 'project-1',
      projectService: {
        outlineRepo: { loadTree: mockLoadTree },
        pageConfigRepo: { load: mockLoad, save: jest.fn() },
        styleRepo: { loadStyleSheet: mockLoadStyleSheet },
        contentRepo: { loadDocument: mockLoadDocument },
        projectRepo: { update: jest.fn() }
      },
    });

    const { getByText } = render(<PreviewScreen />);
    
    await waitFor(() => {
      expect(getByText('📖 امتحانی کتاب')).toBeTruthy();
    });
    
    // Check if modal has crown-4to activated initially
    fireEvent.press(getByText(/ظاہری شکل/i));
    await waitFor(() => {
      expect(getByText('صفحہ کی ظاہری شکل اور اعداد')).toBeTruthy();
    });

    fireEvent.press(getByText(/سائز و خطاطی/i));
    
    await waitFor(() => {
      expect(getByText(/کراؤن \(Crown 4to\)/i)).toBeTruthy();
    });
  });

  it('handles spread view toggle and navigation without index underflow (BUG-08)', async () => {
    // Multi-block doc to produce multiple pages
    const multiPageDoc = {
      id: 'doc-multi',
      nodeId: 'node-1',
      projectId: 'project-1',
      revision: 1,
      blocks: [
        {
          type: 'Heading',
          id: 'h-1',
          level: 1,
          textRun: { text: 'باب اول: تعارف', spans: [] },
        },
        {
          type: 'Paragraph',
          id: 'p-1',
          textRun: {
            text: 'یہ کتاب کا پہلا باب ہے۔ '.repeat(30),
            spans: [],
          },
        },
        {
          type: 'Heading',
          id: 'h-2',
          level: 1,
          textRun: { text: 'باب دوم: تفصیلات', spans: [] },
        },
        {
          type: 'Paragraph',
          id: 'p-2',
          textRun: {
            text: 'یہ کتاب کا دوسرا باب ہے۔ '.repeat(30),
            spans: [],
          },
        },
      ],
    };

    mockLoadTree.mockResolvedValue(mockOutline);
    mockLoadDocument.mockResolvedValue(multiPageDoc);

    const { getByText, getAllByText, UNSAFE_getAllByType } = render(<PreviewScreen />);

    await waitFor(() => {
      expect(getByText('📖 امتحانی کتاب')).toBeTruthy();
      expect(getByText('دو صفحاتی')).toBeTruthy();
    });

    // Toggle spread view switch
    const { Switch } = require('react-native');
    const switches = UNSAFE_getAllByType(Switch);
    // Find the spread view switch (second switch in toolbar)
    const spreadSwitch = switches[1] || switches[0];
    expect(spreadSwitch).toBeDefined();
    fireEvent(spreadSwitch!, 'valueChange', true);

    await waitFor(() => {
      expect(getAllByText(/صفحہ/).length).toBeGreaterThan(0);
    });

    // Navigate next in spread view
    const nextButton = getByText('اگلا');
    fireEvent.press(nextButton);

    // Navigate previous in spread view without crashing or underflow
    const prevButton = getByText('پچھلا');
    fireEvent.press(prevButton);
    fireEvent.press(prevButton); // Double press to test underflow boundary

    await waitFor(() => {
      expect(getAllByText(/صفحہ/).length).toBeGreaterThan(0);
    });
  });
});
