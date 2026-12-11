import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuthContext } from "../components/auth/authContext";

/**
 * ----------------------------
 * GET: Department List
 * ----------------------------
 */
const fetchDepartments = (axiosClient) => {
  return axiosClient.get("/departments");
};

export const useFetchDepartments = () => {
  const { axiosClient } = useAuthContext();

  return useQuery({
    queryKey: ["fetch-departments"],
    queryFn: () => fetchDepartments(axiosClient),
    retry: 0,
  });
};

/**
 * ----------------------------
 * POST: Create Department
 * ----------------------------
 */
const createDepartment = (axiosClient, data) => {
  return axiosClient.post("/departments", data);
};

export const useCreateDepartment = (onSuccess, onError) => {
  const { axiosClient } = useAuthContext();

  return useMutation({
    mutationFn: (data) => createDepartment(axiosClient, data),
    onSuccess,
    onError,
  });
};

/**
 * ----------------------------
 * POST: Update Department
 * ----------------------------
 */
const updateDepartment = (axiosClient, data) => {
  return axiosClient.post("/departments", data);
};

export const useUpdateDepartment = (onSuccess, onError) => {
  const { axiosClient } = useAuthContext();

  return useMutation({
    mutationFn: (data) => updateDepartment(axiosClient, data),
    onSuccess,
    onError,
  });
};
