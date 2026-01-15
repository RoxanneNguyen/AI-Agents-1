/**
 * Chat Page - Main chat interface
 */

import React, { useCallback, useEffect } from "react";
import { createStyles } from "antd-style";
import { message } from "antd";
import { ChatInput, ChatMessages, WelcomeScreen } from "../components/Chat";
import { ArtifactViewer } from "../components/Artifacts";
import { useChatStore } from "../store";
import { api } from "../services";
import type { Message, Artifact } from "../types";

const useStyles = createStyles(({ css }) => ({
  container: css`
    display: flex;
    flex: 1;
    overflow: hidden;
  `,
  chatSection: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  `,
  artifactSection: css`
    width: 500px;
    min-width: 400px;
    max-width: 600px;
    display: flex;
    flex-direction: column;
    transition: all 0.3s ease;

    @media (max-width: 1200px) {
      width: 400px;
    }
  `,
  hidden: css`
    width: 0;
    min-width: 0;
    overflow: hidden;
  `,
}));

// Generate a simple ID
const generateId = () => Math.random().toString(36).substring(2, 11);

export const ChatPage: React.FC = () => {
  const { styles, cx } = useStyles();
  const {
    sessionId,
    messages,
    isLoading,
    selectedArtifact,
    setSessionId,
    addMessage,
    updateMessage,
    setLoading,
    addArtifact,
    setSelectedArtifact,
  } = useChatStore();

  // Initialize session
  useEffect(() => {
    if (!sessionId) {
      setSessionId(generateId());
    }
  }, [sessionId, setSessionId]);

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const userMessageId = generateId();
      const assistantMessageId = generateId();

      // Add user message
      addMessage({
        id: userMessageId,
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      });

      // Add loading assistant message
      addMessage({
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: new Date().toISOString(),
        isLoading: true,
      });

      setLoading(true);
      
      const { appendToken, updateMessage, addArtifact, setSessionId } = useChatStore.getState();

      try {
        let isFirstToken = true;
        const currentArtifacts: Artifact[] = [];
        const currentSteps: any[] = []; // Using any for steps temporarily

        // Stream response
        for await (const event of api.streamMessage(content, sessionId || undefined)) {
          if (event.type === "token") {
            if (isFirstToken) {
               updateMessage(assistantMessageId, { isLoading: false });
               isFirstToken = false;
            }
            appendToken(assistantMessageId, event.content);
          } else if (event.type === "step") {
            currentSteps.push(event.step);
            updateMessage(assistantMessageId, { steps: [...currentSteps] });
          } else if (event.type === "artifact") {
            const artifact = event.artifact as Artifact;
            currentArtifacts.push(artifact);
            addArtifact(artifact);
            updateMessage(assistantMessageId, { artifacts: [...currentArtifacts] });
          } else if (event.type === "complete") {
             if (event.session_id && event.session_id !== sessionId) {
               setSessionId(event.session_id);
             }
          } else if (event.type === "error") {
             throw new Error(event.message);
          }
        }
        
        // Final update to ensure state is consistent
        updateMessage(assistantMessageId, { isLoading: false });

      } catch (error: any) {
        console.error("Error sending message:", error);

        updateMessage(assistantMessageId, {
          content: `Sorry, I encountered an error: ${
            error.message || "Unknown error"
          }. Please try again.`,
          isLoading: false,
        });

        message.error("Failed to send message");
      } finally {
        setLoading(false);
      }
    },
    [
      sessionId,
      isLoading,
      addMessage,
      setLoading,
    ]
  );

  const handleArtifactClick = useCallback(
    (artifactId: string) => {
      // Find artifact in messages
      for (const msg of messages) {
        const artifact = msg.artifacts?.find((a) => a.id === artifactId);
        if (artifact) {
          setSelectedArtifact(artifact);
          return;
        }
      }
    },
    [messages, setSelectedArtifact]
  );

  const handleCloseArtifact = useCallback(() => {
    setSelectedArtifact(null);
  }, [setSelectedArtifact]);

  // Center style for empty state
  const isEmpty = messages.length === 0;

  return (
    <div className={styles.container}>
      <div className={styles.chatSection}>
        {isEmpty ? (
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center',
            paddingBottom: '10vh'
          }}>
             <WelcomeScreen />
             <div style={{ width: '100%', maxWidth: '800px' }}>
                <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
             </div>
          </div>
        ) : (
          <>
            <ChatMessages
              messages={messages}
              onArtifactClick={handleArtifactClick}
            />
            <div style={{ 
              width: '100%', 
              maxWidth: '800px', 
              margin: '0 auto',
              paddingBottom: '24px'
            }}>
              <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
            </div>
          </>
        )}
      </div>

      {selectedArtifact && (
        <div className={cx(styles.artifactSection)}>
          <ArtifactViewer
            artifact={selectedArtifact}
            onClose={handleCloseArtifact}
          />
        </div>
      )}
    </div>
  );
};
