
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { analyzeSkin, AnalyzeSkinOutput } from "@/ai/flows/skin-analyzer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, Bot, Stethoscope, HeartPulse, Sparkles, Loader2, AlertCircle, Camera, FileUp, RefreshCcw, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { useScanHistory } from "@/hooks/use-scan-history";

export function SkinAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [skinType, setSkinType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeSkinOutput | null>(null);
  const [activeTab, setActiveTab] = useState("upload");
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const { toast } = useToast();
  const { addScan } = useScanHistory();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async (mode: 'user' | 'environment') => {
    try {
        if (streamRef.current) {
            stopCamera();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: mode } } });
        streamRef.current = stream;
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
        }
        setFacingMode(mode);
    } catch (err) {
        console.warn(`Failed to get exact camera mode: ${mode}. Trying alternate.`);
        try {
            const alternateMode = mode === 'user' ? 'environment' : 'user';
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: alternateMode } } });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setFacingMode(alternateMode);
        } catch (finalErr) {
            console.error("Error accessing any camera:", finalErr);
            toast({
                variant: 'destructive',
                title: 'Camera Access Denied',
                description: 'Could not access any camera. Please check permissions.',
            });
        }
    }
  }, [toast, stopCamera]);
  
  const handleCameraSwitch = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    startCamera(newMode);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);


  const resetState = () => {
    setFile(null);
    setPreview(null);
    setAnalysis(null);
    setError(null);
    stopCamera();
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
        
        canvas.toBlob((blob) => {
          if (blob) {
            const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" });
            setFile(capturedFile);
            setPreview(dataUri); // Set preview here to ensure it's available
            stopCamera();
          }
        }, "image/jpeg");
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
    if (!file || !skinType || !preview) {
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

    try {
      const photoDataUri = await toBase64(file);
      const result = await analyzeSkin({ photoDataUri, skinType });
      
      if (!result.isSkin) {
        setError("Invalid image. Please upload a clear photo of human skin for analysis.");
        setLoading(false);
        return;
      }

      setAnalysis(result);

      // Add to scan history
      if (result.issues.length > 0) {
        addScan({
          id: new Date().getTime(),
          date: new Date().toISOString(),
          mainIssue: result.issues[0],
          confidence: result.confidenceLevels[0],
          imagePreview: preview,
          analysis: result,
          issues: result.issues,
          confidenceLevels: result.confidenceLevels,
        });
      }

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

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    resetState();
    if (value === "camera") {
      startCamera(facingMode);
    }
  };

  if (loading) {
    return (
        <Card className="shadow-lg">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bot className="h-6 w-6" />Analyzing Your Skin...</CardTitle>
            <CardDescription>Our AI is examining your photo. This might take a moment.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Please wait...</p>
            <Skeleton className="h-4 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
        </CardContent>
        </Card>
    );
  }

  if (error) {
    return (
        <Card>
            <CardContent className="p-4">
                <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Analysis Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                </Alert>
                <Button onClick={resetState} className="mt-4 w-full">
                <RefreshCcw className="mr-2"/>Try Again
                </Button>
            </CardContent>
        </Card>
    );
  }

  if (analysis) {
    return (
        <Card className="shadow-lg">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Stethoscope className="h-6 w-6 text-primary"/>Analysis Complete</CardTitle>
            <CardDescription>Here's what our AI found about your skin.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2"><HeartPulse/>Identified Issues</h3>
            <div className="space-y-2">
                {analysis.issues.map((issue, index) => (
                <div key={index}>
                    <div className="flex justify-between text-sm font-medium mb-1">
                    <span>{issue}</span>
                    <span>{analysis.confidenceLevels[index]}%</span>
                    </div>
                    <Progress value={analysis.confidenceLevels[index]} className="h-2" />
                </div>
                ))}
            </div>
            </div>

            <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2"><Sparkles/>Personalized Advice</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{analysis.advice}</p>
            </div>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-2">
            <Button asChild>
                <Link href="/products">Shop Recommended Products</Link>
            </Button>
            <Button onClick={resetState} variant="outline">
                <RefreshCcw className="mr-2"/>Start New Scan
            </Button>
        </CardFooter>
        </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {!preview ? <UploadCloud className="h-6 w-6" /> : <Camera className="h-6 w-6" />}
          {!preview ? "Upload Your Photo" : "Confirm Your Photo"}
        </CardTitle>
        <CardDescription>
          {!preview ? "Select your skin type and provide a photo for analysis." : "Review your photo below and proceed with the analysis."}
        </CardDescription>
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
            <Link href="/profile/quiz" className="text-xs text-muted-foreground hover:underline">Not sure? Take our skin type quiz.</Link>
        </div>

        {!preview ? (
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload"><FileUp className="mr-2"/>Upload</TabsTrigger>
                <TabsTrigger value="camera"><Camera className="mr-2"/>Camera</TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="pt-4">
                <Label htmlFor="picture">Skin Photo</Label>
                <Input id="picture" type="file" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
            </TabsContent>
            <TabsContent value="camera" className="pt-4 space-y-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                    <Button onClick={handleCameraSwitch} variant="ghost" size="icon" className="absolute bottom-2 right-2 rounded-full bg-black/30 text-white hover:bg-black/50">
                        <RefreshCw className="h-5 w-5" />
                        <span className="sr-only">Switch Camera</span>
                    </Button>
                </div>
                <Button onClick={handleCapture} className="w-full">
                    <Camera className="mr-2"/>Take Photo
                </Button>
            </TabsContent>
            </Tabs>
        ) : (
          <div className="space-y-4">
            <div className="relative aspect-square w-full max-w-sm mx-auto overflow-hidden rounded-lg border">
                <Image src={preview} alt="Skin preview" fill className="object-cover" />
            </div>
            <div className="flex gap-2">
              <Button onClick={resetState} variant="outline" className="w-full">
                <RefreshCcw className="mr-2" />Retake
              </Button>
              <Button onClick={handleSubmit} className="w-full" disabled={!file || !skinType}>
                Analyze Skin
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
