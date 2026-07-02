import { gelfTruncateFieldOverLimit } from './gelf-truncate-field-over-limit';

describe('gelfTruncateFieldOverLimit', () => {
    it('should pass data as it is', () => {
        expect(gelfTruncateFieldOverLimit('test string', 1000)).toBe('test string');
        expect(gelfTruncateFieldOverLimit({ test: 'test string' }, 1000)).toEqual({ test: 'test string' });
        expect(gelfTruncateFieldOverLimit({ test: 'x'.repeat(500) }, 1000)).toEqual({ test: 'x'.repeat(500) });
    });

    it('should truncate long data', () => {
        expect(gelfTruncateFieldOverLimit('x'.repeat(150), 100))
            .toBe('xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...truncated. Length was 150 ...');

        expect(
            gelfTruncateFieldOverLimit({
                test1: 'test string test string test string',
                test2: 'test string test string test string test string test string test string',
            }, 100)
        )
            .toBe('{"test1":"test string test string test string","test2":"test string ...truncated. Length was 129 ...');

        expect(gelfTruncateFieldOverLimit({ test: 'x'.repeat(150) }, 100))
            .toBe(`{"test":"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...truncated. Length was 161 ...`);
    });
});
