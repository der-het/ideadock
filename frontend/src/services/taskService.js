import api from "./api";

export const getTasks = async (workspaceId, filters = {}) => {
  const { data } = await api.get(`/tasks/${workspaceId}`, {
    params: filters,
  });

  return data.tasks;
};

export const getTaskStats = async (workspaceId) => {
  const { data } = await api.get(`/tasks/${workspaceId}/stats`);

  return data.stats;
};

export const getTaskById = async (workspaceId, taskId) => {
  const { data } = await api.get(`/tasks/${workspaceId}/${taskId}`);

  return data.task;
};

export const createTask = async (workspaceId, details) => {
  const { data } = await api.post(`/tasks/${workspaceId}`, details);

  return data.task;
};

export const updateTask = async (workspaceId, taskId, details) => {
  const { data } = await api.put(`/tasks/${workspaceId}/${taskId}`, details);

  return data.task;
};

export const updateTaskStatus = async (
  workspaceId,
  taskId,
  status,
  reviewNote = "",
) => {
  const { data } = await api.put(`/tasks/${workspaceId}/${taskId}/status`, {
    status,
    reviewNote,
  });

  return data.task;
};

export const archiveTask = async (workspaceId, taskId) => {
  const { data } = await api.delete(`/tasks/${workspaceId}/${taskId}`);

  return data;
};

export const getTaskComments = async (workspaceId, taskId, page = 1) => {
  const { data } = await api.get(`/tasks/${workspaceId}/${taskId}/comments`, {
    params: {
      page,
    },
  });

  return data;
};

export const addTaskComment = async (workspaceId, taskId, content) => {
  const { data } = await api.post(`/tasks/${workspaceId}/${taskId}/comments`, {
    content,
  });

  return data.comment;
};

export const deleteTaskComment = async (workspaceId, taskId, commentId) => {
  const { data } = await api.delete(
    `/tasks/${workspaceId}/${taskId}/comments/${commentId}`,
  );

  return data;
};
