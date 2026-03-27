import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetGeminiConversationQueryKey, getListGeminiConversationsQueryKey } from '@workspace/api-client-react';

export function useChatStream(conversationId: number | null) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [optimisticUserMessage, setOptimisticUserMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const queryClient = useQueryClient();

  const sendMessage = useCallback(async (content: string) => {
    if (!conversationId) return;

    setIsStreaming(true);
    setStreamedText("");
    setOptimisticUserMessage(content);
    setError(null);

    try {
      const res = await fetch(`/api/gemini/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });

      if (!res.ok) throw new Error("Failed to send message to AI.");
      if (!res.body) throw new Error("No response body received from stream.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (!dataStr.trim()) continue;
            try {
              const data = JSON.parse(dataStr);
              if (data.done) {
                // Stream finished cleanly
              } else if (data.content) {
                setStreamedText(prev => prev + data.content);
              }
            } catch (e) {
              // Ignore partial chunk parse errors, valid SSE lines should parse
            }
          }
        }
      }
    } catch (err: any) {
      console.error("Chat stream error:", err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsStreaming(false);
      setOptimisticUserMessage(null);
      // Invalidate the active conversation query to fetch the definitive message list from the DB
      queryClient.invalidateQueries({ queryKey: getGetGeminiConversationQueryKey(conversationId) });
      // Invalidate conversation list to update potential snippets/metadata
      queryClient.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() });
    }
  }, [conversationId, queryClient]);

  return { sendMessage, isStreaming, streamedText, optimisticUserMessage, error };
}
