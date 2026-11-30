"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ClarificationQuestionType } from './CreateAgent'
import { Progress } from "@/components/ui/progress";

type Props = {
    questionList: ClarificationQuestionType[],
    onComplete: any
}

const CUSTOM_LABEL = "Other / Custom";

const AIAgentQuestions = ({questionList, onComplete}:Props) => {
 const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // Tracks questions where the user picked "Other / Custom"
  const [customMode, setCustomMode] = useState<Record<string, boolean>>({});

 if (!questionList || questionList.length === 0) return null;

const current = questionList[step];
if (!current) return null;

 
  const isLast = step === questionList.length - 1;
  const progress = Math.round(((step + 1) / questionList.length) * 100);
  const answer = answers[current.id] ?? "";
  const canContinue = answer.trim().length > 0;

  // Add "Other / Custom" if the question allows it and it isn't already listed
  const options =
    current.type === "single_select"
      ? current.allowCustom && !current.options.some((o) => /other|custom/i.test(o))
        ? [...current.options, CUSTOM_LABEL]
        : current.options
      : [];

  const isCustomOption = (opt: string) => /other|custom/i.test(opt);
  const customActive = !!customMode[current.id];

  const setAnswer = (value: string) =>
    setAnswers((prev) => ({ ...prev, [current.id]: value }));

  const handleSelect = (opt: string) => {
    if (isCustomOption(opt)) {
      setCustomMode((prev) => ({ ...prev, [current.id]: true }));
      setAnswer("");
    } else {
      setCustomMode((prev) => ({ ...prev, [current.id]: false }));
      setAnswer(opt);
    }
  };

  const handleNext = () => {
    if (!canContinue) return;
    if (isLast) {
      onComplete(answers);
    } else {
      setStep((s) => s + 1);
    }
  };

  const handlePrevious = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div className="mx-auto w-full max-w-3xl rounded-3xl border bg-background p-6 sm:p-10">
      <div className="mx-auto w-full max-w-xl">
        {/* Progress */}
        <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Question {step + 1} of {questionList.length}
          </span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} className={'my-5'}/>
       

        {/* Question */}
        <p className="mt-8 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Help me understand your request
        </p>
        <h2 className="mt-3 text-xl font-semibold leading-snug sm:text-2xl">
          {current.question}
        </h2>

        {/* Answer area */}
        <div className="mt-6 space-y-3">
          {current.type === "text" && (
            <Input
              autoFocus
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleNext()}
              placeholder={current.customPlaceholder ?? "Type your answer"}
              className="h-12 rounded-lg px-4"
            />
          )}

          {current.type === "single_select" && (
            <>
              {options.map((opt) => {
                const selected = isCustomOption(opt)
                  ? customActive
                  : !customActive && answer === opt;

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelect(opt)}
                    aria-pressed={selected}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border px-4 py-3.5 text-left text-sm transition-colors",
                      "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected && "border-foreground bg-muted"
                    )}
                  >
                    <span>{opt}</span>
                    {selected && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}

              {customActive && (
                <Input
                  autoFocus
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleNext()}
                  placeholder={current.customPlaceholder ?? "Type your answer"}
                  className="h-12 rounded-lg px-4"
                />
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between border-t pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={handlePrevious}
            disabled={step === 0}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          <Button
            type="button"
            onClick={handleNext}
            disabled={!canContinue}
            className="gap-2 rounded-lg"
          >
            {isLast ? "Continue" : "Next"}
            {isLast ? (
              <Check className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}



export default AIAgentQuestions