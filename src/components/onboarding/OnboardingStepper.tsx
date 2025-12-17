import React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

interface StepDescriptor {
  title: string;
  description: string;
}

interface OnboardingStepperProps {
  currentStep: number;
  steps: StepDescriptor[];
}

const OnboardingStepper = ({ currentStep, steps }: OnboardingStepperProps) => {
  if (!steps.length) {
    return null;
  }

  return (
    <div className="relative w-full">
      {/* Connector Line (Desktop) */}
      <div className="absolute top-5 left-0 w-full h-0.5 bg-zinc-100 hidden md:block" />

      <ol className="relative z-10 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isComplete = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;
          const isUpcoming = !isComplete && !isActive;

          return (
            <li
              key={`${stepNumber}-${step.title}`}
              className="flex md:block gap-4 md:gap-0 flex-1 md:text-center group"
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 md:mx-auto mb-3 bg-white",
                  isActive
                    ? "border-zinc-900 bg-zinc-900 text-white shadow-xl shadow-zinc-900/20 scale-110"
                    : isComplete
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 text-zinc-300"
                )}
              >
                {isComplete ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-bold">{stepNumber}</span>
                )}
              </div>

              <div className="flex flex-col gap-1 md:items-center pt-1">
                <span
                  className={cn(
                    "text-sm font-bold transition-colors duration-300",
                    isActive ? "text-zinc-900" : isComplete ? "text-zinc-900" : "text-zinc-400"
                  )}
                >
                  {step.title}
                </span>
                <span
                  className={cn(
                    "text-xs transition-colors duration-300 max-w-[220px] md:mx-auto leading-relaxed",
                    isActive ? "text-zinc-500" : "text-zinc-400"
                  )}
                >
                  {step.description}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default OnboardingStepper;
