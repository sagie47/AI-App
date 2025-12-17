import React, { useState, useRef, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Pause, Volume2, VolumeX, Mic, Loader2 } from "lucide-react";

const VoiceSettings = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(80);
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [selectedVoice, setSelectedVoice] = useState("emma");
  const [activeVoice, setActiveVoice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const voices = [
    { id: "emma", name: "Emma", gender: "Female", accent: "American" },
    { id: "michael", name: "Michael", gender: "Male", accent: "American" },
    { id: "sophia", name: "Sophia", gender: "Female", accent: "British" },
    { id: "james", name: "James", gender: "Male", accent: "British" },
    { id: "olivia", name: "Olivia", gender: "Female", accent: "Australian" },
    { id: "noah", name: "Noah", gender: "Male", accent: "Australian" },
  ];

  const voiceIdMap = {
    emma: "21m00Tcm4TlvDq8ikWAM",    // Rachel voice
    michael: "TxGEqnHWrfWFTfGW9XjX",  // Josh voice
    sophia: "EXAVITQu4vr4xnSDxMaL",   // Bella voice
    james: "VR6AewLTigWG4xSOukaG",    // Arnold voice
    olivia: "pNInz6obpgDQGcFmaJgB",   // Alice voice
    noah: "yoZ06aMxZJJ28mfd3POQ"      // Adam voice
  };

  const SAMPLE_TEXT = "Hello! This is a sample of my voice.";

  const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").trim();
  const DEFAULT_API_ORIGIN = "http://localhost:8787";

  const stripTrailingSlashes = (value: string) => {
    let trimmed = value;
    while (trimmed.endsWith("/")) {
      trimmed = trimmed.slice(0, -1);
    }
    return trimmed;
  };

  const API_ORIGIN = stripTrailingSlashes(RAW_API_BASE || DEFAULT_API_ORIGIN) || DEFAULT_API_ORIGIN;

  const buildApiUrl = (path: string) => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${API_ORIGIN}${normalizedPath}`;
  };

  const audioRef = useRef<HTMLAudioElement>(null);
  const lastAudioUrl = useRef<string | null>(null);

  const cleanupAudioUrl = () => {
    if (lastAudioUrl.current) {
      URL.revokeObjectURL(lastAudioUrl.current);
      lastAudioUrl.current = null;
    }
  };

  const handlePlaySample = async (voiceId: string) => {
    if (isLoading) {
      return;
    }

    const resolvedVoiceId = voiceIdMap[voiceId as keyof typeof voiceIdMap];
    if (!resolvedVoiceId) {
      setError("Selected voice is not available.");
      return;
    }

    try {
      if (isPlaying && activeVoice === voiceId && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.src = "";
        setIsPlaying(false);
        setActiveVoice(null);
        cleanupAudioUrl();
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.src = "";
      }
      cleanupAudioUrl();

      setError(null);
      setIsLoading(true);
      setActiveVoice(voiceId);

      const response = await fetch(buildApiUrl("/api/voices/preview"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          voiceId: resolvedVoiceId,
          provider: "elevenlabs",
          text: SAMPLE_TEXT,
        }),
      });

      if (!response.ok) {
        let message = `Failed to generate speech (${response.status})`;
        const contentType = response.headers.get("content-type") ?? "";
        if (contentType.includes("application/json")) {
          const data = await response.json().catch(() => null);
          if (data && typeof data.error === "string" && data.error.trim()) {
            message = data.error.trim();
          }
        } else {
          const textContent = await response.text().catch(() => "");
          if (textContent.trim()) {
            message = textContent.trim();
          }
        }
        throw new Error(message);
      }

      const audioBlob = await response.blob();
      if (!audioBlob || audioBlob.size === 0) {
        throw new Error("Received empty audio response.");
      }

      const audioUrl = URL.createObjectURL(audioBlob);
      lastAudioUrl.current = audioUrl;

      if (!audioRef.current) {
        throw new Error("Audio playback element missing.");
      }

      audioRef.current.src = audioUrl;
      audioRef.current.volume = volume / 100;
      audioRef.current.playbackRate = speed;

      await audioRef.current.play();
      setIsPlaying(true);

      audioRef.current.onended = () => {
        setIsPlaying(false);
        setActiveVoice(null);
        cleanupAudioUrl();
        if (audioRef.current) {
          audioRef.current.src = "";
        }
      };

      audioRef.current.onerror = () => {
        setIsPlaying(false);
        setActiveVoice(null);
        cleanupAudioUrl();
        if (audioRef.current) {
          audioRef.current.src = "";
        }
      };
    } catch (err) {
      console.error("Error playing voice sample:", err);
      setError(err instanceof Error ? err.message : "Unable to play voice sample.");
      setIsPlaying(false);
      setActiveVoice(null);
      cleanupAudioUrl();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      cleanupAudioUrl();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Voice Selection</CardTitle>
          <CardDescription>
            Choose the voice that will represent your business on calls
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {voices.map((voice) => (
              <div
                key={voice.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${selectedVoice === voice.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}
                onClick={() => setSelectedVoice(voice.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium">{voice.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {voice.gender} • {voice.accent}
                    </p>
                  </div>
                  {selectedVoice === voice.id && (
                    <div className="h-4 w-4 rounded-full bg-primary"></div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                  disabled={isLoading && activeVoice === voice.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlaySample(voice.id);
                  }}
                >
                  {isLoading && activeVoice === voice.id ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading
                    </>
                  ) : isPlaying && activeVoice === voice.id ? (
                    <>
                      <Pause className="h-4 w-4 mr-2" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" /> Sample
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <div className="pt-6 border-t">
            <h3 className="text-sm font-medium mb-4">Voice Customization</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="volume">Volume</Label>
                  <span className="text-sm text-muted-foreground">
                    {volume}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <VolumeX className="h-4 w-4 text-muted-foreground" />
                  <Slider
                    id="volume"
                    min={0}
                    max={100}
                    step={1}
                    value={[volume]}
                    onValueChange={(value) => setVolume(value[0])}
                    className="flex-1"
                  />
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="speed">Speaking Rate</Label>
                  <span className="text-sm text-muted-foreground">
                    {speed.toFixed(1)}x
                  </span>
                </div>
                <Slider
                  id="speed"
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  value={[speed]}
                  onValueChange={(value) => setSpeed(value[0])}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="pitch">Pitch</Label>
                  <span className="text-sm text-muted-foreground">
                    {pitch.toFixed(1)}
                  </span>
                </div>
                <Slider
                  id="pitch"
                  min={0.5}
                  max={1.5}
                  step={0.1}
                  value={[pitch]}
                  onValueChange={(value) => setPitch(value[0])}
                />
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">Save Voice Settings</Button>
        </CardFooter>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Speech Recognition</CardTitle>
          <CardDescription>
            Configure how the AI understands callers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="language">Primary Language</Label>
            <Select defaultValue="en-US">
              <SelectTrigger id="language">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en-US">English (US)</SelectItem>
                <SelectItem value="en-GB">English (UK)</SelectItem>
                <SelectItem value="es-ES">Spanish</SelectItem>
                <SelectItem value="fr-FR">French</SelectItem>
                <SelectItem value="de-DE">German</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondary-languages">Secondary Languages</Label>
            <Select defaultValue="none">
              <SelectTrigger id="secondary-languages">
                <SelectValue placeholder="Select secondary languages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="es-ES">Spanish</SelectItem>
                <SelectItem value="fr-FR">French</SelectItem>
                <SelectItem value="de-DE">German</SelectItem>
                <SelectItem value="zh-CN">Chinese (Simplified)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              The AI will attempt to recognize these languages in addition to
              the primary language.
            </p>
          </div>

          <div className="space-y-2 pt-4">
            <Label htmlFor="noise-cancellation">
              Background Noise Cancellation
            </Label>
            <Select defaultValue="medium">
              <SelectTrigger id="noise-cancellation">
                <SelectValue placeholder="Select noise cancellation level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4">
            <Button variant="outline" className="w-full">
              <Mic className="h-4 w-4 mr-2" /> Test Speech Recognition
            </Button>
          </div>
        </CardContent>
      </Card>
      <audio ref={audioRef} />
    </div>
  );
};

export default VoiceSettings;
