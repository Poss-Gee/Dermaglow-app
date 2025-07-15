"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { analyzeSkin, AnalyzeSkinOutput } from "@/ai/flows/skin-analyzer";
import { getPersonalizedAdvice, PersonalizedAdviceOutput } from "@/ai/flows/personalized-advice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, Bot, Stethoscope, HeartPulse, Sparkles, Loader2, AlertCircle, Camera, FileUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

export function SkinAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [skinType, setSkinType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeSkinOutput | null>(null);
  const [advice, setAdvice] = useState<PersonalizedAdviceOutput | null>(null);
  const { toast } = useToast();

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      // Only run if the user has selected the camera tab.
      if (hasCameraPermission === null) return;
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [hasCameraPermission, toast]);

  const resetState = () => {
    setFile(null);
    setPreview(null);
    setAnalysis(null);
    setAdvice(null);
    setError(null);
  };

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
      resetState();
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };
  
  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL("image/jpeg");
        setPreview(dataUri);

        canvas.toBlob((blob) => {
          if (blob) {
            const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" });
            setFile(capturedFile);
          }
        }, "image/jpeg");
        
        if (videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
      }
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
        description: "Please provide a photo and select your skin type.",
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
  
  const currentTab = preview ? 'preview' : 'input';

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">AI Skin Analyzer</h1>
        <p className="mt-2 text-muted-foreground">Analyze your skin by using your camera or uploading a photo.</p>
      </div>

      <div className="grid gap-8">
        { (currentTab === 'input' || (preview && analysis)) &&
            <div className="lg:col-span-2">
                <Card className="h-full bg-card">
                    <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UploadCloud className="h-6 w-6" />Provide Your Photo</CardTitle>
                    <CardDescription>Select your skin type and provide a photo for analysis.</CardDescription>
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
                        <Link href="/profile" className="text-xs text-muted-foreground hover:underline">Not sure? Take our skin type quiz.</Link>
                    </div>

                    <Tabs defaultValue="upload" className="w-full" onValueChange={(value) => {
                        resetState();
                        setHasCameraPermission(value === 'camera' ? false : null);
                    }}>
                        <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="upload"><FileUp className="mr-2"/>Upload Photo</TabsTrigger>
                        <TabsTrigger value="camera"><Camera className="mr-2"/>Use Camera</TabsTrigger>
                        </TabsList>
                        <TabsContent value="upload" className="pt-4">
                        <div className="space-y-2">
                            <Label htmlFor="picture">Skin Photo</Label>
                            <Input id="picture" type="file" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                        </div>
                        </TabsContent>
                        <TabsContent value="camera" className="pt-4">
                        <div className="space-y-4">
                            <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-black">
                                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                            </div>
                            {hasCameraPermission === false && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Camera Access Required</AlertTitle>
                                <AlertDescription>Please allow camera access to use this feature.</AlertDescription>
                            </Alert>
                            )}
                            <Button onClick={handleCapture} disabled={!hasCameraPermission} className="w-full">
                                <Camera className="mr-2"/>Take Photo
                            </Button>
                        </div>
                        </TabsContent>
                    </Tabs>
                    
                    </CardContent>
                    <CardFooter>
                    <Button onClick={handleSubmit} disabled={loading || !file || !skinType} className="w-full">
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Analyze Skin
                    </Button>
                    </CardFooter>
                </Card>
            </div>
        }

        {preview && !analysis && !loading && (
            <Card>
                <CardHeader>
                    <CardTitle>Image Preview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-square w-full max-w-sm mx-auto overflow-hidden rounded-lg border">
                        <Image src={preview} alt="Skin preview" fill className="object-cover" />
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                     <Button onClick={handleSubmit} disabled={loading || !file || !skinType} className="w-full">
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Analyze Skin
                    </Button>
                    <Button variant="outline" onClick={() => resetState()} className="w-full">
                        Choose a different image
                    </Button>
                </CardFooter>
            </Card>
        )}


        { (analysis || loading) && 
            <div className="lg:col-span-3">
            <Card className="h-full bg-card">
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
                        <h3 className="text-xl font-semibold flex items-center gap-2"><Stethoscope className="h-5 w-5 text-primary" />Skin Analysis</h3>
                        <div className="space-y-4 rounded-lg border bg-background p-4">
                            <div className="flex items-center gap-4">
                                <HeartPulse className="h-6 w-6 text-primary" />
                                <div>
                                    <p className="font-semibold">Overall Health</p>
                                    <p className="text-muted-foreground">{analysis.overallHealth}</p>
                                </div>
                            </div>
                             {preview && (
                                <div className="mt-4">
                                <p className="text-sm font-medium mb-2">Analyzed Image:</p>
                                <div className="relative aspect-square w-full max-w-sm mx-auto overflow-hidden rounded-lg border">
                                    <Image src={preview} alt="Skin preview" fill className="object-cover" />
                                </div>
                                </div>
                            )}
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
                        <h3 className="text-xl font-semibold flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Personalized Advice</h3>
                        <div className="prose prose-sm max-w-none rounded-lg border bg-background p-4 text-foreground">
                        <p>{advice.advice}</p>
                        </div>
                    </div>
                     <Button variant="outline" onClick={() => resetState()} className="w-full">
                        Start a New Scan
                    </Button>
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
        }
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
                     <div className="mt-4">
                        <Skeleton className="h-4 w-24 mb-2" />
                        <Skeleton className="aspect-square w-full max-w-sm mx-auto rounded-lg"/>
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
