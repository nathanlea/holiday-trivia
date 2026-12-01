export type MatchingSelections = Array<number | null>;

/**
 * Matching responses are stored as a JSON array with one choice index (or null) per part, e.g. "[2,0,null]".
 * Returns null when the response is malformed, out of range, or reuses a choice.
 */
export function parseMatchingResponse(response: string, partCount: number, choiceCount: number): MatchingSelections | null {
    const text = response.trim();
    if (!text) {
        return Array.from({ length: partCount }, () => null);
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch {
        return null;
    }
    if (!Array.isArray(parsed) || parsed.length !== partCount) {
        return null;
    }
    const used = new Set<number>();
    for (const entry of parsed) {
        if (entry === null) {
            continue;
        }
        if (!Number.isInteger(entry) || entry < 0 || entry >= choiceCount || used.has(entry)) {
            return null;
        }
        used.add(entry);
    }
    return parsed as MatchingSelections;
}

export function encodeMatchingResponse(selections: MatchingSelections): string {
    return selections.some((entry) => entry !== null) ? JSON.stringify(selections) : '';
}

export function gradeMatchingResponse(
    response: string,
    correctMatches: number[],
    choiceCount: number,
    assignedPoints: number,
): { status: 'correct' | 'incorrect'; awardedPoints: number; correctCount: number } {
    const selections = parseMatchingResponse(response, correctMatches.length, choiceCount);
    if (!selections) {
        throw new Error('Matching answers must pick a different choice for each part');
    }
    const correctCount = selections.filter((choice, index) => choice !== null && choice === correctMatches[index]).length;
    return {
        status: correctCount > 0 ? 'correct' : 'incorrect',
        awardedPoints: partCreditPoints(assignedPoints, correctCount, correctMatches.length),
        correctCount,
    };
}

/** Each correct part earns an equal share of the points; the total is rounded to a whole point. */
export function partCreditPoints(assignedPoints: number, correctCount: number, partCount: number): number {
    return Math.round(assignedPoints * correctCount / partCount);
}
