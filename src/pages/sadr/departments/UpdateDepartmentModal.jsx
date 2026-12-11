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
import { useUpdateDepartment } from "../../../hooks/departmentQueries";

const UpdateDepartmentModal = ({ isOpen, onClose, id, name }) => {
  // Hooks
  const toast = useToast();

  const queryClient = useQueryClient();

  // Queires
  const updateDepartment = useUpdateDepartment(
    (response) => {
      queryClient.invalidateQueries({ queryKey: ["fetch-departments"] });
      //navigate("/sad/year-range");
      onClose();
      toast({
        isClosable: true,
        duration: 3000,
        position: "top-right",
        status: "success",
        title: "Success",
        description: response.data.detail || "Updated",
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
        description: error.response.data.detail || "Unable to update.",
      });
      return error;
    },
  );

  // Formik initial values
  const initialValues = {
    name: name,
    id: id,
  };

  // Validation schema
  const validationSchema = yup.object({
    name: yup.string().required("Department Name is required"),
    id: yup.string().required("Department ID is required"),
  });

  // Submit handler
  const onSubmit = (values) => {
    updateDepartment.mutate(values);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader fontSize="lg" fontWeight="bold">
          Update Department
        </ModalHeader>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={onSubmit}
        >
          {() => (
            <Form>
              <ModalBody as={Stack} spacing={4}>
                {/* <InputField
                  name="officeCode"
                  label="Office Code"
                  placeholder="Enter one character"
                  maxLength={1}
                  isReadOnly
                /> */}
                <InputField
                  name="name"
                  label="Department Name"
                  placeholder="Enter department name"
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
                  isLoading={updateDepartment.isPending}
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

export default UpdateDepartmentModal;
