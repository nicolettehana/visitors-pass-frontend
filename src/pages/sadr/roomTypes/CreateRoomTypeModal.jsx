import React from "react";
import {
  Button,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  useToast,
} from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as yup from "yup";
import InputField from "../../../components/core/formik/InputField";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateRoomType } from "../../../hooks/roomQueries";

const CreateRoomTypeModal = ({ isOpen, onClose }) => {
  // Hooks
  const toast = useToast();

  const queryClient = useQueryClient();

  // Queires
  const createRoomType = useCreateRoomType(
    (response) => {
      queryClient.invalidateQueries({ queryKey: ["fetch-room-types"] });
      //navigate("/sad/year-range");
      onClose();
      toast({
        isClosable: true,
        duration: 3000,
        position: "top-right",
        status: "success",
        title: "Success",
        description: response.data.detail || "Room Type added",
      });

      return response;
    },
    (error) => {
      toast({
        isClosable: true,
        duration: 3000,
        position: "top-right",
        status: "error",
        title: "Error",
        description: error.response.data.detail || "Unable to add Room Type.",
      });
      return error;
    },
  );

  // Formik initial values
  const initialValues = {
    name: "",
  };

  // Validation schema
  const validationSchema = yup.object({
    name: yup.string().required("Room Type Name is required"),
  });

  // Submit handler
  const onSubmit = (values) => {
    createRoomType.mutate(values);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader fontSize="lg" fontWeight="bold">
          Add Room Type
        </ModalHeader>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={onSubmit}
        >
          {() => (
            <Form>
              <ModalBody as={Stack} spacing={4}>
                <InputField
                  name="name"
                  label="Room Type"
                  placeholder="Enter room type"
                />
              </ModalBody>

              <ModalFooter as={HStack}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  w="full"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="brand"
                  w="full"
                  isLoading={createRoomType.isPending}
                >
                  Submit
                </Button>
              </ModalFooter>
            </Form>
          )}
        </Formik>
      </ModalContent>
    </Modal>
  );
};

export default CreateRoomTypeModal;
