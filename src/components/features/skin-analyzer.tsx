"use client";

import { useState } from "react";
import Image from "next/image";
import { analyzeSkin, AnalyzeSkinOutput } from "@/ai/flows/skin-analyzer";
import { getPersonalizedAdvice, PersonalizedAdviceOutput } from "@/ai/flows/personalized-advice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, Bot, Stethoscope, HeartPulse, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

export function SkinAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [skinType, setSkinType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeSkinOutput | null>(null);
  const [advice, setAdvice] = useState<PersonalizedAdviceOutput | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please upload an image smaller than 4MB.",
        });
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      setAnalysis(null);
      setAdvice(null);
      setError(null);
    }
  };

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const handleSubmit = async () => {
    if (!file || !skinType) {
      toast({
        variant: "destructive",
        title: "Missing information",
        description: "Please upload an image and select your skin type.",
      });
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);
    setAdvice(null);

    try {
      const photoDataUri = await toBase64(file);
      const skinAnalysisResult = await analyzeSkin({ photoDataUri });
      setAnalysis(skinAnalysisResult);

      const personalizedAdviceResult = await getPersonalizedAdvice({
        skinPhotoDataUri: photoDataUri,
        skinAnalysis: JSON.stringify(skinAnalysisResult),
        skinType: skinType,
      });
      setAdvice(personalizedAdviceResult);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(`Analysis failed: ${errorMessage}`);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with our AI. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">AI Skin Analyzer</h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Upload a clear, well-lit photo of your skin to get started.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5 lg:gap-12">
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><UploadCloud className="h-6 w-6" />Upload Your Photo</CardTitle>
              <CardDescription>Select your skin type and upload an image.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="skin-type">Skin Type</Label>
                <Select value={skinType} onValueChange={setSkinType} required>
                  <SelectTrigger id="skin-type" aria-label="Select skin type">
                    <SelectValue placeholder="Select your skin type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="oily">Oily</SelectItem>
                    <SelectItem value="dry">Dry</SelectItem>
                    <SelectItem value="combination">Combination</SelectItem>
                    <SelectItem value="sensitive">Sensitive</SelectItem>
                  </SelectContent>
                </Select>
                 <p className="text-xs text-muted-foreground">Not sure? Take our <a href="#quiz" className="underline hover:text-foreground">skin type quiz</a> below.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="picture">Skin Photo</Label>
                <Input id="picture" type="file" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
              </div>
              {preview && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Image Preview:</p>
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg border">
                    <Image src={preview} alt="Skin preview" fill className="object-cover" />
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={handleSubmit} disabled={loading || !file || !skinType} className="w-full">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Analyze Skin
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bot className="h-6 w-6" />AI Analysis & Advice</CardTitle>
              <CardDescription>Results from our AI will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading && <AnalysisSkeleton />}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {!loading && !error && analysis && advice && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2"><Stethoscope className="h-5 w-5 text-primary-foreground" />Skin Analysis</h3>
                    <div className="space-y-4 rounded-lg border bg-background p-4">
                        <div className="flex items-center gap-4">
                             <HeartPulse className="h-6 w-6 text-primary-foreground" />
                            <div>
                                <p className="font-semibold">Overall Health</p>
                                <p className="text-muted-foreground">{analysis.overallHealth}</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <p className="font-semibold">Detected Issues:</p>
                            {analysis.issues.length > 0 ? (
                                <ul className="space-y-3">
                                {analysis.issues.map((issue, index) => (
                                    <li key={index} className="space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="font-medium">{issue}</span>
                                        <span className="text-muted-foreground">{Math.round(analysis.confidenceLevels[index] * 100)}% confidence</span>
                                    </div>
                                    <Progress value={analysis.confidenceLevels[index] * 100} className="h-2" />
                                    </li>
                                ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No specific issues detected. Your skin looks healthy!</p>
                            )}
                        </div>
                    </div>
                  </div>
                   <div className="space-y-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary-foreground" />Personalized Advice</h3>
                    <div className="prose prose-sm max-w-none rounded-lg border bg-background p-4 text-foreground">
                       <p>{advice.advice}</p>
                    </div>
                  </div>
                </div>
              )}
              {!loading && !analysis && !error && (
                 <div className="text-center text-muted-foreground py-12">
                    <Bot className="mx-auto h-12 w-12" />
                    <p className="mt-4">Your personalized skincare report will be generated here.</p>
                </div>
              )}
            </CardContent>
             <CardFooter>
                <p className="text-xs text-muted-foreground">Disclaimer: DermAssist AI provides suggestions and is not a substitute for professional medical advice. Consult a dermatologist for any serious concerns.</p>
             </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}


function AnalysisSkeleton() {
    return (
        <div className="space-y-8">
            <div className="space-y-4">
                <Skeleton className="h-7 w-48" />
                <div className="space-y-4 rounded-lg border p-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                    </div>
                    <div className="space-y-3 pt-2">
                        <Skeleton className="h-4 w-28" />
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex justify-between">
                                    <Skeleton className="h-4 w-20" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                                <Skeleton className="h-2 w-full" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                <Skeleton className="h-7 w-56" />
                <div className="space-y-2 rounded-lg border p-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
            </div>
        </div>
    )
}
