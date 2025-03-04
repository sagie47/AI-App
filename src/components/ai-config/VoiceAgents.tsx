import React, { useState, useEffect, useRef } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Play, Plus, Trash, Edit, Mic, Volume2, User, Key } from "lucide-react";

// Types for our API responses
interface VoiceAgent {
  id: string;
  name: string;
  description: string;
  voice: string;
  voiceId: string;
  accent: string;
  gender: string;
  script: string;
  active: boolean;
}

interface VoiceOption {
  id: string;
  voiceId: string;
  gender: string;
  accent: string;
}

const VAPI_ENDPOINT = 'http://34.123.40.115:8080/v1';
const VAPI_KEY = '42eb5a54-6710-48a6-ab39-ba9838078586';

const VoiceAgents = () => {
  const [agents, setAgents] = useState<VoiceAgent[]>([
    {
      id: "1",
      name: "Customer Service Agent",
      description: "Handles general customer inquiries and support requests",
      voice: "Emma",
      voiceId: "21m00Tcm4TlvDq8ikWAM",
      accent: "American",
      gender: "Female",
      script: "Hello, thank you for calling our customer service. How may I assist you today?",
      active: true,
    },
    {
      id: "2", 
      name: "Sales Representative",
      description: "Specializes in product information and sales inquiries",
      voice: "Michael",
      voiceId: "TxGEqnHWrfWFTfGW9XjX",
      accent: "American",
      gender: "Male",
      script: "Hi there! I'm excited to tell you about our latest offerings. What are you interested in learning more about?",
      active: true,
    }
  ]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [newAgent, setNewAgent] = useState<VoiceAgent>({
    id: "",
    name: "",
    description: "",
    voice: "Emma",
    voiceId: "21m00Tcm4TlvDq8ikWAM",
    accent: "American",
    gender: "Female",
    script: "",
    active: true,
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAgentId, setCurrentAgentId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const voices: VoiceOption[] = [
    { id: "Emma", voiceId: "21m00Tcm4TlvDq8ikWAM", gender: "Female", accent: "American" },
    { id: "Michael", voiceId: "TxGEqnHWrfWFTfGW9XjX", gender: "Male", accent: "American" },
    { id: "Sophia", voiceId: "EXAVITQu4vr4xnSDxMaL", gender: "Female", accent: "British" },
    { id: "James", voiceId: "VR6AewLTigWG4xSOukaG", gender: "Male", accent: "British" },
    { id: "Olivia", voiceId: "pNInz6obpgDQGcFmaJgB", gender: "Female", accent: "Australian" },
    { id: "Noah", voiceId: "yoZ06aMxZJJ28mfd3POQ", gender: "Male", accent: "Australian" },
  ];

  // Fetch agents on component mount
  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setIsLoading(true);
      setError(null); // Clear any previous errors
      
      console.log('Fetching agents from:', VAPI_ENDPOINT);
      const response = await fetch(`${VAPI_ENDPOINT}/agents`, {
        headers: {
          'Authorization': `Bearer ${VAPI_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error:', errorData);
        throw new Error(`Failed to fetch agents: ${errorData}`);
      }
      
      const data = await response.json();
      console.log('Received agents:', data);
      setAgents(data);
    } catch (err) {
      // Keep using default agents but show a warning in the console
      console.warn('Using default agents due to API error:', err);
      // Only show error to user if it's not a connection issue
      if (!(err instanceof TypeError && err.message === 'Failed to fetch')) {
        setError('Unable to connect to voice agent service. Using default agents.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceChange = (voiceId: string) => {
    const selectedVoice = voices.find(voice => voice.id === voiceId);
    if (selectedVoice) {
      setNewAgent({
        ...newAgent,
        voice: voiceId,
        voiceId: selectedVoice.voiceId,
        accent: selectedVoice.accent,
        gender: selectedVoice.gender,
      });
    }
  };

  const handlePlaySample = async (voiceId: string, text: string) => {
    try {
      if (isPlaying && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
        return;
      }

      setIsPlaying(true);
      setError(null); // Clear any previous errors
      
      console.log('Generating speech for:', text);
      const response = await fetch(`${VAPI_ENDPOINT}/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${VAPI_KEY}`,
        },
        body: JSON.stringify({
          voiceId,
          text,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('TTS API Error:', errorData);
        throw new Error(`Failed to generate speech: ${errorData}`);
      }

      const audioBlob = await response.blob();
      console.log('Received audio blob of size:', audioBlob.size);
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.volume = 1.0;
        await audioRef.current.play();
      }

      audioRef.current?.addEventListener("ended", () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl); // Clean up the blob URL
      });
    } catch (error) {
      console.error("Error playing sample:", error);
      setError(error instanceof Error ? error.message : 'Failed to play sample');
      setIsPlaying(false);
    }
  };

  const handleAddAgent = async () => {
    try {
      if (newAgent.name.trim() === "" || newAgent.script.trim() === "") {
        throw new Error("Please fill in all required fields");
      }

      const endpoint = isEditing 
        ? `${VAPI_ENDPOINT}/agents/${currentAgentId}`
        : `${VAPI_ENDPOINT}/agents`;

      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${VAPI_KEY}`,
        },
        body: JSON.stringify(newAgent),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error:', errorData);
        throw new Error(`Failed to ${isEditing ? 'update' : 'create'} agent`);
      }

      await fetchAgents();
      setIsDialogOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save agent');
      console.error('Error saving agent:', err);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    try {
      const response = await fetch(`${VAPI_ENDPOINT}/agents/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${VAPI_KEY}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error:', errorData);
        throw new Error('Failed to delete agent');
      }

      await fetchAgents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete agent');
      console.error('Error deleting agent:', err);
    }
  };

  const handleEditAgent = (agent: VoiceAgent) => {
    setNewAgent(agent);
    setCurrentAgentId(agent.id);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setNewAgent({
      id: "",
      name: "",
      description: "",
      voice: "Emma",
      voiceId: "21m00Tcm4TlvDq8ikWAM",
      accent: "American",
      gender: "Female",
      script: "",
      active: true,
    });
    setIsEditing(false);
    setCurrentAgentId("");
  };

  return (
    <div className="space-y-6">
      <audio ref={audioRef} className="hidden" />
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <span className="block sm:inline">{error}</span>
          <span className="absolute top-0 bottom-0 right-0 px-4 py-3">
            <svg onClick={() => setError(null)} className="fill-current h-6 w-6 text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <title>Close</title>
              <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/>
            </svg>
          </span>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Voice Agents</h2>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add New Agent
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  {agent.name}
                  <Badge variant={agent.active ? "default" : "secondary"}>
                    {agent.active ? "Active" : "Inactive"}
                  </Badge>
                </CardTitle>
                <CardDescription>{agent.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>{agent.voice} ({agent.accent})</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <Mic className="h-4 w-4 mt-1" />
                    <p className="text-sm text-gray-500">{agent.script}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handlePlaySample(agent.voiceId, agent.script)}
                >
                  {isPlaying ? <Volume2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEditAgent(agent)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDeleteAgent(agent.id)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Agent" : "Add New Agent"}</DialogTitle>
            <DialogDescription>
              Configure your voice agent's details and script.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={newAgent.name}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, name: e.target.value })
                }
                placeholder="Agent name"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={newAgent.description}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, description: e.target.value })
                }
                placeholder="Agent description"
              />
            </div>
            <div>
              <Label htmlFor="voice">Voice</Label>
              <Select
                value={newAgent.voice}
                onValueChange={handleVoiceChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                  {voices.map((voice) => (
                    <SelectItem key={voice.id} value={voice.id}>
                      {voice.id} ({voice.accent} {voice.gender})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="script">Script</Label>
              <Textarea
                id="script"
                value={newAgent.script}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, script: e.target.value })
                }
                placeholder="Enter the agent's script"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={newAgent.active}
                onCheckedChange={(checked) =>
                  setNewAgent({ ...newAgent, active: checked })
                }
              />
              <Label htmlFor="active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAgent}>
              {isEditing ? "Update Agent" : "Add Agent"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VoiceAgents;