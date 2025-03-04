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
import { Play, Pause, Volume2, VolumeX, Mic } from "lucide-react";

const VoiceSettings = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(80);
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [selectedVoice, setSelectedVoice] = useState("emma");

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

  const audioRef = useRef<HTMLAudioElement>(null);

  const handlePlaySample = async (voiceId: string) => {
    try {
      console.log("Play button clicked for voice:", voiceId);
      
      if (isPlaying && audioRef.current) {
        console.log("Stopping playback");
        audioRef.current.pause();
        setIsPlaying(false);
        return;
      }

      setIsPlaying(true);
      console.log("Making API request to ElevenLabs...");

      const ELEVEN_LABS_API_KEY = "sk_b1b92d291b401fdbe462ed5163ff335715365eb5c71773e7";

      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceIdMap[voiceId as keyof typeof voiceIdMap]}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "xi-api-key": ELEVEN_LABS_API_KEY,
          },
          body: JSON.stringify({
            text: "Hello! This is a sample of my voice.",
            model_id: "eleven_monolingual_v1",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
            },
          }),
        }
      );

      console.log("API Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error:", errorText);
        throw new Error(`Failed to generate speech: ${response.status} ${errorText}`);
      }

      const audioBlob = await response.blob();
      console.log("Received audio blob of size:", audioBlob.size);
      
      const audioUrl = URL.createObjectURL(audioBlob);
      console.log("Created audio URL:", audioUrl);

      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.volume = volume / 100;
        audioRef.current.playbackRate = speed;
        console.log("Playing audio...");
        await audioRef.current.play();
      } else {
        console.error("Audio ref is null");
      }

      audioRef.current?.addEventListener("ended", () => {
        console.log("Audio playback ended");
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl); // Clean up the URL
      });

    } catch (error) {
      console.error("Error playing voice sample:", error);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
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
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlaySample(voice.id);
                  }}
                >
                  {isPlaying && selectedVoice === voice.id ? (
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
