import React, { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, Save, X, Copy } from "lucide-react";

interface Script {
  id: string;
  name: string;
  content: string;
  category: string;
  lastModified: string;
}

const CallScripts = () => {
  const [scripts, setScripts] = useState<Script[]>([
    {
      id: "1",
      name: "Initial Greeting",
      content:
        "Hello, thank you for calling [Company Name]. This is our AI assistant. How may I help you today?",
      category: "Greeting",
      lastModified: "2023-06-10",
    },
    {
      id: "2",
      name: "Appointment Scheduling",
      content:
        "I'd be happy to help you schedule an appointment. Could you please provide your preferred date and time, and briefly describe what service you're interested in?",
      category: "Appointments",
      lastModified: "2023-06-12",
    },
    {
      id: "3",
      name: "Voicemail Message",
      content:
        "Thank you for your call. Unfortunately, we're unable to answer right now. Please leave your name, phone number, and a brief message, and we'll get back to you as soon as possible.",
      category: "Voicemail",
      lastModified: "2023-06-08",
    },
    {
      id: "4",
      name: "Service Information",
      content:
        "We offer a range of services including [Service 1], [Service 2], and [Service 3]. Would you like me to provide more details about any specific service?",
      category: "Information",
      lastModified: "2023-06-15",
    },
  ]);

  const [editingScript, setEditingScript] = useState<Script | null>(null);
  const [newScript, setNewScript] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleEdit = (script: Script) => {
    setEditingScript({ ...script });
    setNewScript(false);
  };

  const handleNew = () => {
    setEditingScript({
      id: `new-${Date.now()}`,
      name: "",
      content: "",
      category: "",
      lastModified: new Date().toISOString().split("T")[0],
    });
    setNewScript(true);
  };

  const handleSave = () => {
    if (!editingScript) return;

    if (newScript) {
      setScripts([...scripts, editingScript]);
    } else {
      setScripts(
        scripts.map((s) => (s.id === editingScript.id ? editingScript : s)),
      );
    }

    setEditingScript(null);
    setNewScript(false);
  };

  const handleCancel = () => {
    setEditingScript(null);
    setNewScript(false);
  };

  const handleDelete = (id: string) => {
    setScripts(scripts.filter((s) => s.id !== id));
  };

  const filteredScripts = scripts.filter(
    (script) =>
      script.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      script.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      script.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Script Editor */}
      {editingScript && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>
              {newScript ? "Create New Script" : "Edit Script"}
            </CardTitle>
            <CardDescription>
              {newScript
                ? "Create a new call script for your AI assistant"
                : "Edit your existing call script"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Script Name
                </label>
                <Input
                  value={editingScript.name}
                  onChange={(e) =>
                    setEditingScript({ ...editingScript, name: e.target.value })
                  }
                  placeholder="Enter script name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Category
                </label>
                <Input
                  value={editingScript.category}
                  onChange={(e) =>
                    setEditingScript({
                      ...editingScript,
                      category: e.target.value,
                    })
                  }
                  placeholder="E.g., Greeting, Information, etc."
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                Script Content
              </label>
              <Textarea
                value={editingScript.content}
                onChange={(e) =>
                  setEditingScript({
                    ...editingScript,
                    content: e.target.value,
                  })
                }
                placeholder="Enter the script content here..."
                className="min-h-[200px]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use [Company Name], [Service], etc. as placeholders that will be
                replaced with your actual information.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={handleCancel}>
              <X className="h-4 w-4 mr-2" /> Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" /> Save Script
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Scripts List */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle>Call Scripts</CardTitle>
            <div className="flex gap-2">
              <div className="relative flex-grow">
                <Input
                  placeholder="Search scripts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button onClick={handleNew}>
                <Plus className="h-4 w-4 mr-2" /> New Script
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                  <th className="p-3">Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Preview</th>
                  <th className="p-3">Last Modified</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredScripts.map((script) => (
                  <tr key={script.id} className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">{script.name}</td>
                    <td className="p-3">{script.category}</td>
                    <td className="p-3">
                      <div className="max-w-xs truncate">{script.content}</div>
                    </td>
                    <td className="p-3">{script.lastModified}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(script)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            // Copy to clipboard functionality
                            navigator.clipboard.writeText(script.content);
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(script.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CallScripts;
