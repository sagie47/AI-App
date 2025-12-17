import React from "react";

type CallDetail = {
  recordingMono: string | null;
  recordingStereo: string | null;
  recordingVideo: string | null;
  recordingUrl: string | null;
};

interface CallRecordingProps {
  detail: CallDetail;
}

const CallRecording: React.FC<CallRecordingProps> = ({ detail }) => {
  const hasRecording =
    detail.recordingVideo ||
    detail.recordingStereo ||
    detail.recordingMono ||
    detail.recordingUrl;

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Recording</p>
      {hasRecording ? (
        <>
          {detail.recordingVideo ? (
            <video
              src={detail.recordingVideo}
              controls
              className="max-h-64 w-full rounded border bg-black"
            />
          ) : (
            <audio
              src={
                detail.recordingStereo ??
                detail.recordingMono ??
                detail.recordingUrl ??
                undefined
              }
              controls
              className="w-full"
            />
          )}
          <a
            href={
              detail.recordingVideo ??
              detail.recordingStereo ??
              detail.recordingMono ??
              detail.recordingUrl ??
              "#"
            }
            target="_blank"
            rel="noreferrer"
            className="inline-flex text-xs font-medium text-primary hover:underline"
          >
            Download recording
          </a>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          No recording available for this call.
        </p>
      )}
    </div>
  );
};

export default CallRecording;