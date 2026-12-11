import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuthContext } from "../components/auth/authContext";

/**
 * ----------------------------
 * GET: Room Type List
 * ----------------------------
 */
const fetchRoomTypes = (axiosClient) => {
  return axiosClient.get("/room-types");
};

export const useFetchRoomTypes = () => {
  const { axiosClient } = useAuthContext();

  return useQuery({
    queryKey: ["fetch-room-types"],
    queryFn: () => fetchRoomTypes(axiosClient),
    retry: 0,
  });
};

/**
 * ----------------------------
 * POST: Create Room Type
 * ----------------------------
 */
const createRoomType = (axiosClient, data) => {
  return axiosClient.post("/room-types", data);
};

export const useCreateRoomType = (onSuccess, onError) => {
  const { axiosClient } = useAuthContext();

  return useMutation({
    mutationFn: (data) => createRoomType(axiosClient, data),
    onSuccess,
    onError,
  });
};

/**
 * ----------------------------
 * POST: Update Room Type
 * ----------------------------
 */
const updateRoomType = (axiosClient, data) => {
  return axiosClient.post("/room-types", data);
};

export const useUpdateRoomType = (onSuccess, onError) => {
  const { axiosClient } = useAuthContext();

  return useMutation({
    mutationFn: (data) => updateRoomType(axiosClient, data),
    onSuccess,
    onError,
  });
};

/**
 * ----------------------------
 * GET: Room List
 * ----------------------------
 */
const fetchRooms = (axiosClient) => {
  return axiosClient.get("/rooms");
};

export const useFetchRooms = () => {
  const { axiosClient } = useAuthContext();

  return useQuery({
    queryKey: ["fetch-rooms"],
    queryFn: () => fetchRooms(axiosClient),
    retry: 0,
  });
};

/**
 * ----------------------------
 * GET: Room Allotments
 * ----------------------------
 */
const fetchRoomAllotments = (axiosClient) => {
  return axiosClient.get("/room-allotment");
};

export const useFetchRoomAllotments = () => {
  const { axiosClient } = useAuthContext();

  return useQuery({
    queryKey: ["fetch-room-allotments"],
    queryFn: () => fetchRoomAllotments(axiosClient),
    retry: 0,
  });
};
