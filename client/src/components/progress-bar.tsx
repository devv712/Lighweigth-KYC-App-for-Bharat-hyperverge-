interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  onBack?: () => void;
  onHelp?: () => void;
}

export function ProgressBar({ currentStep, totalSteps, onBack, onHelp }: ProgressBarProps) {
  return (
    <div className="p-4 flex items-center justify-between">
      <button 
        onClick={onBack}
        className="p-2 hover:bg-muted rounded-lg transition-colors"
        data-testid="button-back"
      >
        <span className="material-icons">arrow_back</span>
      </button>
      <div className="flex-1 mx-4">
        <div className="flex items-center justify-center space-x-2">
          {Array.from({ length: totalSteps }, (_, i) => {
            const step = i + 1;
            const isCompleted = step < currentStep;
            const isActive = step === currentStep;
            
            return (
              <div key={step} className="flex items-center">
                <div 
                  className={`step-progress w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    isCompleted 
                      ? 'bg-success text-success-foreground' 
                      : isActive 
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted ? '✓' : step}
                </div>
                {step < totalSteps && (
                  <div className={`w-12 h-1 rounded ${isCompleted ? 'bg-success' : 'bg-border'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <button 
        onClick={onHelp}
        className="p-2 hover:bg-muted rounded-lg transition-colors"
        data-testid="button-help"
      >
        <span className="material-icons">help_outline</span>
      </button>
    </div>
  );
}
