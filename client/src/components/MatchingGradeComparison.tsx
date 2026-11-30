import type { RoundQuestionView } from '@shared/types';
import { gradeMatchingResponse, parseMatchingResponse } from '@shared/matchingScoring';

interface MatchingGradeComparisonProps {
    question: RoundQuestionView;
    response: string;
    assignedPoints: number;
    awardedPoints: number;
    status: 'pending' | 'correct' | 'incorrect';
}

const points = (value: number) => `${value > 0 ? '+' : ''}${value} pts`;

function MatchingGradeComparison(props: MatchingGradeComparisonProps): JSX.Element {
    const { question, response, assignedPoints, awardedPoints, status } = props;
    const parts = question.parts ?? [];
    const choices = question.choices ?? [];
    const correctMatches = question.correctMatches ?? [];
    const selections = parseMatchingResponse(response, parts.length, choices.length);
    if (!selections || correctMatches.length !== parts.length) {
        return <p className="error">This matching response could not be read. Review and grade it manually.</p>;
    }
    const suggested = gradeMatchingResponse(response, correctMatches, choices.length, assignedPoints);
    const overridden = status !== 'pending' &&
        (awardedPoints !== suggested.awardedPoints || status !== suggested.status);

    return (
        <div className="numeric-grade-comparison matching-grade-comparison">
            <strong>{suggested.correctCount} of {parts.length} matched correctly</strong>
            <ul>
                {parts.map((part, index) => {
                    const pick = selections[index];
                    const isCorrect = pick !== null && pick === correctMatches[index];
                    return (
                        <li key={index} className={isCorrect ? 'matching-part--correct' : 'matching-part--incorrect'}>
                            {isCorrect ? '✓' : '✗'} {part}: {pick === null ? 'No answer' : choices[pick]}
                            {!isCorrect && <> (correct: {choices[correctMatches[index]]})</>}
                        </li>
                    );
                })}
            </ul>
            <p>Automatic score: {points(suggested.awardedPoints)} · Saved score: {status === 'pending' ? 'Not graded' : points(awardedPoints)}</p>
            {overridden && <p className="numeric-grade-override">Host override applied.</p>}
            <small>Host grading controls can override the automatic score.</small>
        </div>
    );
}

export default MatchingGradeComparison;
