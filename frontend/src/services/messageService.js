import api from "./api";

export const getTeamMessages = async (
  workspaceId,
  before = null,
  limit = 50,
) => {
  const { data } = await api.get(`/messages/${workspaceId}/team`, {
    params: {
      before,
      limit,
    },
  });

  return data;
};

export const getPrivateMessages = async (
  workspaceId,
  userId,
  before = null,
  limit = 50,
) => {
  const { data } = await api.get(`/messages/${workspaceId}/private/${userId}`, {
    params: {
      before,
      limit,
    },
  });

  return data;
};

export const sendTeamMessage = async (workspaceId, content) => {
  const { data } = await api.post(`/messages/${workspaceId}`, {
    type: "team",
    content,
  });

  return data.message;
};

export const sendPrivateMessage = async (workspaceId, receiverId, content) => {
  const { data } = await api.post(`/messages/${workspaceId}`, {
    type: "private",
    receiverId,
    content,
  });

  return data.message;
};

export const markMessagesRead = async (workspaceId, userId) => {
  const { data } = await api.put(
    `/messages/${workspaceId}/private/${userId}/read`,
  );

  return data;
};
