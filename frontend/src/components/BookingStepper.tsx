const steps = ['Package', 'Travel', 'Traveller', 'Review']

interface BookingStepperProps {
  currentStep: number
}

export default function BookingStepper({ currentStep }: BookingStepperProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-center gap-2 md:gap-4">
      {steps.map((step, index) => {
        const stepNum = index + 1
        const active = stepNum === currentStep
        const done = stepNum < currentStep
        return (
          <div key={step} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                active ? 'bg-gold text-bg' : done ? 'border border-gold text-gold' : 'border border-white/20 text-muted'
              }`}
            >
              {stepNum}
            </div>
            <span className={`text-sm ${active ? 'text-gold' : done ? 'text-white' : 'text-muted'}`}>{step}</span>
            {index < steps.length - 1 && <div className="hidden h-px w-8 bg-white/20 md:block" />}
          </div>
        )
      })}
    </div>
  )
}
