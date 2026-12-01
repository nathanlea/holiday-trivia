import { partCreditPoints } from './matchingScoring';

export type PartStatus = 'pending' | 'correct' | 'incorrect';

/**
 * Multipart responses are stored as a JSON array with one free-text answer per part, e.g. '["Rudolph","",""]'.
 * Returns null when the response is malformed.
 */
export function parseMultipartResponse(response: string, partCount: number): string[] | null {
    const text = response.trim();
    if (!text) {
        return Array.from({ length: partCount }, () => '');
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch {
        return null;
    }
    if (!Array.isArray(parsed) || parsed.length !== partCount || !parsed.every((entry) => typeof entry === 'string')) {
        return null;
    }
    return parsed as string[];
}

export function encodeMultipartResponse(answers: string[]): string {
    return answers.some((entry) => entry.trim()) ? JSON.stringify(answers.map((entry) => entry.trim())) : '';
}

/** Blank parts are automatically incorrect; answered parts wait for the grader. */
export function initialPartStatuses(answers: string[]): PartStatus[] {
    return answers.map((entry) => (entry.trim() ? 'pending' : 'incorrect'));
}

export function gradeMultipartParts(
    partStatuses: PartStatus[],
    assignedPoints: number,
): { status: PartStatus; awardedPoints: number; correctCount: number } {
    const correctCount = partStatuses.filter((entry) => entry === 'correct').length;
    const status: PartStatus = partStatuses.includes('pending')
        ? 'pending'
        : correctCount > 0 ? 'correct' : 'incorrect';
    return { status, awardedPoints: partCreditPoints(assignedPoints, correctCount, partStatuses.length), correctCount };
}
