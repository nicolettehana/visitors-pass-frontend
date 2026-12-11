import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Container,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  SkeletonText,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { MdSearch } from "react-icons/md";
import Main from "../../components/core/semantics/Main";
import Section from "../../components/core/semantics/Section";
import {
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "../../components/core/Table";
import { useFetchRoomAllotments } from "../../hooks/roomQueries";

const COLUMN_COUNT = 10;

// ---------- helpers ----------
const formatDate = (value) => {
  if (!value) return "";
  const [y, m, d] = String(value).split("-");
  return y && m && d ? `${d}/${m}/${y}` : value;
};

// occupant / designation can hold several entries separated by " / "
const splitMulti = (value) =>
  (value ?? "")
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);

const uniqueSorted = (values) =>
  [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );

const EMPTY_FILTERS = { building: "", floor: "", department: "", roomType: "" };

// ---------- small components ----------
const MultiLine = ({ value, w }) => {
  const parts = splitMulti(value);
  if (parts.length === 0) return <Text color="gray.400">—</Text>;
  return (
    <VStack align="start" spacing={0.5}>
      {parts.map((p, i) => (
        <CellText key={i} w={w}>
          {p}
        </CellText>
      ))}
    </VStack>
  );
};

const FilterSelect = ({ label, value, onChange, options, isDisabled }) => (
  <Box>
    <Text fontSize="xs" color="gray.600" mb={1}>
      {label}
    </Text>
    <Select
      size="sm"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      isDisabled={isDisabled}
      bg="white"
    >
      <option value="">All</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </Select>
  </Box>
);

// wraps long text inside a cell, whatever the Table component does
const CellText = ({ w = "180px", children }) => (
  <Box
    w={w}
    maxW="100%"
    whiteSpace="normal"
    overflowWrap="anywhere"
    wordBreak="break-word"
    fontSize="sm"
  >
    {children}
  </Box>
);

const AllotmentRow = ({ row, number }) => (
  <Tr _hover={{ bg: "gray.50" }}>
    <Td>{number}</Td>
    <Td>
      <CellText w="90px">{row.buildingName}</CellText>
    </Td>
    <Td>{row.floorName}</Td>
    <Td fontWeight="semibold" whiteSpace="nowrap">
      {row.roomName}
    </Td>
    <Td>
      <CellText w="110px">{row.roomTypeName}</CellText>
    </Td>
    <Td>
      {row.department ? (
        <CellText w="200px">{row.department}</CellText>
      ) : (
        <Text color="gray.400">—</Text>
      )}
    </Td>
    <Td>
      <MultiLine value={row.designation} w="190px" />
    </Td>
    <Td>
      <MultiLine value={row.occupant} w="220px" />
    </Td>
    <Td whiteSpace="nowrap">{formatDate(row.allotmentDate)}</Td>
    <Td>
      <CellText w="130px">{row.remarks}</CellText>
    </Td>
  </Tr>
);

// ---------- page ----------
const RoomAllocatorPage = () => {
  const roomAllotmentQuery = useFetchRoomAllotments();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const rows = useMemo(
    () => roomAllotmentQuery?.data?.data ?? [],
    [roomAllotmentQuery?.data?.data],
  );

  const setFilter = (key, value) =>
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      // floors belong to a building, so reset floor when building changes
      if (key === "building") next.floor = "";
      return next;
    });

  const hasActiveFilter =
    search.trim() !== "" || Object.values(filters).some(Boolean);

  const clearAll = () => {
    setSearch("");
    setFilters(EMPTY_FILTERS);
  };

  // dropdown options come from the data itself
  const options = useMemo(() => {
    const inBuilding = filters.building
      ? rows.filter((r) => r.buildingName === filters.building)
      : rows;
    return {
      building: uniqueSorted(rows.map((r) => r.buildingName)),
      floor: uniqueSorted(inBuilding.map((r) => r.floorName)),
      department: uniqueSorted(rows.map((r) => r.department)),
      roomType: uniqueSorted(rows.map((r) => r.roomTypeName)),
    };
  }, [rows, filters.building]);

  // search + filters (server already sends rows in building/floor/room order)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filters.building && r.buildingName !== filters.building) return false;
      if (filters.floor && r.floorName !== filters.floor) return false;
      if (filters.department && r.department !== filters.department)
        return false;
      if (filters.roomType && r.roomTypeName !== filters.roomType) return false;
      if (!q) return true;
      return [
        r.buildingName,
        r.floorName,
        r.roomName,
        r.roomTypeName,
        r.department,
        r.designation,
        r.occupant,
        r.remarks,
        formatDate(r.allotmentDate),
      ].some((v) => v?.toString().toLowerCase().includes(q));
    });
  }, [rows, search, filters]);

  const renderBody = () => {
    if (roomAllotmentQuery.isPending) {
      return new Array(10).fill(null).map((_, i) => (
        <Tr key={i}>
          <Td colSpan={COLUMN_COUNT}>
            <SkeletonText noOfLines={1} />
          </Td>
        </Tr>
      ));
    }

    if (roomAllotmentQuery.isError) {
      return (
        <Tr>
          <Td colSpan={COLUMN_COUNT}>
            <Text textAlign="center" color="red.500" py={6}>
              Could not load room allotments. Try refreshing the page.
            </Text>
          </Td>
        </Tr>
      );
    }

    if (filtered.length === 0) {
      return (
        <Tr>
          <Td colSpan={COLUMN_COUNT}>
            <Text textAlign="center" color="gray.500" py={6}>
              No allotments match your search or filters.
            </Text>
          </Td>
        </Tr>
      );
    }

    return filtered.map((row, index) => (
      <AllotmentRow key={row.id} row={row} number={index + 1} />
    ));
  };

  return (
    <Main>
      <Section>
        <Container maxW="container.2xl">
          <Stack spacing={5} p={6}>
            {/* Search */}
            <InputGroup maxW="420px">
              <InputLeftElement pointerEvents="none">
                <MdSearch />
              </InputLeftElement>
              <Input
                placeholder="Search room, department, designation, occupant…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>

            {/* Filters */}
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 5 }} spacing={4}>
              <FilterSelect
                label="Building"
                value={filters.building}
                onChange={(v) => setFilter("building", v)}
                options={options.building}
              />
              <FilterSelect
                label="Floor"
                value={filters.floor}
                onChange={(v) => setFilter("floor", v)}
                options={options.floor}
              />
              <FilterSelect
                label="Department"
                value={filters.department}
                onChange={(v) => setFilter("department", v)}
                options={options.department}
                isDisabled={options.department.length === 0}
              />
              <FilterSelect
                label="Room type"
                value={filters.roomType}
                onChange={(v) => setFilter("roomType", v)}
                options={options.roomType}
              />
              <Box alignSelf="end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearAll}
                  isDisabled={!hasActiveFilter}
                >
                  Clear all
                </Button>
              </Box>
            </SimpleGrid>

            {!roomAllotmentQuery.isPending && (
              <Text fontSize="sm" color="gray.600">
                Showing {filtered.length} of {rows.length} allotments
              </Text>
            )}

            {/* Table */}
            <TableContainer whiteSpace="normal" overflowX="auto">
              <Table
                variant="simple"
                size="sm"
                tableLayout="fixed"
                w="100%"
                minW="1100px"
                sx={{
                  "td, th": { wordBreak: "break-word", verticalAlign: "top" },
                }}
              >
                <Thead>
                  <Tr>
                    <Th w="60px">Sl. No.</Th>
                    <Th w="100px">Building</Th>
                    <Th w="100px">Floor</Th>
                    <Th w="90px">Room No.</Th>
                    <Th w="120px">Room Type</Th>
                    <Th w="180px">Department</Th>
                    <Th w="190px">Designation</Th>
                    <Th w="230px">Occupant/s</Th>
                    <Th w="110px">Allotment Date</Th>
                    <Th w="130px">Remarks</Th>
                  </Tr>
                </Thead>
                <Tbody>{renderBody()}</Tbody>
              </Table>
            </TableContainer>
          </Stack>
        </Container>
      </Section>
    </Main>
  );
};

export default RoomAllocatorPage;
