import { Check } from "lucide-react";

const CampaignStep = ({
  currentStep,
  isVendorPromo,
  setStep,
}: {
  currentStep: number;
  isVendorPromo: boolean;
  setStep: (value: number) => void;
}) => {
  // Dynamically build the steps based on campaign type
  const steps = isVendorPromo
    ? [
        "Campaign type",
        "Delivery zone",
        "Newly joined vendors",
        "Food item",
        "Compose",
      ]
    : ["Campaign type", "Delivery zone", "Newly joined vendors", "Compose"];

  return (
    <section className="my-5.5 py-3 px-6 flex gap-1.75 border-y border-neutral-300 bg-gray-50 overflow-auto hide-scrollbar">
      {steps.map((step, idx) => {
        const activeStep = idx === currentStep;
        const finishedStep = idx < currentStep;
        const pending = !activeStep && !finishedStep;

        return (
          <div key={idx} className="flex items-center gap-1.5 shrink-0">
            {activeStep && (
              <div className="size-5 flex justify-center items-center rounded-full text-[11px] text-white bg-primary shrink-0">
                {idx + 1}
              </div>
            )}
            {finishedStep && (
              <div className="size-5 flex justify-center items-center rounded-full text-[11px] text-[#328420] border border-[#43B02A] bg-green-100/40 shrink-0">
                <Check className="size-3.5" />
              </div>
            )}

            {pending && (
              <div className="size-5 flex justify-center items-center rounded-full text-[11px] text-neutral-400 border border-neutral-200 shrink-0">
                {idx + 1}
              </div>
            )}
            <p
              className={`${activeStep ? "font-medium" : "font-normal"} ${finishedStep ? "text-gray-600" : ""} ${pending ? "text-gray-400" : ""} `}
            >
              {step}
            </p>
            {idx !== steps.length - 1 && (
              <div className="w-4 h-px bg-neutral-200" />
            )}
          </div>
        );
      })}
    </section>
  );
};

export default CampaignStep;
