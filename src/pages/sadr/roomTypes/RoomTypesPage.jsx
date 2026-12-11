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
import { useFetchRoomTypes } from "../../../hooks/roomQueries";
import ChangeMobileForm from "../../../forms/profile/ChangeMobileForm";
import { useState } from "react";
import VerifyChangeMobileOTPForm from "../../../forms/profile/VerifyChangeMobileOTPForm";
import {
  getCategoryColor,
  getCategoryColorScheme,
} from "../../../components/core/CategoryColors";
import CreateRoomTypeModal from "./CreateRoomTypeModal";
import UpdateRoomTypeModal from "./UpdateRoomTypeModal";
import { MdOutlineAddCircleOutline } from "react-icons/md";
import { FaEdit } from "react-icons/fa";
import { hasPermission } from "../../../components/auth/permissions";
import { useAuth } from "../../../components/auth/useAuth";

const RoomTypesPage = () => {
  // Queries
  const profileQuery = useFetchUsersProfile();
  const roomTypesQuery = useFetchRoomTypes();

  // States
  const [rowState, setRowState] = useState({});
  const { role } = useAuth();

  // Disclosures
  const createRoomTypeDisclosure = useDisclosure();
  const updateRoomTypeDisclosure = useDisclosure();

  return (
    <Main>
      <CreateRoomTypeModal
        isOpen={createRoomTypeDisclosure.isOpen}
        onClose={createRoomTypeDisclosure.onClose}
      />
      <UpdateRoomTypeModal
        isOpen={updateRoomTypeDisclosure.isOpen}
        onClose={updateRoomTypeDisclosure.onClose}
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
                  onClick={createRoomTypeDisclosure.onOpen}
                >
                  Add Room Type
                </Button>
                {/* )} */}
              </HStack>

              <TableContainer>
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Sl. No.</Th>
                      <Th>Room Type</Th>
                      <Th>Action</Th>
                    </Tr>
                  </Thead>

                  <Tbody>
                    {(roomTypesQuery.isPending
                      ? new Array(10).fill(null)
                      : roomTypesQuery?.data?.data
                    )?.map((row, index) => {
                      return (
                        <Tr key={index}>
                          <Td>
                            <SkeletonText
                              w="8"
                              noOfLines={1}
                              isLoaded={!roomTypesQuery.isPending}
                              fadeDuration={index}
                            >
                              {elementCounter(index)}
                            </SkeletonText>
                          </Td>
                          <Td>
                            <SkeletonText
                              noOfLines={1}
                              isLoaded={!roomTypesQuery.isPending}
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
                                updateRoomTypeDisclosure.onOpen();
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

export default RoomTypesPage;
