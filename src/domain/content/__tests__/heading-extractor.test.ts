import {
  extractHeadingsFromDocument,
  extractHeadingsFromText,
  parseHeadingFromLine,
} from '../heading-extractor';
import { ContentDocument } from '../index';
import { NodeId, RevisionNumber, BlockId } from '../../ids';

describe('heading-extractor', () => {
  describe('parseHeadingFromLine', () => {
    it('parses markdown heading levels #, ##, ###', () => {
      expect(parseHeadingFromLine('# دیوانِ غالب')).toEqual({
        level: 1,
        text: 'دیوانِ غالب',
      });
      expect(parseHeadingFromLine('## مقدمہ')).toEqual({
        level: 2,
        text: 'مقدمہ',
      });
      expect(parseHeadingFromLine('### تشریح شعر')).toEqual({
        level: 3,
        text: 'تشریح شعر',
      });
    });

    it('parses Urdu/Arabic heading prefixes', () => {
      expect(parseHeadingFromLine('عنوان اول: توحید و رسالت')).toEqual({
        level: 1,
        text: 'توحید و رسالت',
      });
      expect(parseHeadingFromLine('عنوان ۲: فضائلِ علم')).toEqual({
        level: 2,
        text: 'فضائلِ علم',
      });
      expect(parseHeadingFromLine('عنوان سوم: احکام و مسائل')).toEqual({
        level: 3,
        text: 'احکام و مسائل',
      });
      expect(parseHeadingFromLine('فصل: نماز کے ارکان')).toEqual({
        level: 1,
        text: 'نماز کے ارکان',
      });
      expect(parseHeadingFromLine('باب: کتاب الصوم')).toEqual({
        level: 1,
        text: 'کتاب الصوم',
      });
    });

    it('returns null for standard paragraph text', () => {
      expect(parseHeadingFromLine('یہ ایک عام عبارت ہے جس میں کوئی عنوان نہیں ہے۔')).toBeNull();
      expect(parseHeadingFromLine('')).toBeNull();
      expect(parseHeadingFromLine('   ')).toBeNull();
    });
  });

  describe('extractHeadingsFromDocument', () => {
    it('extracts headings with blockId, level, text, and character offsets', () => {
      const doc: ContentDocument = {
        id: 'doc-1',
        nodeId: 'node-1' as NodeId,
        revision: 1 as RevisionNumber,
        blocks: [
          {
            type: 'Heading',
            id: 'b1' as BlockId,
            level: 1,
            textRun: { text: 'باب اول: آغاز سفر', spans: [] },
          },
          {
            type: 'Paragraph',
            id: 'b2' as BlockId,
            textRun: { text: 'یہ کہانی کا آغاز ہے۔', spans: [] },
          },
          {
            type: 'Paragraph',
            id: 'b3' as BlockId,
            paragraphStyleId: 'subtitle',
            textRun: { text: 'فصلِ دوم: وادیِ سرسبز', spans: [] },
          },
          {
            type: 'Paragraph',
            id: 'b4' as BlockId,
            paragraphStyleId: 'heading',
            textRun: { text: 'حصہ ۳: نتیجہ و خلاصہ', spans: [] },
          },
        ],
      };

      const headings = extractHeadingsFromDocument(doc);
      expect(headings).toHaveLength(3);

      expect(headings[0]).toMatchObject({
        blockId: 'b1',
        level: 1,
        text: 'باب اول: آغاز سفر',
      });
      expect(headings[1]).toMatchObject({
        blockId: 'b3',
        level: 2,
        text: 'فصلِ دوم: وادیِ سرسبز',
      });
      expect(headings[2]).toMatchObject({
        blockId: 'b4',
        level: 3,
        text: 'حصہ ۳: نتیجہ و خلاصہ',
      });
    });

    it('handles empty document gracefully', () => {
      const doc: ContentDocument = {
        id: 'doc-empty',
        nodeId: 'node-1' as NodeId,
        revision: 1 as RevisionNumber,
        blocks: [],
      };
      expect(extractHeadingsFromDocument(doc)).toEqual([]);
    });

    it('extracts inline markdown headings inside untagged Paragraph blocks', () => {
      const doc: ContentDocument = {
        id: 'doc-inline',
        nodeId: 'node-1' as NodeId,
        revision: 1 as RevisionNumber,
        blocks: [
          {
            type: 'Paragraph',
            id: 'b1' as BlockId,
            textRun: { text: '# کلامِ غالب', spans: [] },
          },
          {
            type: 'Paragraph',
            id: 'b2' as BlockId,
            textRun: { text: 'عام متن', spans: [] },
          },
          {
            type: 'Paragraph',
            id: 'b3' as BlockId,
            textRun: { text: '## شرحِ مطلع', spans: [] },
          },
        ],
      };

      const headings = extractHeadingsFromDocument(doc);
      expect(headings).toHaveLength(2);
      expect(headings[0]?.text).toBe('کلامِ غالب');
      expect(headings[0]?.level).toBe(1);
      expect(headings[1]?.text).toBe('شرحِ مطلع');
      expect(headings[1]?.level).toBe(2);
    });
  });

  describe('extractHeadingsFromText', () => {
    it('extracts headings from multiline string', () => {
      const text = '# کتاب اول\nیہ پہلی سطر ہے۔\n## فصل اول\nیہ دوسری سطر ہے۔\n### ذیلی نکتہ';
      const headings = extractHeadingsFromText(text);
      expect(headings).toHaveLength(3);
      expect(headings[0]?.text).toBe('کتاب اول');
      expect(headings[1]?.text).toBe('فصل اول');
      expect(headings[2]?.text).toBe('ذیلی نکتہ');
    });
  });
});
