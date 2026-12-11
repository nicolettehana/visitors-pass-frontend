import Main from "../../../components/core/semantics/Main";
import Section from "../../../components/core/semantics/Section";
import {
  Button,
  Container,
  HStack,
  Stack,
  useDisclosure,
  VStack,
  SkeletonText,
  Badge,
} from "@chakra-ui/react";
import {
  elementCounter,
  Pagination,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "../../../components/core/Table";
import { useFetchUsersProfile } from "../../../hooks/userQueries";
import { useFetchDepartments } from "../../../hooks/departmentQueries";
import ChangeMobileForm from "../../../forms/profile/ChangeMobileForm";
import { useState } from "react";
import VerifyChangeMobileOTPForm from "../../../forms/profile/VerifyChangeMobileOTPForm";
import {
  getCategoryColor,
  getCategoryColorScheme,
} from "../../../components/core/CategoryColors";
import CreateDepartmentModal from "./CreateDepartmentModal";
import UpdateDepartmentModal from "./UpdateDepartmentModal";
import { MdOutlineAddCircleOutline } from "react-icons/md";
import { FaEdit } from "react-icons/fa";
import { hasPermission } from "../../../components/auth/permissions";
import { useAuth } from "../../../components/auth/useAuth";

const DepartmentsPage = () => {
  // Queries
  const profileQuery = useFetchUsersProfile();
  const departmentsQuery = useFetchDepartments();

  // States
  const [rowState, setRowState] = useState({});
  const { role } = useAuth();

  // Disclosures
  const createDepartmentDisclosure = useDisclosure();
  const updateDepartmentDisclosure = useDisclosure();

  return (
    <Main>
      <CreateDepartmentModal
        isOpen={createDepartmentDisclosure.isOpen}
        onClose={createDepartmentDisclosure.onClose}
      />
      <UpdateDepartmentModal
        isOpen={updateDepartmentDisclosure.isOpen}
        onClose={updateDepartmentDisclosure.onClose}
        name={rowState?.name}
        id={rowState?.id}
      />
      <Section>
        <Container maxW="container.xl">
          {/* User Info */}
          <Stack spacing={8} p={6}>
            <VStack spacing={4}>
              <HStack w="100%" justify="flex-end">
                {/* {hasPermission(role, "canAddCategory") && ( */}
                <Button
                  variant="brand"
                  leftIcon={<MdOutlineAddCircleOutline />}
                  onClick={createDepartmentDisclosure.onOpen}
                >
                  Add Department
                </Button>
                {/* )} */}
              </HStack>

              <TableContainer>
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Sl. No.</Th>
                      <Th>Department</Th>
                      <Th>Action</Th>
                    </Tr>
                  </Thead>

                  <Tbody>
                    {(departmentsQuery.isPending
                      ? new Array(10).fill(null)
                      : departmentsQuery?.data?.data
                    )?.map((row, index) => {
                      return (
                        <Tr key={index}>
                          <Td>
                            <SkeletonText
                              w="8"
                              noOfLines={1}
                              isLoaded={!departmentsQuery.isPending}
                              fadeDuration={index}
                            >
                              {elementCounter(index)}
                            </SkeletonText>
                          </Td>
                          <Td>
                            <SkeletonText
                              noOfLines={1}
                              isLoaded={!departmentsQuery.isPending}
                              fadeDuration={index}
                            >
                              <Badge
                                colorScheme={getCategoryColorScheme(row?.code)}
                              >
                                {row?.name}
                              </Badge>
                            </SkeletonText>
                          </Td>

                          <Td>
                            {/* {hasPermission(role, "canEditCategory") && ( */}
                            <Button
                              variant="outline"
                              minW="auto"
                              //lineHeight="1"
                              bg="brand.50"
                              size="xs"
                              onClick={() => {
                                setRowState(row);
                                updateDepartmentDisclosure.onOpen();
                              }}
                            >
                              <FaEdit />
                            </Button>
                            {/* )} */}
                          </Td>
                        </Tr>
                      );
                    })}
                  </Tbody>
                </Table>
              </TableContainer>
            </VStack>
          </Stack>
        </Container>
      </Section>
    </Main>
  );
};

export default DepartmentsPage;
