import { useEffect, useState } from "react";

const PRODUCTION_API_BASE = "https://plateaunurseregister.pxxlspace.cv/api/v1";

const DEFAULT_API_BASE =
  typeof window !== "undefined" && window.location.hostname === "pnr.pxxlspace.cv"
    ? PRODUCTION_API_BASE
    : "/api/v1";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE).replace(
  /\/$/,
  "",
);

export const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^(https?:|data:|blob:)/i.test(url)) return url;

  const backendOrigin = new URL(API_BASE, window.location.origin).origin;
  return new URL(url, backendOrigin).href;
};

function buildApiError(status, payload, fallbackMessage) {
  const detail =
    payload?.detail ||
    payload?.non_field_errors?.[0] ||
    (payload && typeof payload === "object"
      ? Object.entries(payload)
          .filter(([key]) => !["code", "duplicate_warning"].includes(key))
          .map(
            ([key, value]) =>
              `${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
          )
          .join("; ")
      : "");
  const err = new Error(
    detail || fallbackMessage || `Request failed (${status})`,
  );
  err.status = status;
  err.code =
    payload?.code ||
    (payload?.duplicate_warning ? "duplicate_warning" : undefined);
  err.payload = payload;
  return err;
}

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Token ${token}`);
  if (!(options.body instanceof FormData) && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    const err = new Error(
      "Network error. Check your internet connection and try again.",
    );
    err.status = 0;
    err.code = "network_error";
    throw err;
  }
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;
  if (!response.ok) {
    throw buildApiError(response.status, payload);
  }
  return payload;
}

function uploadWithProgress(
  path,
  { method = "POST", body, token, onProgress },
) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `${API_BASE}${path}`);
    if (token) xhr.setRequestHeader("Authorization", `Token ${token}`);

    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
    }

    xhr.onload = () => {
      let payload = null;
      const contentType = xhr.getResponseHeader("content-type") || "";
      if (contentType.includes("application/json") && xhr.responseText) {
        try {
          payload = JSON.parse(xhr.responseText);
        } catch {
          payload = null;
        }
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload);
      } else {
        reject(buildApiError(xhr.status, payload));
      }
    };

    xhr.onerror = () => {
      const err = new Error(
        "Upload failed because the connection dropped. Try again.",
      );
      err.status = 0;
      err.code = "network_error";
      reject(err);
    };

    xhr.send(body);
  });
}

export const loginNurse = (credentials) =>
  request("/auth/token/", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const registerNurse = (values, onProgress) => {
  const body = values instanceof FormData ? values : new FormData();
  if (!(values instanceof FormData)) {
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null) body.append(key, value);
    });
  }
  if (onProgress) {
    return uploadWithProgress("/register/", {
      method: "POST",
      body,
      onProgress,
    });
  }
  return request("/register/", { method: "POST", body });
};

export const verifyNursePublic = (nanmId) =>
  request(`/verify/${encodeURIComponent(nanmId)}/`);

export const getPublicCard = (cardToken) =>
  request(`/cards/${encodeURIComponent(cardToken)}/`);

export const getCurrentUser = (token) => request("/me/", { token });
export const updateCurrentUser = (values, token) =>
  request("/me/", {
    token,
    method: "PATCH",
    body: JSON.stringify(values),
  });
export const getNurseProfile = (token) => request("/nurse/profile/", { token });
export const updateNurseProfile = (values, token) =>
  request("/nurse/profile/", {
    token,
    method: "PATCH",
    body: values instanceof FormData ? values : JSON.stringify(values),
  });
export const resubmitNurseApplication = (formData, token, onProgress) => {
  if (onProgress) {
    return uploadWithProgress("/nurse/resubmit/", {
      method: "PATCH",
      body: formData,
      token,
      onProgress,
    });
  }
  return request("/nurse/resubmit/", {
    token,
    method: "PATCH",
    body: formData,
  });
};
export const getNurseDocument = async (id, token) => {
  if (!id)
    throw new Error("This history entry does not include a document ID.");
  const response = await fetch(
    `${API_BASE}/nurse/documents/${encodeURIComponent(id)}/content/`,
    {
      headers: {
        Authorization: `Token ${token}`,
        Accept: "application/pdf, image/*, */*",
      },
    },
  );
  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    let payload = null;
    if (contentType.includes("application/json")) {
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
    }

    const fallback =
      response.status === 401
        ? "Your session has expired. Sign in again to view this document."
        : response.status === 403
          ? "You do not have permission to view this document."
          : response.status === 404
            ? "This document is no longer available."
            : `The registry could not open this document (HTTP ${response.status}).`;
    throw buildApiError(response.status, payload, fallback);
  }
  return response.blob();
};
export const markNurseNotificationsRead = (updates, token) =>
  request("/nurse/notifications/read/", {
    token,
    method: "POST",
    body: JSON.stringify(updates || {}),
  });

export const logout = (token) =>
  request("/auth/logout/", { token, method: "POST", body: "{}" });
export const changePassword = (values, token) =>
  request("/auth/password/", {
    token,
    method: "POST",
    body: JSON.stringify(values),
  });
export const requestPasswordReset = (email) =>
  request("/auth/password-reset/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
export const confirmPasswordReset = (uid, token, newPassword) =>
  request(
    `/auth/password-reset/${encodeURIComponent(uid)}/${encodeURIComponent(token)}/`,
    {
      method: "POST",
      body: JSON.stringify({ new_password: newPassword }),
    },
  );

export const getAdminDocument = async (id, token) => {
  const response = await fetch(`${API_BASE}/admin/documents/${id}/content/`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (!response.ok)
    throw buildApiError(
      response.status,
      null,
      "Could not open this private document.",
    );
  return response.blob();
};

export const getNurseActivity = (token) =>
  request("/nurse/activity/", { token });
export const getNurseCard = (token) => request("/nurse/card/", { token });
export const getHRNurses = (token) => request("/hr/nurses/", { token });
export const confirmEmployment = (id, token) =>
  request(`/hr/nurses/${id}/confirm/`, { token, method: "POST", body: "{}" });
export const rejectEmployment = (id, reason, token) =>
  request(`/hr/nurses/${id}/reject-employment/`, {
    token,
    method: "POST",
    body: JSON.stringify({ reason }),
  });
export const getHRDocument = async (id, token) => {
  const response = await fetch(`${API_BASE}/hr/documents/${id}/content/`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (!response.ok)
    throw buildApiError(response.status, null, "Could not open this document.");
  return response.blob();
};

export const getEmployerOptions = () => request("/hr/employers/");
export const registerHR = (values) =>
  request("/hr/register/", { method: "POST", body: JSON.stringify(values) });
export const getHRReviewQueue = (token) =>
  request("/admin/hr-registrations/", { token });
export const reviewHRRegistration = (id, action, token, reason = "") =>
  request(`/admin/hr-registrations/${id}/`, {
    token,
    method: "POST",
    body: JSON.stringify({ action, reason }),
  });

export const uploadRenewal = (file, expiry, token, onProgress) => {
  const body = new FormData();
  body.append("file", file);
  body.append("licence_expiry", expiry);
  if (onProgress) {
    return uploadWithProgress("/nurse/renew/", {
      method: "POST",
      body,
      token,
      onProgress,
    });
  }
  return request("/nurse/renew/", { token, method: "POST", body });
};
export const getRenewalQueue = (token) =>
  request("/admin/renewals/", { token });
export const reviewRenewal = (id, action, token, reason = "") =>
  request(`/admin/renewals/${id}/`, {
    token,
    method: "POST",
    body: JSON.stringify({ action, reason }),
  });

export const registerFacility = (payload) =>
  request("/facilities/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getMyFacility = (token) =>
  request("/facilities/me/", { token });

export const updateMyFacility = (data, token) =>
  request("/facilities/me/", {
    token,
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const listMyDepartments = (token) =>
  request("/facilities/me/departments/", { token });

export const createDepartment = (data, token) =>
  request("/facilities/me/departments/", {
    token,
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDepartment = (id, data, token) =>
  request(`/facilities/me/departments/${id}/`, {
    token,
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteDepartment = (id, token) =>
  request(`/facilities/me/departments/${id}/`, {
    token,
    method: "DELETE",
  });

export const listMyMembers = (token) =>
  request("/facilities/me/members/", { token });

export const updateMember = (id, data, token) =>
  request(`/facilities/me/members/${id}/update/`, {
    token,
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const removeMember = (id, token) =>
  request(`/facilities/me/members/${id}/`, {
    token,
    method: "DELETE",
  });

export const transferOwnership = (userId, token) =>
  request("/facilities/me/ownership/", {
    token,
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });

export const leaveFacility = (token) =>
  request("/facilities/me/leave/", {
    token,
    method: "POST",
  });

export const listMyInvitations = (token) =>
  request("/facilities/me/invitations/", { token });

export const createInvitation = (email, token) =>
  request("/facilities/me/invitations/", {
    token,
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const revokeInvitation = (inviteId, token) =>
  request(`/facilities/me/invitations/${inviteId}/`, {
    token,
    method: "DELETE",
  });

export const acceptInvitation = (token, fullName, password) =>
  request("/facility-invitations/" + token + "/accept/", {
    method: "POST",
    body: JSON.stringify({ full_name: fullName, password }),
  });

export const adminListFacilities = (token, params = {}) => {
  const searchParams = new URLSearchParams(params);
  return request(`/admin/facilities/?${searchParams}`, { token });
};

export const adminFacilityDetail = (id, token) =>
  request(`/admin/facilities/${id}/`, { token });

export const adminFacilityAction = (id, action, reason, notes, token) =>
  request(`/admin/facilities/${id}/`, {
    token,
    method: "POST",
    body: JSON.stringify({ action, reason, notes }),
  });

export const createAdminFacility = (payload, token) =>
  request("/admin/facilities/", {
    token,
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminFacility = (id, payload, token) =>
  request(`/admin/facilities/${id}/`, {
    token,
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteAdminFacility = (id, token) =>
  request(`/admin/facilities/${id}/`, {
    token,
    method: "DELETE",
  });

export const verifyFacilityEmail = (token) =>
  request(`/facilities/verify-email/${token}/`, { method: "POST" });

export const getAdminSummary = (token) => request("/admin/summary/", { token });
export const getAdminNurses = (token, filters = {}) => {
  const params = new URLSearchParams(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );
  return request(`/admin/nurses/${params.size ? `?${params}` : ""}`, { token });
};
export const getAdminNurseDetail = (id, token) =>
  request(`/admin/nurses/${id}/`, { token });
export const reviewAdminNurse = (id, actionOrPayload, reason, token) => {
  const isObject =
    typeof actionOrPayload === "object" && actionOrPayload !== null;
  const authToken = isObject ? reason : token;
  const body = isObject
    ? JSON.stringify(actionOrPayload)
    : JSON.stringify({ action: actionOrPayload, reason });
  return request(`/admin/nurses/${id}/`, {
    token: authToken,
    method: "POST",
    body,
  });
};
export const exportAdminNursesCsv = async (token, filters = {}) => {
  const params = new URLSearchParams(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );
  const response = await fetch(
    `${API_BASE}/admin/nurses/export/${params.size ? `?${params}` : ""}`,
    {
      headers: { Authorization: `Token ${token}` },
    },
  );
  if (!response.ok)
    throw buildApiError(response.status, null, "Export failed.");
  return response.blob();
};
export const updateAdminNurse = (id, values, token) => {
  let body = values;
  if (!(values instanceof FormData)) body = JSON.stringify(values);
  return request(`/admin/nurses/${id}/`, { token, method: "PATCH", body });
};
export const createAdminNurse = (values, token) =>
  request("/admin/nurses/", {
    token,
    method: "POST",
    body: values,
  });
export const deleteAdminNurse = (id, token) =>
  request(`/admin/nurses/${id}/`, { token, method: "DELETE" });

export const getAdminAuditLogs = (token, filters = {}) => {
  const params = new URLSearchParams(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );
  return request(`/admin/audit-logs/${params.size ? `?${params}` : ""}`, {
    token,
  });
};

export const getAdminEmployers = (token, search = "") =>
  request(
    `/admin/employers/${search ? `?${new URLSearchParams({ search })}` : ""}`,
    { token },
  );
export const createAdminEmployer = (values, token) =>
  request("/admin/employers/", {
    token,
    method: "POST",
    body: JSON.stringify(values),
  });
export const updateAdminEmployer = (id, values, token) =>
  request(`/admin/employers/${id}/`, {
    token,
    method: "PATCH",
    body: JSON.stringify(values),
  });
export const mergeAdminEmployers = (sourceId, targetId, token) =>
  request("/admin/employers/merge/", {
    token,
    method: "POST",
    body: JSON.stringify({ source_id: sourceId, target_id: targetId }),
  });
export const getAdminEmployerRequests = (token, status = "pending") =>
  request(
    `/admin/employer-requests/${status ? `?${new URLSearchParams({ status })}` : ""}`,
    { token },
  );
export const reviewAdminEmployerRequest = (id, values, token) =>
  request(`/admin/employer-requests/${id}/`, {
    token,
    method: "POST",
    body: JSON.stringify(values),
  });
export const createAdminStaff = (values, token) =>
  request("/admin/staff/", {
    token,
    method: "POST",
    body: JSON.stringify(values),
  });

export const getAdminHRUsers = (token, search = "") =>
  request(
    `/admin/hr-users/${search ? `?${new URLSearchParams({ search })}` : ""}`,
    { token },
  );
export const createAdminHRUser = (values, token) =>
  request("/admin/hr-users/", {
    token,
    method: "POST",
    body: JSON.stringify(values),
  });
export const updateAdminHRUser = (values, token) =>
  request(`/admin/hr-users/${values.id}/`, {
    token,
    method: "PATCH",
    body: JSON.stringify(values),
  });
export const deleteAdminHRUser = (id, token) =>
  request(`/admin/hr-users/${id}/`, { token, method: "DELETE" });

export const getAdminSupervisors = (token) =>
  request("/admin/supervisors/", { token });
export const createAdminSupervisor = (values, token) =>
  request("/admin/supervisors/", {
    token,
    method: "POST",
    body: JSON.stringify(values),
  });
export const updateAdminSupervisor = (id, values, token) =>
  request(`/admin/supervisors/${id}/`, {
    token,
    method: "PATCH",
    body: JSON.stringify(values),
  });
export const deleteAdminSupervisor = (id, token) =>
  request(`/admin/supervisors/${id}/`, { token, method: "DELETE" });

export const uploadFile = async (url, file, token) => {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(url, {
    method: "POST",
    body,
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  if (!response.ok) throw new Error("File upload failed");
  return response.json();
};

export const useNurseData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    getNurseProfile(token)
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load nurse data");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  return { data, loading, error };
};

export const useVerifyData = (nanmId) => {
  const [state, setState] = useState({ nanmId: null, data: null, error: null });

  useEffect(() => {
    if (!nanmId) return undefined;
    let active = true;
    verifyNursePublic(nanmId)
      .then((json) => {
        if (active) setState({ nanmId, data: json, error: null });
      })
      .catch((err) => {
        if (active)
          setState({
            nanmId,
            data: null,
            error: err.message || "Failed to load verification data",
          });
      });
    return () => {
      active = false;
    };
  }, [nanmId]);

  const loading = Boolean(nanmId) && state.nanmId !== nanmId;
  return {
    data: state.nanmId === nanmId ? state.data : null,
    loading,
    error: state.nanmId === nanmId ? state.error : null,
  };
};

export const useCardData = (cardToken) => {
  const [state, setState] = useState({
    cardToken: null,
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!cardToken) return undefined;
    let active = true;
    getPublicCard(cardToken)
      .then((json) => {
        if (active)
          setState({ cardToken, data: json?.card || json, error: null });
      })
      .catch((err) => {
        if (active)
          setState({
            cardToken,
            data: null,
            error: err.message || "Failed to load card",
          });
      });
    return () => {
      active = false;
    };
  }, [cardToken]);

  const loading = Boolean(cardToken) && state.cardToken !== cardToken;
  return {
    data: state.cardToken === cardToken ? state.data : null,
    loading,
    error: state.cardToken === cardToken ? state.error : null,
  };
};

export const initiateBackup = (token) =>
  request("/admin/backup/initiate/", { token, method: "POST" });

export const checkBackupStatus = (backupId, token) =>
  request(`/admin/backup/status/${backupId}/`, { token });

export const downloadBackup = async (backupId, token) => {
  const response = await fetch(
    `${API_BASE}/admin/backup/download/${encodeURIComponent(backupId)}/`,
    { headers: { Authorization: `Token ${token}` } },
  );
  if (!response.ok)
    throw buildApiError(response.status, null, "Backup download failed.");
  return response.blob();
};

export default {
  loginNurse,
  registerNurse,
  verifyNursePublic,
  getPublicCard,
  getCurrentUser,
  logout,
  changePassword,
  requestPasswordReset,
  confirmPasswordReset,
  getAdminDocument,
  getNurseProfile,
  updateNurseProfile,
  resubmitNurseApplication,
  getNurseDocument,
  markNurseNotificationsRead,
  getNurseActivity,
  getNurseCard,
  getHRNurses,
  confirmEmployment,
  rejectEmployment,
  getHRDocument,
  getEmployerOptions,
  registerHR,
  getHRReviewQueue,
  reviewHRRegistration,
  uploadRenewal,
  getRenewalQueue,
  reviewRenewal,
  getAdminSummary,
  getAdminNurses,
  getAdminNurseDetail,
  reviewAdminNurse,
  exportAdminNursesCsv,
  updateAdminNurse,
  createAdminNurse,
  deleteAdminNurse,
  getAdminAuditLogs,
  getAdminEmployers,
  createAdminEmployer,
  updateAdminEmployer,
  mergeAdminEmployers,
  getAdminEmployerRequests,
  reviewAdminEmployerRequest,
  createAdminStaff,
  getAdminHRUsers,
  createAdminHRUser,
  updateAdminHRUser,
  deleteAdminHRUser,
  getAdminSupervisors,
  createAdminSupervisor,
  updateAdminSupervisor,
  deleteAdminSupervisor,
  uploadFile,
  initiateBackup,
  checkBackupStatus,
  downloadBackup,
  useNurseData,
  useVerifyData,
  useCardData,
};
