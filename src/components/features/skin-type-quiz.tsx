"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { RefreshCcw, FlaskConical, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useUserProfile } from '@/hooks/use-user-profile';

const quizQuestions = [
  {
    question: "After washing your face with a gentle cleanser and patting it dry, how does your skin feel after 30 minutes (without applying any products)?",
    options: ["Tight, dry, or even scaly", "Smooth and comfortable", "Greasy in the T-zone (forehead, nose, chin) but fine elsewhere", "Oily and shiny all over", "Itchy, red, or irritated"],
    types: ["Dry", "Normal", "Combination", "Oily", "Sensitive"],
  },
  {
    question: "How does your skin typically look by midday?",
    options: ["Shows some flaky patches", "Looks balanced, not too shiny or dry", "Has a noticeable shine on the T-zone", "Looks shiny all over", "Can have red or irritated patches"],
    types: ["Dry", "Normal", "Combination", "Oily", "Sensitive"],
  },
  {
    question: "How would you describe your pore size?",
    options: ["Small and barely visible", "Visible but not large", "Larger and more visible in the T-zone", "Large and visible all over", "Can be any size, but often with redness"],
    types: ["Dry", "Normal", "Combination", "Oily", "Sensitive"],
  },
  {
    question: "How often do you experience breakouts or acne?",
    options: ["Rarely, if ever", "Occasionally, usually small pimples", "Frequently, but mainly in the T-zone", "Often and all over the face", "Breakouts or rashes can be frequent and easily triggered"],
    types: ["Dry", "Normal", "Combination", "Oily", "Sensitive"],
  },
];

const skinTypeDescriptions: Record<string, { title: string; description: string }> = {
    Dry: { title: "Dry Skin", description: "Your skin produces less sebum than normal skin. As a result, it lacks the lipids it needs to retain moisture and build a protective shield against external influences." },
    Normal: { title: "Normal Skin", description: "Well-balanced skin. The T-zone (forehead, chin and nose) may be a bit oily, but overall sebum and moisture is balanced and the skin is neither too oily nor too dry." },
    Combination: { title: "Combination Skin", description: "Skin types vary in the T-zone and the cheeks. The T-zone can be oily, while the cheeks are more dry to normal." },
    Oily: { title: "Oily Skin", description: "Characterized by a heightened sebum production. This overproduction is known as seborrhea." },
    Sensitive: { title: "Sensitive Skin", description: "Sensitive skin is more prone to react to stimuli to which normal skin has no reaction. It is fragile skin, usually accompanied by feelings of discomfort, such as heat, tightness, redness or itching." },
    Unknown: { title: "Undetermined", description: "Your answers are varied. You might have characteristics of multiple skin types. Consider observing your skin for a few days or consulting a professional."}
};


export function SkinTypeQuiz() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<string | null>(null);
  const { setSkinType } = useUserProfile();

  const handleAnswer = (type: string) => {
    setAnswers({ ...answers, [currentStep]: type });
  };

  const nextStep = () => {
    if (currentStep < quizQuestions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      calculateResult();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calculateResult = () => {
    const counts: Record<string, number> = {};
    Object.values(answers).forEach(answer => {
      counts[answer] = (counts[answer] || 0) + 1;
    });

    const sortedResults = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    
    let finalResult = 'Unknown';
    if (sortedResults.length > 0) {
      if (sortedResults.length > 1 && sortedResults[0][1] === sortedResults[1][1]) {
        finalResult = 'Unknown';
      } else {
        finalResult = sortedResults[0][0];
      }
    }
    setResult(finalResult);
    setSkinType(finalResult);
  };

  const restartQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setResult(null);
  };

  const progress = (result ? 100 : (currentStep / quizQuestions.length) * 100);

  return (
    <div className="w-full">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">Discover Your Skin Type</h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Answer a few questions to understand your skin better.</p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <Progress value={progress} className="mb-4" />
          {result ? (
            <CardTitle className="flex items-center gap-2"><CheckCircle className="h-6 w-6 text-green-500" />Your Result</CardTitle>
          ) : (
            <>
              <CardTitle className="flex items-center gap-2"><FlaskConical className="h-6 w-6" />Question {currentStep + 1} of {quizQuestions.length}</CardTitle>
              <CardDescription>{quizQuestions[currentStep].question}</CardDescription>
            </>
          )}
        </CardHeader>
        <CardContent className="min-h-[200px]">
          {result ? (
            <div className="text-center space-y-4 p-4">
              <h3 className="text-2xl font-bold">{skinTypeDescriptions[result].title}</h3>
              <p className="text-muted-foreground">{skinTypeDescriptions[result].description}</p>
            </div>
          ) : (
            <RadioGroup onValueChange={handleAnswer} value={answers[currentStep]} className="space-y-3">
              {quizQuestions[currentStep].options.map((option, index) => (
                <Label key={index} className="flex items-center gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                  <RadioGroupItem value={quizQuestions[currentStep].types[index]} />
                  <span>{option}</span>
                </Label>
              ))}
            </RadioGroup>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          {result ? (
            <Button onClick={restartQuiz} className="w-full">
              <RefreshCcw className="mr-2 h-4 w-4" />
              Take Quiz Again
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>Previous</Button>
              <Button onClick={nextStep} disabled={!answers[currentStep]}>
                {currentStep === quizQuestions.length - 1 ? 'See Results' : 'Next'}
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
