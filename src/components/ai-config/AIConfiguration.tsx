import VoiceAgents from "./VoiceAgents";

const AIConfiguration = () => {
  return (
    <div className="w-full p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">AI Configuration</h1>
      </div>

      <VoiceAgents />
    </div>
  );
};

export default AIConfiguration;
