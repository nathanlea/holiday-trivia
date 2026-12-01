import type { RoundQuestionView, SubmissionAnswerView } from '@shared/types';
import { gradeMultipartParts, initialPartStatuses, parseMultipartResponse, type PartStatus } from '@shared/multipartScoring';

interface MultipartGradePanelProps {
    question: RoundQuestionView;
    answer: SubmissionAnswerView;
    assignedPoints: number;
    disabled: boolean;
    onGradeParts: (partStatuses: PartStatus[]) => void;
}

export function currentPartStatuses(question: RoundQuestionView, answer: SubmissionAnswerView): PartStatus[] {
    const partCount = question.parts?.length ?? 0;
    if (answer.partStatuses?.length === partCount) {
        return answer.partStatuses;
    }
    return initialPartStatuses(parseMultipartResponse(answer.response, partCount) ?? Array(partCount).fill(''));
}

function MultipartGradePanel({ question, answer, assignedPoints, disabled, onGradeParts }: MultipartGradePanelProps): JSX.Element {
    const parts = question.parts ?? [];
    const responses = parseMultipartResponse(answer.response, parts.length);
    if (!responses) {
        return <p className="error">This multipart response could not be read. Review and grade it manually.</p>;
    }
    const statuses = currentPartStatuses(question, answer);
    const { correctCount } = gradeMultipartParts(statuses, assignedPoints);
    const setPart = (index: number, status: PartStatus) =>
        onGradeParts(statuses.map((entry, entryIndex) => (entryIndex === index ? status : entry)));

    return (
        <fieldset className="multipart-grade" disabled={disabled}>
            <legend>
                {correctCount} of {parts.length} parts correct · each correct part earns 1/{parts.length} of {assignedPoints} pts
            </legend>
            {parts.map((part, index) => (
                <div key={index} className={`multipart-grade-part multipart-grade-part--${statuses[index]}`}>
                    <div>
                        <span className="grading-response-label">{part}</span>
                        <p className="submission-answer-text">{responses[index] || '—'}</p>
                        {question.correctPartAnswers?.[index] && (
                            <p className="submission-answer-hint">Correct answer: {question.correctPartAnswers[index]}</p>
                        )}
                    </div>
                    <div className="grade-toggle" role="group" aria-label={`Grade ${part}`}>
                        <button
                            type="button"
                            className={`grade-button grade-button--correct${statuses[index] === 'correct' ? ' active' : ''}`}
                            onClick={() => setPart(index, 'correct')}
                        >
                            Correct
                        </button>
                        <button
                            type="button"
                            className={`grade-button grade-button--incorrect${statuses[index] === 'incorrect' ? ' active' : ''}`}
                            onClick={() => setPart(index, 'incorrect')}
                        >
                            Incorrect
                        </button>
                    </div>
                </div>
            ))}
        </fieldset>
    );
}

export default MultipartGradePanel;
