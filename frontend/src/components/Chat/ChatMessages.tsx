/**
 * Chat Messages List Component
 */

import React, { useRef, useEffect } from "react";
import { createStyles } from "antd-style";
import { ChatMessage } from "./ChatMessage";
import type { Message } from "../../types";

const useStyles = createStyles(({ css }) => ({
  container: css`
    flex: 1;
    overflow-y: auto;
    padding: 24px;
  `,
  messagesWrapper: css`
    max-width: 800px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 24px;
  `,
}));

interface ChatMessagesProps {
  messages: Message[];
  onArtifactClick?: (artifactId: string) => void;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({
  messages,
  onArtifactClick,
}) => {
  const { styles } = useStyles();
  /* Auto-scroll to bottom */
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.messagesWrapper}>
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
            onArtifactClick={onArtifactClick}
          />
        ))}
        <div ref={bottomRef} style={{ float: "left", clear: "both" }} />
      </div>
    </div>
  );
};
