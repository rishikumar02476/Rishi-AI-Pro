import api from "./api";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

// ====================================
// CREATE API ERROR
// ====================================

function createChatError(message, status) {
  const error = new Error(message);

  error.displayMessage = message;

  error.response = {
    status,
  };

  return error;
}

// ====================================
// REAL TIME STREAMING
// ====================================

export const sendChatMessage = async (
  message,
  chatId = null,
  revision = null,
  regenerate = false,
  signal,
  onChunk
) => {
  const response = await fetch(
    `${API_URL}/chat`,
    {
      method: "POST",

      credentials: "include",

      signal,

      headers: {
        "Content-Type": "application/json",

        Accept: "application/x-ndjson",
      },

      body: JSON.stringify({
        message,

        chatId,

        revision,

        regenerate,

        stream: true,
      }),
    }
  );

  // HANDLE API ERRORS

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({}));

    throw createChatError(
      errorData.message ||
        "Unable to connect to AI",

      response.status
    );
  }

  if (!response.body) {
    throw createChatError(
      "Streaming is unavailable",
      502
    );
  }

  const reader = response.body.getReader();

  const decoder = new TextDecoder();

  let buffer = "";

  let finalResponse = null;

  function processLine(line) {
    if (!line.trim()) return;

    const event = JSON.parse(line);

    if (event.type === "chunk") {
      if (event.text && onChunk) {
        onChunk(event.text);
      }
    }

    if (event.type === "done") {
      finalResponse = event;
    }

    if (event.type === "error") {
      throw createChatError(
        event.message ||
          "AI response failed",

        event.status || 500
      );
    }
  }

  try {
    while (true) {
      const { value, done } =
        await reader.read();

      if (done) break;

      buffer += decoder.decode(value, {
        stream: true,
      });

      const lines = buffer.split("\n");

      buffer = lines.pop() || "";

      for (const line of lines) {
        processLine(line);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processLine(buffer);
    }

  } finally {
    reader.releaseLock();
  }

  if (!finalResponse?.data?.reply) {
    throw createChatError(
      "Response interrupted. Refresh history before retrying.",
      502
    );
  }

  return finalResponse;
};

// ====================================
// GET ALL CHATS
// ====================================

export const getAllChats = async (signal) => {
  const response = await api.get(
    "/chat",

    {
      signal,
    }
  );

  return response.data;
};

// GET SINGLE CHAT

export const getSingleChat = async (
  chatId,
  signal
) => {
  const response = await api.get(
    `/chat/${chatId}`,

    {
      signal,
    }
  );

  return response.data;
};

// GET AI STATUS

export const getChatStatus = async () => {
  const response = await api.get(
    "/chat/status"
  );

  return response.data;
};

// RENAME CHAT

export const renameChat = async (
  chatId,
  title,
  revision
) => {
  const response = await api.patch(
    `/chat/${chatId}/rename`,

    {
      title,

      revision,
    }
  );

  return response.data;
};

// DELETE CHAT

export const deleteChat = async (
  chatId,
  revision
) => {
  const response = await api.delete(
    `/chat/${chatId}`,

    {
      data: {
        revision,
      },
    }
  );

  return response.data;
};

// PIN CHAT

export const pinChat = async (
  chatId,
  isPinned,
  revision
) => {
  const response = await api.patch(
    `/chat/${chatId}/pin`,

    {
      isPinned,

      revision,
    }
  );

  return response.data;
};

// ARCHIVE CHAT

export const archiveChat = async (
  chatId,
  isArchived,
  revision
) => {
  const response = await api.patch(
    `/chat/${chatId}/archive`,

    {
      isArchived,

      revision,
    }
  );

  return response.data;
};

// GET ARCHIVED CHATS

export const getArchivedChats = async (
  signal
) => {
  const response = await api.get(
    "/chat/archived",

    {
      signal,
    }
  );

  return response.data;
};